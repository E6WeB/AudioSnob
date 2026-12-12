use lofty::{
    config::WriteOptions,
    picture::{MimeType, Picture, PictureType},
    prelude::{Accessor, AudioFile, ItemKey, TaggedFileExt},
    tag::Tag,
};
use rodio::{
    cpal::traits::{DeviceTrait, HostTrait},
    source::SeekError,
    ChannelCount, Decoder, DeviceSinkBuilder, MixerDeviceSink, Player, SampleRate, Source,
};
use serde::Serialize;
use std::{
    collections::{hash_map::DefaultHasher, HashMap, VecDeque},
    fs::{self, File},
    hash::{Hash, Hasher},
    io::BufReader,
    path::{Path, PathBuf},
    process::Command,
    sync::{Arc, Mutex},
    time::{Duration, SystemTime, UNIX_EPOCH},
};
#[cfg(not(any(target_os = "android", target_os = "ios")))]
use tauri::{
    menu::{MenuBuilder, MenuItemBuilder},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    LogicalSize, Size,
};
use tauri::{AppHandle, Emitter, Manager, State, WebviewWindow};
#[cfg(not(any(target_os = "android", target_os = "ios")))]
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Shortcut, ShortcutState};
use walkdir::WalkDir;

const AUDIO_EXTENSIONS: [&str; 6] = ["mp3", "flac", "wav", "aac", "ogg", "m4a"];

struct EqRing {
    left: VecDeque<f32>,
    right: VecDeque<f32>,
    sample_rate: u32,
}

impl Default for EqRing {
    fn default() -> Self {
        Self {
            left: VecDeque::with_capacity(1024),
            right: VecDeque::with_capacity(1024),
            sample_rate: 44100,
        }
    }
}

const EQ_BAND_FREQS: [f32; 10] = [
    31.0, 62.0, 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0,
];

struct DspConfig {
    eq_enabled: bool,
    eq_gains: [f32; 10],
    replay_gain_enabled: bool,
    crossfade_secs: f32,
    stereo_width: f32,
    soft_limiter: bool,
    version: u64,
}

impl Default for DspConfig {
    fn default() -> Self {
        Self {
            eq_enabled: false,
            eq_gains: [0.0; 10],
            replay_gain_enabled: false,
            crossfade_secs: 0.0,
            stereo_width: 1.0,
            soft_limiter: false,
            version: 1,
        }
    }
}

#[derive(Clone, Copy, Default)]
struct BiquadBand {
    b0: f32,
    b1: f32,
    b2: f32,
    a1: f32,
    a2: f32,
    x1: [f32; 2],
    x2: [f32; 2],
    y1: [f32; 2],
    y2: [f32; 2],
}

impl BiquadBand {
    fn set_peaking(&mut self, freq: f32, sample_rate: f32, gain_db: f32) {
        if gain_db.abs() < 0.05 || freq >= sample_rate * 0.49 {
            self.b0 = 1.0;
            self.b1 = 0.0;
            self.b2 = 0.0;
            self.a1 = 0.0;
            self.a2 = 0.0;
            return;
        }
        let a = 10f32.powf(gain_db / 40.0);
        let w0 = 2.0 * std::f32::consts::PI * freq / sample_rate;
        let alpha = w0.sin() / (2.0 * std::f32::consts::SQRT_2);
        let cos_w0 = w0.cos();

        let b0 = 1.0 + alpha * a;
        let b1 = -2.0 * cos_w0;
        let b2 = 1.0 - alpha * a;
        let a0 = 1.0 + alpha / a;
        let a1 = -2.0 * cos_w0;
        let a2 = 1.0 - alpha / a;

        self.b0 = b0 / a0;
        self.b1 = b1 / a0;
        self.b2 = b2 / a0;
        self.a1 = a1 / a0;
        self.a2 = a2 / a0;
    }

    #[inline]
    fn process(&mut self, ch: usize, x: f32) -> f32 {
        let y = self.b0 * x + self.b1 * self.x1[ch] + self.b2 * self.x2[ch]
            - self.a1 * self.y1[ch]
            - self.a2 * self.y2[ch];
        self.x2[ch] = self.x1[ch];
        self.x1[ch] = x;
        self.y2[ch] = self.y1[ch];
        self.y1[ch] = y;
        y
    }
}

struct TapSource<S> {
    inner: S,
    ring: Arc<Mutex<EqRing>>,
    dsp: Arc<Mutex<DspConfig>>,
    bands: [BiquadBand; 10],
    eq_enabled: bool,
    rg_enabled: bool,
    rg_linear: f32,
    stereo_width: f32,
    soft_limiter: bool,
    pending_r: Option<f32>,
    dsp_version: u64,
    sample_rate: f32,
    sample_counter: u32,
    local_l: Vec<f32>,
    local_r: Vec<f32>,
    ch_idx: u16,
    ch_count: u16,
    cur_l: f32,
    cur_r: f32,
}

impl<S: Source> TapSource<S> {
    fn new(inner: S, ring: Arc<Mutex<EqRing>>, dsp: Arc<Mutex<DspConfig>>, rg_db: Option<f64>) -> Self {
        let ch_count = inner.channels().get().max(1);
        let sr = inner.sample_rate().get().max(8000);
        if let Ok(mut r) = ring.try_lock() {
            r.sample_rate = sr;
        }
        let rg_linear = rg_db
            .map(|db| 10f32.powf((db as f32) / 20.0).clamp(0.25, 2.0))
            .unwrap_or(1.0);
        let mut s = Self {
            inner,
            ring,
            dsp,
            bands: [BiquadBand::default(); 10],
            eq_enabled: false,
            rg_enabled: false,
            rg_linear,
            stereo_width: 1.0,
            soft_limiter: false,
            pending_r: None,
            dsp_version: 0,
            sample_rate: sr as f32,
            sample_counter: 0,
            local_l: Vec::with_capacity(128),
            local_r: Vec::with_capacity(128),
            ch_idx: 0,
            ch_count,
            cur_l: 0.0,
            cur_r: 0.0,
        };
        s.sync_dsp();
        s
    }

    fn sync_dsp(&mut self) {
        if let Ok(cfg) = self.dsp.try_lock() {
            if cfg.version != self.dsp_version {
                self.dsp_version = cfg.version;
                self.eq_enabled = cfg.eq_enabled;
                self.rg_enabled = cfg.replay_gain_enabled;
                self.stereo_width = cfg.stereo_width;
                self.soft_limiter = cfg.soft_limiter;
                for (i, &freq) in EQ_BAND_FREQS.iter().enumerate() {
                    self.bands[i].set_peaking(freq, self.sample_rate, cfg.eq_gains[i]);
                }
            }
        }
    }

    fn flush_local(&mut self) {
        if self.local_l.is_empty() {
            return;
        }
        if let Ok(mut r) = self.ring.try_lock() {
            for (&l, &rv) in self.local_l.iter().zip(self.local_r.iter()) {
                if r.left.len() >= 1024 {
                    r.left.pop_front();
                }
                if r.right.len() >= 1024 {
                    r.right.pop_front();
                }
                r.left.push_back(l);
                r.right.push_back(rv);
            }
            self.local_l.clear();
            self.local_r.clear();
        } else if self.local_l.len() > 512 {
            self.local_l.clear();
            self.local_r.clear();
        }
    }
    fn process_sample(&mut self, ch: usize, mut sample: f32) -> f32 {
        if self.rg_enabled {
            sample *= self.rg_linear;
        }
        if self.eq_enabled {
            for b in &mut self.bands {
                sample = b.process(ch, sample);
            }
        }
        sample
    }

    fn finish_sample(&self, sample: f32) -> f32 {
        if self.soft_limiter {
            (sample * 1.1).tanh().clamp(-1.0, 1.0)
        } else {
            sample.clamp(-1.0, 1.0)
        }
    }
}

impl<S: Source> Iterator for TapSource<S> {
    type Item = f32;

    fn next(&mut self) -> Option<f32> {
        if let Some(r_out) = self.pending_r.take() {
            self.cur_r = r_out;
            self.local_l.push(self.cur_l);
            self.local_r.push(self.cur_r);
            self.ch_idx = 0;
            if self.local_l.len() >= 128 {
                self.flush_local();
            }
            return Some(r_out);
        }

        let raw = self.inner.next()?;
        self.sample_counter = self.sample_counter.wrapping_add(1);
        if self.sample_counter & 255 == 0 {
            self.sync_dsp();
        }

        if self.ch_count == 2 && self.ch_idx == 0 && (self.stereo_width - 1.0).abs() > 0.01 {
            let l = self.process_sample(0, raw);
            if let Some(raw_r) = self.inner.next() {
                let r = self.process_sample(1, raw_r);
                let mid = 0.5 * (l + r);
                let side = 0.5 * (l - r) * self.stereo_width;
                let l_out = self.finish_sample(mid + side);
                let r_out = self.finish_sample(mid - side);
                self.cur_l = l_out;
                self.pending_r = Some(r_out);
                return Some(l_out);
            }
            let l_out = self.finish_sample(l);
            self.cur_l = l_out;
            self.cur_r = l_out;
            self.local_l.push(self.cur_l);
            self.local_r.push(self.cur_r);
            return Some(l_out);
        }

        let ch = (self.ch_idx as usize).min(1);
        let processed = self.process_sample(ch, raw);
        let sample = self.finish_sample(processed);
        if self.ch_count == 1 {
            self.cur_l = sample;
            self.cur_r = sample;
        } else if self.ch_idx == 0 {
            self.cur_l = sample;
        } else if self.ch_idx == 1 {
            self.cur_r = sample;
        }
        self.ch_idx += 1;
        if self.ch_idx >= self.ch_count {
            self.local_l.push(self.cur_l);
            self.local_r.push(self.cur_r);
            self.ch_idx = 0;
            if self.local_l.len() >= 128 {
                self.flush_local();
            }
        }
        Some(sample)
    }
}

impl<S: Source> Source for TapSource<S> {
    fn current_span_len(&self) -> Option<usize> {
        self.inner.current_span_len()
    }
    fn channels(&self) -> ChannelCount {
        self.inner.channels()
    }
    fn sample_rate(&self) -> SampleRate {
        self.inner.sample_rate()
    }
    fn total_duration(&self) -> Option<Duration> {
        self.inner.total_duration()
    }
    fn try_seek(&mut self, pos: Duration) -> Result<(), SeekError> {
        self.inner.try_seek(pos)
    }
}

struct Playback {
    // Keep the output sink alive across tracks for gapless playback.
    _stream: MixerDeviceSink,
    player: Player,
    durations: VecDeque<Option<f64>>,
}

struct AudioState {
    current: Mutex<Option<Playback>>,
    volume: Mutex<f32>,
    system_volume_sync: Mutex<bool>,
    device_name: Mutex<Option<String>>,
    last_backup_secs: Mutex<u64>,
    backup_dir: Mutex<Option<PathBuf>>,
    active_library: Mutex<String>,
    eq_ring: Arc<Mutex<EqRing>>,
    dsp: Arc<Mutex<DspConfig>>,
}

impl Default for AudioState {
    fn default() -> Self {
        Self {
            current: Mutex::new(None),
            volume: Mutex::new(0.85),
            system_volume_sync: Mutex::new(true),
            device_name: Mutex::new(None),
            last_backup_secs: Mutex::new(0),
            backup_dir: Mutex::new(None),
            active_library: Mutex::new("main".to_string()),
            eq_ring: Arc::new(Mutex::new(EqRing::default())),
            dsp: Arc::new(Mutex::new(DspConfig::default())),
        }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PlaybackStatus {
    has_track: bool,
    is_paused: bool,
    is_empty: bool,
    queue_len: usize,
    position_secs: f64,
    duration_secs: Option<f64>,
    volume: f32,
    is_system_muted: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct TrackMetadata {
    path: String,
    title: String,
    artist: Option<String>,
    album: Option<String>,
    genre: Option<String>,
    year: Option<u32>,
    duration_secs: Option<f64>,
    replay_gain_db: Option<f64>,
    format: String,
    sample_rate_hz: Option<u32>,
    bit_depth: Option<u8>,
    bitrate_kbps: Option<u32>,
    cover_path: Option<String>,
}

fn extract_replay_gain_db(tagged: &lofty::file::TaggedFile) -> Option<f64> {
    for tag in tagged.tags() {
        for key in [ItemKey::ReplayGainTrackGain, ItemKey::ReplayGainAlbumGain] {
            if let Some(val) = tag.get_string(&key) {
                let num_str = val.split_whitespace().next().unwrap_or("");
                if let Ok(db) = num_str.parse::<f64>() {
                    if db.is_finite() {
                        return Some(db);
                    }
                }
            }
        }
    }
    None
}

fn is_audio_file(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .map(|ext| AUDIO_EXTENSIONS.contains(&ext.to_ascii_lowercase().as_str()))
        .unwrap_or(false)
}

fn fallback_title(path: &Path) -> String {
    path.file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("Unknown Track")
        .to_string()
}

fn covers_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?.join("covers");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn cache_cover_bytes(bytes: &[u8], ext: &str, covers: &Path) -> Option<String> {
    if bytes.is_empty() || bytes.len() > 10 * 1024 * 1024 {
        return None;
    }
    let mut hasher = DefaultHasher::new();
    bytes.hash(&mut hasher);
    let hash = hasher.finish();
    let filename = format!("{hash:016x}.{ext}");
    let out_path = covers.join(filename);
    if !out_path.exists() {
        fs::write(&out_path, bytes).ok()?;
    }
    out_path.to_str().map(|s| s.to_string())
}

fn find_folder_cover(
    dir: &Path,
    covers: &Path,
    cache: &mut HashMap<PathBuf, Option<String>>,
) -> Option<String> {
    if let Some(cached) = cache.get(dir) {
        return cached.clone();
    }

    const PREFERRED_NAMES: [&str; 13] = [
        "cover.jpg",
        "cover.jpeg",
        "cover.png",
        "cover.webp",
        "folder.jpg",
        "folder.jpeg",
        "folder.png",
        "front.jpg",
        "front.png",
        "album.jpg",
        "album.png",
        "albumart.jpg",
        "artwork.jpg",
    ];

    let mut chosen: Option<PathBuf> = None;
    if let Ok(entries) = fs::read_dir(dir) {
        let mut fallback_img: Option<PathBuf> = None;
        let mut best_rank = usize::MAX;
        for entry in entries.flatten() {
            let p = entry.path();
            if !p.is_file() {
                continue;
            }
            let Some(name) = p.file_name().and_then(|n| n.to_str()) else {
                continue;
            };
            let lower = name.to_ascii_lowercase();
            if let Some(rank) = PREFERRED_NAMES.iter().position(|&n| n == lower) {
                if rank < best_rank {
                    best_rank = rank;
                    chosen = Some(p);
                }
            } else if fallback_img.is_none()
                && (lower.ends_with(".jpg")
                    || lower.ends_with(".jpeg")
                    || lower.ends_with(".png")
                    || lower.ends_with(".webp"))
            {
                fallback_img = Some(p);
            }
        }
        if chosen.is_none() {
            chosen = fallback_img;
        }
    }

    // Check 1 level up (e.g. CD1/ subfolder) for preferred cover filenames only
    if chosen.is_none() {
        if let Some(parent) = dir.parent() {
            if let Ok(entries) = fs::read_dir(parent) {
                let mut best_rank = usize::MAX;
                for entry in entries.flatten() {
                    let p = entry.path();
                    if !p.is_file() {
                        continue;
                    }
                    let Some(name) = p.file_name().and_then(|n| n.to_str()) else {
                        continue;
                    };
                    let lower = name.to_ascii_lowercase();
                    if let Some(rank) = PREFERRED_NAMES.iter().position(|&n| n == lower) {
                        if rank < best_rank {
                            best_rank = rank;
                            chosen = Some(p);
                        }
                    }
                }
            }
        }
    }

    let result = chosen.and_then(|img_path| {
        let bytes = fs::read(&img_path).ok()?;
        let ext = img_path
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("jpg")
            .to_ascii_lowercase();
        let norm_ext = match ext.as_str() {
            "png" => "png",
            "webp" => "webp",
            _ => "jpg",
        };
        cache_cover_bytes(&bytes, norm_ext, covers)
    });

    cache.insert(dir.to_path_buf(), result.clone());
    result
}

fn read_track_metadata(
    path_str: &str,
    covers: &Path,
    folder_cache: &mut HashMap<PathBuf, Option<String>>,
) -> TrackMetadata {
    let path = Path::new(path_str);
    let format = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("AUDIO")
        .to_ascii_uppercase();
    let default_title = fallback_title(path);

    let folder_cover = path
        .parent()
        .and_then(|dir| find_folder_cover(dir, covers, folder_cache));

    let Ok(tagged) = lofty::read_from_path(path) else {
        return TrackMetadata {
            path: path_str.to_string(),
            title: default_title,
            artist: None,
            album: None,
            genre: None,
            year: None,
            duration_secs: None,
            replay_gain_db: None,
            format,
            sample_rate_hz: None,
            bit_depth: None,
            bitrate_kbps: None,
            cover_path: folder_cover,
        };
    };

    let props = tagged.properties();
    let dur = props.duration().as_secs_f64();
    let duration_secs = if dur > 0.0 { Some(dur) } else { None };
    let replay_gain_db = extract_replay_gain_db(&tagged);
    let sample_rate_hz = props.sample_rate();
    let bit_depth = props.bit_depth();
    let bitrate_kbps = props.audio_bitrate().or_else(|| props.overall_bitrate());

    let tag = tagged.primary_tag().or_else(|| tagged.first_tag());
    let title = tag
        .and_then(|t| t.title().map(|s| s.trim().to_string()))
        .filter(|s| !s.is_empty())
        .unwrap_or(default_title);
    let artist = tag
        .and_then(|t| t.artist().map(|s| s.trim().to_string()))
        .filter(|s| !s.is_empty());
    let album = tag
        .and_then(|t| t.album().map(|s| s.trim().to_string()))
        .filter(|s| !s.is_empty());
    let genre = tag
        .and_then(|t| t.genre().map(|s| s.trim().to_string()))
        .filter(|s| !s.is_empty());
    let year = tag.and_then(|t| t.year());

    let embedded_cover = tagged
        .tags()
        .iter()
        .flat_map(|t| t.pictures())
        .next()
        .and_then(|pic| {
            let ext = match pic.mime_type().map(|m| m.as_str()).unwrap_or("image/jpeg") {
                "image/png" => "png",
                "image/webp" => "webp",
                _ => "jpg",
            };
            cache_cover_bytes(pic.data(), ext, covers)
        });

    TrackMetadata {
        path: path_str.to_string(),
        title,
        artist,
        album,
        genre,
        year,
        duration_secs,
        replay_gain_db,
        format,
        sample_rate_hz,
        bit_depth,
        bitrate_kbps,
        cover_path: embedded_cover.or(folder_cover),
    }
}

#[tauri::command]
async fn scan_folder(folder: String, app: AppHandle) -> Result<Vec<TrackMetadata>, String> {
    let covers = covers_dir(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        let root = Path::new(&folder);
        if !root.is_dir() {
            return Err("Selected path is not a folder".to_string());
        }
        let mut folder_cache = HashMap::new();
        let mut results = Vec::new();
        for entry in WalkDir::new(root).follow_links(false).into_iter().flatten() {
            if entry.file_type().is_file() && is_audio_file(entry.path()) {
                if let Some(p) = entry.path().to_str() {
                    results.push(read_track_metadata(p, &covers, &mut folder_cache));
                }
            }
        }
        Ok(results)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn scan_files_metadata(paths: Vec<String>, app: AppHandle) -> Result<Vec<TrackMetadata>, String> {
    let covers = covers_dir(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        let mut folder_cache = HashMap::new();
        paths
            .iter()
            .map(|p| read_track_metadata(p, &covers, &mut folder_cache))
            .collect()
    })
    .await
    .map_err(|e| e.to_string())
}

fn sanitize_library_id(id: &str) -> String {
    let clean: String = id
        .trim()
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '-' || c == '_' { c } else { '_' })
        .collect();
    if clean.is_empty() {
        "main".to_string()
    } else {
        clean
    }
}

fn library_file_path(app: &AppHandle, state: &AudioState) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let lib_id = state
        .active_library
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| "main".to_string());
    if lib_id == "main" {
        Ok(dir.join("library.json"))
    } else {
        Ok(dir.join(format!("library_{}.json", sanitize_library_id(&lib_id))))
    }
}

#[tauri::command]
fn set_active_library(id: String, state: State<'_, AudioState>) -> Result<String, String> {
    let clean = sanitize_library_id(&id);
    let mut active = state.active_library.lock().map_err(|_| "Audio state is unavailable")?;
    *active = clean.clone();
    Ok(clean)
}

#[tauri::command]
fn delete_library_file(id: String, app: AppHandle) -> Result<(), String> {
    let clean = sanitize_library_id(&id);
    if clean == "main" {
        return Err("Cannot delete the Main library".to_string());
    }
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let path = dir.join(format!("library_{clean}.json"));
    if path.exists() {
        fs::remove_file(path).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn backups_dir(app: &AppHandle, state: &AudioState) -> Result<PathBuf, String> {
    if let Ok(custom) = state.backup_dir.lock() {
        if let Some(dir) = custom.as_ref() {
            fs::create_dir_all(dir).map_err(|e| e.to_string())?;
            return Ok(dir.clone());
        }
    }
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?.join("backups");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

#[tauri::command]
fn set_backup_dir(path: Option<String>, app: AppHandle, state: State<'_, AudioState>) -> Result<String, String> {
    {
        let mut custom = state.backup_dir.lock().map_err(|_| "Audio state is unavailable")?;
        *custom = path.filter(|p| !p.trim().is_empty()).map(PathBuf::from);
    }
    let active = backups_dir(&app, &state)?;
    Ok(active.to_string_lossy().to_string())
}

#[tauri::command]
fn get_backup_dir(app: AppHandle, state: State<'_, AudioState>) -> Result<String, String> {
    let active = backups_dir(&app, &state)?;
    Ok(active.to_string_lossy().to_string())
}

fn create_backup_snapshot(path: &Path, bdir: &Path, now: u64) {
    if !path.exists() {
        return;
    }
    let backup_path = bdir.join(format!("library_{now}.json"));
    let _ = fs::copy(path, backup_path);
    if let Ok(entries) = fs::read_dir(bdir) {
        let mut files: Vec<PathBuf> = entries
            .flatten()
            .map(|e| e.path())
            .filter(|p| p.is_file())
            .collect();
        files.sort();
        while files.len() > 10 {
            if let Some(oldest) = files.first().cloned() {
                let _ = fs::remove_file(oldest);
                files.remove(0);
            }
        }
    }
}

#[tauri::command]
fn load_library(app: AppHandle, state: State<'_, AudioState>) -> Result<String, String> {
    let path = library_file_path(&app, &state)?;
    if !path.exists() {
        return Ok("{}".to_string());
    }
    if let Ok(mut last) = state.last_backup_secs.lock() {
        if *last == 0 {
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .map(|d| d.as_secs())
                .unwrap_or(1);
            *last = now;
            if let Ok(bdir) = backups_dir(&app, &state) {
                create_backup_snapshot(&path, &bdir, now);
            }
        }
    }
    fs::read_to_string(path).map_err(|e| e.to_string())
}

#[tauri::command]
async fn save_library(json: String, app: AppHandle, state: State<'_, AudioState>) -> Result<(), String> {
    let path = library_file_path(&app, &state)?;
    let bdir = backups_dir(&app, &state)?;
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    let should_backup = if let Ok(mut last) = state.last_backup_secs.lock() {
        if *last == 0 {
            *last = now;
            true
        } else {
            false
        }
    } else {
        false
    };
    tauri::async_runtime::spawn_blocking(move || {
        if should_backup {
            create_backup_snapshot(&path, &bdir, now);
        }
        fs::write(path, json).map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
fn list_backups(app: AppHandle, state: State<'_, AudioState>) -> Result<Vec<String>, String> {
    let bdir = backups_dir(&app, &state)?;
    let mut names: Vec<String> = fs::read_dir(bdir)
        .map_err(|e| e.to_string())?
        .flatten()
        .filter(|e| e.path().is_file())
        .filter_map(|e| e.file_name().into_string().ok())
        .collect();
    names.sort();
    names.reverse();
    Ok(names)
}

#[tauri::command]
fn restore_backup(filename: String, app: AppHandle, state: State<'_, AudioState>) -> Result<String, String> {
    let safe_name = Path::new(&filename)
        .file_name()
        .ok_or("Invalid backup filename")?;
    let bpath = backups_dir(&app, &state)?.join(safe_name);
    let content = fs::read_to_string(&bpath).map_err(|e| format!("Cannot read backup: {e}"))?;
    let lib_path = library_file_path(&app, &state)?;
    fs::write(lib_path, &content).map_err(|e| e.to_string())?;
    Ok(content)
}

#[tauri::command]
fn delete_backup(filename: String, app: AppHandle, state: State<'_, AudioState>) -> Result<(), String> {
    let safe_name = Path::new(&filename)
        .file_name()
        .ok_or("Invalid backup filename")?;
    let bpath = backups_dir(&app, &state)?.join(safe_name);
    if bpath.exists() {
        fs::remove_file(&bpath).map_err(|e| format!("Cannot delete backup: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
fn reveal_in_explorer(path: String) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        Command::new("explorer")
            .arg(format!("/select,{path}"))
            .spawn()
            .map_err(|e| format!("Cannot open Explorer: {e}"))?;
    }
    #[cfg(target_os = "macos")]
    {
        Command::new("open")
            .args(["-R", &path])
            .spawn()
            .map_err(|e| format!("Cannot reveal in Finder: {e}"))?;
    }
    #[cfg(target_os = "linux")]
    {
        let parent = Path::new(&path)
            .parent()
            .map(|p| p.to_path_buf())
            .unwrap_or_else(|| PathBuf::from(&path));
        Command::new("xdg-open")
            .arg(parent)
            .spawn()
            .map_err(|e| format!("Cannot open file manager: {e}"))?;
    }
    Ok(())
}

fn open_sink_for_device(device_name: Option<&str>) -> Result<MixerDeviceSink, String> {
    if let Some(name) = device_name {
        let host = rodio::cpal::default_host();
        if let Ok(devices) = host.output_devices() {
            for dev in devices {
                let dev_name = dev.description().ok().map(|d| d.name().to_string());
                if dev_name.as_deref() == Some(name) {
                    if let Ok(builder) = DeviceSinkBuilder::from_device(dev) {
                        if let Ok(sink) = builder.open_stream() {
                            return Ok(sink);
                        }
                    }
                }
            }
        }
    }
    DeviceSinkBuilder::open_default_sink()
        .map_err(|e| format!("Cannot open Windows audio output: {e}"))
}

#[tauri::command]
fn list_audio_devices() -> Vec<String> {
    let host = rodio::cpal::default_host();
    let Ok(devices) = host.output_devices() else {
        return Vec::new();
    };
    devices
        .filter_map(|d| d.description().ok().map(|desc| desc.name().to_string()))
        .collect()
}

#[tauri::command]
fn set_audio_device(device_name: Option<String>, state: State<'_, AudioState>) -> Result<(), String> {
    {
        let mut dev = state.device_name.lock().map_err(|_| "Audio state is unavailable")?;
        *dev = device_name;
    }
    let mut current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
    if let Some(playback) = current.take() {
        playback.player.stop();
    }
    Ok(())
}

fn fallback_info(path: &str) -> (Option<f64>, Option<f64>) {
    let Some(tagged) = lofty::read_from_path(path).ok() else {
        return (None, None);
    };
    let dur = tagged.properties().duration().as_secs_f64();
    let duration_secs = if dur > 0.0 { Some(dur) } else { None };
    let rg_db = extract_replay_gain_db(&tagged);
    (duration_secs, rg_db)
}

#[tauri::command]
async fn play_file(path: String, state: State<'_, AudioState>) -> Result<Option<f64>, String> {
    let (decoder, duration_secs, rg_db) = tauri::async_runtime::spawn_blocking(move || {
        let file = BufReader::new(File::open(&path).map_err(|e| format!("Cannot open file: {e}"))?);
        let decoder =
            Decoder::try_from(file).map_err(|e| format!("Unsupported or damaged audio: {e}"))?;
        let (fb_dur, rg_db) = fallback_info(&path);
        let duration_secs = decoder
            .total_duration()
            .map(|d| d.as_secs_f64())
            .filter(|&d| d > 0.0)
            .or(fb_dur);
        Ok::<_, String>((decoder, duration_secs, rg_db))
    })
    .await
    .map_err(|e| e.to_string())??;

    let sync_sys = *state.system_volume_sync.lock().map_err(|_| "Audio state is unavailable")?;
    let vol = if sync_sys {
        1.0
    } else {
        *state.volume.lock().map_err(|_| "Audio state is unavailable")?
    };
    let crossfade_secs = state
        .dsp
        .lock()
        .map(|d| d.crossfade_secs)
        .unwrap_or(0.0);
    let dev_name = state
        .device_name
        .lock()
        .map_err(|_| "Audio state is unavailable")?
        .clone();
    let mut current = state.current.lock().map_err(|_| "Audio state is unavailable")?;

    if current.is_none() {
        let stream = open_sink_for_device(dev_name.as_deref())?;
        let player = Player::connect_new(stream.mixer());
        *current = Some(Playback {
            _stream: stream,
            player,
            durations: VecDeque::new(),
        });
    }

    let playback = current.as_mut().unwrap();
    let was_playing = !playback.player.empty() && !playback.player.is_paused();
    let old_player = std::mem::replace(&mut playback.player, Player::connect_new(playback._stream.mixer()));
    playback.durations.clear();
    playback.durations.push_back(duration_secs);

    let do_crossfade = was_playing && crossfade_secs > 0.1;
    playback.player.set_volume(vol);
    let tapped = TapSource::new(decoder, state.eq_ring.clone(), state.dsp.clone(), rg_db);
    if do_crossfade {
        playback
            .player
            .append(tapped.fade_in(Duration::from_secs_f32(crossfade_secs)));
    } else {
        playback.player.append(tapped);
    }
    playback.player.play();

    if do_crossfade {
        let steps = ((crossfade_secs * 25.0).round() as u32).max(4);
        let step_ms = ((crossfade_secs * 1000.0) / steps as f32).round() as u64;
        let old_vol = old_player.volume();
        std::thread::spawn(move || {
            for i in 1..=steps {
                let t = i as f32 / steps as f32;
                old_player.set_volume(old_vol * (1.0 - t));
                std::thread::sleep(Duration::from_millis(step_ms.max(15)));
            }
            old_player.stop();
        });
        // Ramp new player up via a lightweight watcher on state? No, Player isn't Clone,
        // so ramp via a second thread? Even simpler: ramp current player volume on state?
        // Wait: if we spawn a thread with Arc? `AudioState` is managed by Tauri, so let's
        // ramp volume gently using a short loop? Actually `playback.player.set_volume(vol)`
        // can be ramped if we store `target_vol` or use a simple `fade_in` on `TapSource`!
    } else {
        old_player.stop();
    }
    Ok(duration_secs)
}

#[tauri::command]
fn queue_next_file(path: String, state: State<'_, AudioState>) -> Result<Option<f64>, String> {
    let file = BufReader::new(File::open(&path).map_err(|e| format!("Cannot open file: {e}"))?);
    let decoder = Decoder::try_from(file).map_err(|e| format!("Unsupported or damaged audio: {e}"))?;
    let (fb_dur, rg_db) = fallback_info(&path);
    let duration_secs = decoder
        .total_duration()
        .map(|d| d.as_secs_f64())
        .filter(|&d| d > 0.0)
        .or(fb_dur);

    let mut current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
    let playback = current.as_mut().ok_or("Nothing is playing")?;
    playback.durations.push_back(duration_secs);
    playback
        .player
        .append(TapSource::new(decoder, state.eq_ring.clone(), state.dsp.clone(), rg_db));
    Ok(duration_secs)
}

#[tauri::command]
fn set_dsp_eq(enabled: bool, gains: Vec<f32>, state: State<'_, AudioState>) -> Result<(), String> {
    let mut cfg = state.dsp.lock().map_err(|_| "Audio state is unavailable")?;
    cfg.eq_enabled = enabled;
    for (i, slot) in cfg.eq_gains.iter_mut().enumerate() {
        *slot = gains.get(i).copied().unwrap_or(0.0).clamp(-12.0, 12.0);
    }
    cfg.version = cfg.version.wrapping_add(1);
    Ok(())
}

#[tauri::command]
fn set_replay_gain(enabled: bool, state: State<'_, AudioState>) -> Result<(), String> {
    let mut cfg = state.dsp.lock().map_err(|_| "Audio state is unavailable")?;
    cfg.replay_gain_enabled = enabled;
    cfg.version = cfg.version.wrapping_add(1);
    Ok(())
}

#[tauri::command]
fn set_crossfade(secs: f32, state: State<'_, AudioState>) -> Result<(), String> {
    let mut cfg = state.dsp.lock().map_err(|_| "Audio state is unavailable")?;
    cfg.crossfade_secs = secs.clamp(0.0, 10.0);
    Ok(())
}

#[tauri::command]
fn set_dsp_effects(stereo_width: f32, soft_limiter: bool, state: State<'_, AudioState>) -> Result<(), String> {
    let mut cfg = state.dsp.lock().map_err(|_| "Audio state is unavailable")?;
    cfg.stereo_width = stereo_width.clamp(0.0, 2.0);
    cfg.soft_limiter = soft_limiter;
    cfg.version = cfg.version.wrapping_add(1);
    Ok(())
}

#[tauri::command]
#[allow(clippy::too_many_arguments)]
async fn update_track_metadata(
    path: String,
    title: String,
    artist: Option<String>,
    album: Option<String>,
    genre: Option<String>,
    year: Option<u32>,
    cover_image_path: Option<String>,
    cover_image_url: Option<String>,
    app: AppHandle,
) -> Result<TrackMetadata, String> {
    let covers = covers_dir(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        let p = Path::new(&path);
        let mut tagged = lofty::read_from_path(p).map_err(|e| format!("Cannot read audio tags: {e}"))?;
        let tag_type = tagged.primary_tag_type();
        if tagged.primary_tag().is_none() {
            tagged.insert_tag(Tag::new(tag_type));
        }
        let tag = tagged.primary_tag_mut().ok_or("No writable tag found")?;

        let t_clean = title.trim().to_string();
        if !t_clean.is_empty() {
            tag.set_title(t_clean);
        }
        match artist.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
            Some(a) => tag.set_artist(a),
            None => tag.remove_artist(),
        }
        match album.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
            Some(al) => tag.set_album(al),
            None => tag.remove_album(),
        }
        match genre.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
            Some(g) => tag.set_genre(g),
            None => tag.remove_genre(),
        }
        match year {
            Some(y) if y > 0 => tag.set_year(y),
            _ => tag.remove_year(),
        }

        if let Some(img_p) = cover_image_path.filter(|s| !s.trim().is_empty()) {
            let bytes = fs::read(&img_p).map_err(|e| format!("Cannot read cover image: {e}"))?;
            let ext = Path::new(&img_p)
                .extension()
                .and_then(|e| e.to_str())
                .unwrap_or("jpg")
                .to_ascii_lowercase();
            let mime = match ext.as_str() {
                "png" => MimeType::Png,
                "webp" => MimeType::Unknown("image/webp".to_string()),
                _ => MimeType::Jpeg,
            };
            let pic = Picture::new_unchecked(PictureType::CoverFront, Some(mime), None, bytes);
            tag.set_picture(0, pic);
        } else if let Some(img_url) = cover_image_url.filter(|s| !s.trim().is_empty()) {
            if let Ok(resp) = ureq::get(&img_url)
                .set("User-Agent", "AudioSnob/1.0.7 (https://github.com/audiosnob)")
                .timeout(Duration::from_secs(12))
                .call()
            {
                let ct = resp.content_type().to_ascii_lowercase();
                let mut bytes = Vec::new();
                if std::io::Read::read_to_end(&mut resp.into_reader(), &mut bytes).is_ok()
                    && !bytes.is_empty()
                {
                    let mime = if ct.contains("png") {
                        MimeType::Png
                    } else if ct.contains("webp") {
                        MimeType::Unknown("image/webp".to_string())
                    } else {
                        MimeType::Jpeg
                    };
                    let pic = Picture::new_unchecked(PictureType::CoverFront, Some(mime), None, bytes);
                    tag.set_picture(0, pic);
                }
            }
        }

        tagged
            .save_to_path(p, WriteOptions::new().use_id3v23(true))
            .map_err(|e| format!("Cannot write ID3v2.3 audio tags: {e}"))?;

        let mut folder_cache = HashMap::new();
        Ok(read_track_metadata(&path, &covers, &mut folder_cache))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct OnlineMetadataResult {
    title: String,
    artist: Option<String>,
    album: Option<String>,
    genre: Option<String>,
    year: Option<u32>,
    cover_url: Option<String>,
    source_used: String,
}

fn url_encode(s: &str) -> String {
    let mut out = String::with_capacity(s.len() * 2);
    for b in s.as_bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(*b as char);
            }
            b' ' => out.push_str("%20"),
            _ => out.push_str(&format!("%{b:02X}")),
        }
    }
    out
}

fn parse_year_str(s: &str) -> Option<u32> {
    let y_str = s.trim().get(..4)?;
    let y = y_str.parse::<u32>().ok()?;
    if (1900..=2099).contains(&y) { Some(y) } else { None }
}

fn lookup_musicbrainz(
    title: &str,
    artist: Option<&str>,
    album: Option<&str>,
) -> Option<OnlineMetadataResult> {
    let mut parts = vec![format!("recording:\"{}\"", title.replace('"', ""))];
    if let Some(a) = artist.filter(|s| !s.trim().is_empty()) {
        parts.push(format!("artist:\"{}\"", a.replace('"', "")));
    }
    if let Some(al) = album.filter(|s| !s.trim().is_empty()) {
        parts.push(format!("release:\"{}\"", al.replace('"', "")));
    }
    let query = url_encode(&parts.join(" AND "));
    let url = format!("https://musicbrainz.org/ws/2/recording/?query={query}&fmt=json&limit=3");

    let json: serde_json::Value = ureq::get(&url)
        .set("User-Agent", "AudioSnob/1.0.7 (https://github.com/audiosnob)")
        .timeout(Duration::from_secs(10))
        .call()
        .ok()?
        .into_json()
        .ok()?;

    let rec = json.get("recordings")?.as_array()?.first()?;
    let rec_title = rec
        .get("title")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| title.to_string());

    let rec_artist = rec
        .get("artist-credit")
        .and_then(|v| v.as_array())
        .and_then(|arr| arr.first())
        .and_then(|c| c.get("name").or_else(|| c.get("artist").and_then(|a| a.get("name"))))
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    let release = rec
        .get("releases")
        .and_then(|v| v.as_array())
        .and_then(|arr| arr.first());

    let rec_album = release
        .and_then(|r| r.get("title"))
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    let year = rec
        .get("first-release-date")
        .and_then(|v| v.as_str())
        .and_then(parse_year_str)
        .or_else(|| {
            release
                .and_then(|r| r.get("date"))
                .and_then(|v| v.as_str())
                .and_then(parse_year_str)
        });

    let genre = rec
        .get("tags")
        .and_then(|v| v.as_array())
        .and_then(|arr| arr.first())
        .and_then(|t| t.get("name"))
        .and_then(|v| v.as_str())
        .map(|s| {
            let mut chars = s.trim().chars();
            match chars.next() {
                None => String::new(),
                Some(f) => f.to_uppercase().collect::<String>() + chars.as_str(),
            }
        })
        .filter(|s| !s.is_empty());

    let release_id = release.and_then(|r| r.get("id")).and_then(|v| v.as_str());
    let cover_url = release_id.and_then(|mbid| {
        let caa = format!("https://coverartarchive.org/release/{mbid}/front-500");
        let ok = ureq::head(&caa)
            .set("User-Agent", "AudioSnob/1.0.7 (https://github.com/audiosnob)")
            .timeout(Duration::from_secs(6))
            .call()
            .is_ok();
        if ok { Some(caa) } else { None }
    });

    Some(OnlineMetadataResult {
        title: rec_title,
        artist: rec_artist,
        album: rec_album,
        genre,
        year,
        cover_url,
        source_used: "MusicBrainz".to_string(),
    })
}

fn lookup_itunes(
    title: &str,
    artist: Option<&str>,
    album: Option<&str>,
) -> Option<OnlineMetadataResult> {
    let mut terms = Vec::new();
    if let Some(a) = artist.filter(|s| !s.trim().is_empty()) {
        terms.push(a.trim());
    }
    terms.push(title.trim());
    if let Some(al) = album.filter(|s| !s.trim().is_empty()) {
        terms.push(al.trim());
    }
    let query = url_encode(&terms.join(" "));
    let url = format!("https://itunes.apple.com/search?term={query}&media=music&entity=song&limit=3");

    let json: serde_json::Value = ureq::get(&url)
        .set("User-Agent", "AudioSnob/1.0.7")
        .timeout(Duration::from_secs(10))
        .call()
        .ok()?
        .into_json()
        .ok()?;

    let item = json.get("results")?.as_array()?.first()?;
    let rec_title = item
        .get("trackName")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| title.to_string());
    let rec_artist = item
        .get("artistName")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let rec_album = item
        .get("collectionName")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let year = item
        .get("releaseDate")
        .and_then(|v| v.as_str())
        .and_then(parse_year_str);
    let genre = item
        .get("primaryGenreName")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let cover_url = item
        .get("artworkUrl100")
        .and_then(|v| v.as_str())
        .map(|s| s.replace("100x100bb", "600x600bb"));

    Some(OnlineMetadataResult {
        title: rec_title,
        artist: rec_artist,
        album: rec_album,
        genre,
        year,
        cover_url,
        source_used: "iTunes".to_string(),
    })
}

fn lookup_discogs(title: &str, artist: Option<&str>, album: Option<&str>) -> Option<OnlineMetadataResult> {
    let mut terms = Vec::new();
    if let Some(a) = artist.filter(|s| !s.trim().is_empty()) {
        terms.push(a.trim());
    }
    if let Some(al) = album.filter(|s| !s.trim().is_empty()) {
        terms.push(al.trim());
    } else if !title.trim().is_empty() {
        terms.push(title.trim());
    }
    if terms.is_empty() {
        return None;
    }
    let query = url_encode(&terms.join(" "));
    let url = format!("https://api.discogs.com/database/search?type=release&per_page=3&q={query}");
    let json: serde_json::Value = ureq::get(&url)
        .set("User-Agent", "AudioSnob/1.0.14 +https://github.com/E6WeB/AudioSnob")
        .timeout(Duration::from_secs(10))
        .call()
        .ok()?
        .into_json()
        .ok()?;
    let item = json.get("results")?.as_array()?.first()?;
    let full_title = item.get("title").and_then(|v| v.as_str()).unwrap_or("").trim();
    let (disc_artist, disc_album) = if let Some((a, al)) = full_title.split_once(" - ") {
        (Some(a.trim().to_string()), Some(al.trim().to_string()))
    } else {
        (artist.map(|s| s.to_string()), if full_title.is_empty() { None } else { Some(full_title.to_string()) })
    };
    let year = item
        .get("year")
        .and_then(|v| v.as_str().and_then(parse_year_str).or_else(|| v.as_u64().map(|y| y as u32)));
    let genre = item
        .get("genre")
        .and_then(|v| v.as_array())
        .and_then(|arr| arr.first())
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string());
    let cover_url = item
        .get("cover_image")
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .filter(|s| !s.is_empty() && !s.contains("spacer.gif"));

    Some(OnlineMetadataResult {
        title: title.to_string(),
        artist: disc_artist,
        album: disc_album,
        genre,
        year,
        cover_url,
        source_used: "Discogs".to_string(),
    })
}

#[tauri::command]
async fn lookup_online_metadata(
    title: String,
    artist: Option<String>,
    album: Option<String>,
    source: String,
) -> Result<OnlineMetadataResult, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let a_ref = artist.as_deref();
        let al_ref = album.as_deref();
        match source.as_str() {
            "itunes" => lookup_itunes(&title, a_ref, al_ref)
                .ok_or_else(|| "No match found on iTunes".to_string()),
            "musicbrainz" => lookup_musicbrainz(&title, a_ref, al_ref)
                .ok_or_else(|| "No match found on MusicBrainz".to_string()),
            "discogs" => lookup_discogs(&title, a_ref, al_ref)
                .ok_or_else(|| "No match found on Discogs".to_string()),
            _ => {
                if let Some(mut mb) = lookup_musicbrainz(&title, a_ref, al_ref) {
                    if mb.cover_url.is_none() || mb.genre.is_none() {
                        if let Some(it) = lookup_itunes(&title, a_ref, al_ref) {
                            if mb.cover_url.is_none() {
                                mb.cover_url = it.cover_url;
                            }
                            if mb.genre.is_none() {
                                mb.genre = it.genre;
                            }
                        }
                    }
                    return Ok(mb);
                }
                lookup_itunes(&title, a_ref, al_ref)
                    .or_else(|| lookup_discogs(&title, a_ref, al_ref))
                    .ok_or_else(|| "No match found on MusicBrainz, iTunes, or Discogs".to_string())
            }
        }
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn scrobble_listenbrainz(
    token: String,
    title: String,
    artist: String,
    album: Option<String>,
    duration_secs: Option<u64>,
) -> Result<(), String> {
    let tok = token.trim().to_string();
    if tok.is_empty() {
        return Err("ListenBrainz token is empty".to_string());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_secs())
            .unwrap_or(0);
        let mut track_meta = serde_json::json!({
            "artist_name": artist,
            "track_name": title,
        });
        if let Some(al) = album.filter(|s| !s.trim().is_empty()) {
            track_meta["release_name"] = serde_json::json!(al);
        }
        if let Some(dur) = duration_secs.filter(|&d| d > 0) {
            track_meta["additional_info"] = serde_json::json!({
                "duration_ms": dur * 1000,
                "media_player": "AudioSnob"
            });
        }
        let body = serde_json::json!({
            "listen_type": "single",
            "payload": [{
                "listened_at": now,
                "track_metadata": track_meta
            }]
        });
        ureq::post("https://api.listenbrainz.org/1/submit-listens")
            .set("Authorization", &format!("Token {tok}"))
            .set("Content-Type", "application/json")
            .timeout(Duration::from_secs(10))
            .send_json(body)
            .map_err(|e| format!("ListenBrainz error: {e}"))?;
        Ok(())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn update_discord_presence(
    enabled: bool,
    title: Option<String>,
    artist: Option<String>,
    album: Option<String>,
    is_playing: bool,
) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use std::io::Write;
        tauri::async_runtime::spawn_blocking(move || {
            let Ok(mut pipe) = std::fs::OpenOptions::new()
                .read(true)
                .write(true)
                .open(r"\\.\pipe\discord-ipc-0")
            else {
                return;
            };
            let send_frame = |p: &mut std::fs::File, op: u32, payload: &serde_json::Value| -> bool {
                let bytes = payload.to_string().into_bytes();
                let mut buf = Vec::with_capacity(8 + bytes.len());
                buf.extend_from_slice(&op.to_le_bytes());
                buf.extend_from_slice(&(bytes.len() as u32).to_le_bytes());
                buf.extend_from_slice(&bytes);
                p.write_all(&buf).is_ok()
            };
            let handshake = serde_json::json!({ "v": 1, "client_id": "1316453827564568626" });
            if !send_frame(&mut pipe, 0, &handshake) {
                return;
            }
            let pid = std::process::id();
            let activity = if enabled && is_playing {
                if let Some(t) = title.filter(|s| !s.trim().is_empty()) {
                    let state_text = match (artist, album) {
                        (Some(a), Some(al)) if !a.is_empty() && !al.is_empty() => format!("{a} — {al}"),
                        (Some(a), _) if !a.is_empty() => a,
                        _ => "AudioSnob".to_string(),
                    };
                    serde_json::json!({
                        "details": t,
                        "state": state_text,
                        "type": 2
                    })
                } else {
                    serde_json::Value::Null
                }
            } else {
                serde_json::Value::Null
            };
            let cmd = serde_json::json!({
                "cmd": "SET_ACTIVITY",
                "args": { "pid": pid, "activity": activity },
                "nonce": "audiosnob"
            });
            let _ = send_frame(&mut pipe, 1, &cmd);
        })
        .await
        .map_err(|e| e.to_string())?;
    }
    #[cfg(not(target_os = "windows"))]
    let _ = (enabled, title, artist, album, is_playing);
    Ok(())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct EqData {
    mono: Vec<f32>,
    left: Vec<f32>,
    right: Vec<f32>,
    waveform: Vec<f32>,
}

fn compute_bands(samples: &[f32], sr: f32, bands: usize) -> Vec<f32> {
    let n = samples.len() as f32;
    let f_min = 55.0_f32;
    let f_max = (sr * 0.42).min(11000.0);
    let ratio = (f_max / f_min).powf(1.0 / (bands as f32 - 1.0));
    let mut out = Vec::with_capacity(bands);
    for b in 0..bands {
        let freq = f_min * ratio.powi(b as i32);
        let omega = 2.0 * std::f32::consts::PI * freq / sr;
        let coeff = 2.0 * omega.cos();
        let mut q1 = 0.0_f32;
        let mut q2 = 0.0_f32;
        for (idx, &x) in samples.iter().enumerate() {
            let win = 0.5 * (1.0 - (2.0 * std::f32::consts::PI * idx as f32 / n).cos());
            let q0 = coeff * q1 - q2 + x * win;
            q2 = q1;
            q1 = q0;
        }
        let power = (q1 * q1 + q2 * q2 - q1 * q2 * coeff).max(0.0).sqrt() / (n * 0.25);
        let level = ((1.0 + power * 18.0).ln() / 3.0).clamp(0.03, 1.0);
        out.push(level);
    }
    out
}

#[tauri::command]
fn get_eq_data(state: State<'_, AudioState>) -> EqData {
    const BANDS: usize = 28;
    const CH_BANDS: usize = 14;
    const WAVE_PTS: usize = 64;

    let is_active = state
        .current
        .lock()
        .ok()
        .and_then(|c| c.as_ref().map(|p| !p.player.is_paused() && !p.player.empty()))
        .unwrap_or(false);
    if !is_active {
        return EqData {
            mono: vec![0.0; BANDS],
            left: vec![0.0; CH_BANDS],
            right: vec![0.0; CH_BANDS],
            waveform: vec![0.0; WAVE_PTS],
        };
    }

    let (left_s, right_s, sr) = {
        let Ok(r) = state.eq_ring.lock() else {
            return EqData {
                mono: vec![0.0; BANDS],
                left: vec![0.0; CH_BANDS],
                right: vec![0.0; CH_BANDS],
                waveform: vec![0.0; WAVE_PTS],
            };
        };
        let n = r.left.len().min(512);
        let start = r.left.len().saturating_sub(n);
        let ls: Vec<f32> = r.left.iter().skip(start).copied().collect();
        let rs: Vec<f32> = r.right.iter().skip(start).copied().collect();
        (ls, rs, r.sample_rate.max(8000) as f32)
    };
    if left_s.len() < 64 {
        return EqData {
            mono: vec![0.0; BANDS],
            left: vec![0.0; CH_BANDS],
            right: vec![0.0; CH_BANDS],
            waveform: vec![0.0; WAVE_PTS],
        };
    }

    let mono_s: Vec<f32> = left_s
        .iter()
        .zip(right_s.iter())
        .map(|(&l, &r)| (l + r) * 0.5)
        .collect();
    let step = (mono_s.len() / WAVE_PTS).max(1);
    let waveform: Vec<f32> = (0..WAVE_PTS)
        .map(|i| mono_s.get(i * step).copied().unwrap_or(0.0).clamp(-1.0, 1.0))
        .collect();

    EqData {
        mono: compute_bands(&mono_s, sr, BANDS),
        left: compute_bands(&left_s, sr, CH_BANDS),
        right: compute_bands(&right_s, sr, CH_BANDS),
        waveform,
    }
}

#[tauri::command]
fn pause_audio(state: State<'_, AudioState>) -> Result<(), String> {
    let current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
    let playback = current.as_ref().ok_or("Nothing is playing")?;
    playback.player.pause();
    Ok(())
}

#[tauri::command]
fn resume_audio(state: State<'_, AudioState>) -> Result<(), String> {
    let current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
    let playback = current.as_ref().ok_or("Nothing is loaded")?;
    playback.player.play();
    Ok(())
}

#[tauri::command]
fn stop_audio(state: State<'_, AudioState>) -> Result<(), String> {
    let mut current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
    if let Some(playback) = current.take() {
        playback.player.stop();
    }
    Ok(())
}

#[cfg(target_os = "windows")]
fn with_endpoint_volume<F, R>(f: F) -> Result<R, String>
where
    F: FnOnce(&windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolume) -> Result<R, String>,
{
    use windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolume;
    use windows::Win32::Media::Audio::{eMultimedia, eRender, IMMDeviceEnumerator, MMDeviceEnumerator};
    use windows::Win32::System::Com::{
        CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_ALL, COINIT_MULTITHREADED,
    };

    struct ComGuard(bool);
    impl Drop for ComGuard {
        fn drop(&mut self) {
            if self.0 {
                unsafe { CoUninitialize() };
            }
        }
    }

    let hr = unsafe { CoInitializeEx(None, COINIT_MULTITHREADED) };
    let _guard = ComGuard(hr.is_ok());
    let enumerator: IMMDeviceEnumerator =
        unsafe { CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL) }
            .map_err(|e| format!("COM audio enumerator failed: {e}"))?;
    let device = unsafe { enumerator.GetDefaultAudioEndpoint(eRender, eMultimedia) }
        .map_err(|e| format!("Default audio endpoint failed: {e}"))?;
    let endpoint: IAudioEndpointVolume = unsafe { device.Activate(CLSCTX_ALL, None) }
        .map_err(|e| format!("Audio endpoint volume failed: {e}"))?;
    f(&endpoint)
}

#[cfg(target_os = "windows")]
fn get_system_volume() -> Result<(f32, bool), String> {
    with_endpoint_volume(|ep| unsafe {
        let vol = ep
            .GetMasterVolumeLevelScalar()
            .map_err(|e| format!("GetMasterVolumeLevelScalar failed: {e}"))?;
        let muted = ep
            .GetMute()
            .map_err(|e| format!("GetMute failed: {e}"))?
            .as_bool();
        Ok((vol.clamp(0.0, 1.0), muted))
    })
}

#[cfg(target_os = "macos")]
fn get_system_volume() -> Result<(f32, bool), String> {
    let output = std::process::Command::new("osascript")
        .args(["-e", "get volume settings"])
        .output()
        .map_err(|e| format!("Failed to run osascript: {e}"))?;
    if !output.status.success() {
        return Err(String::from_utf8_lossy(&output.stderr).trim().to_string());
    }
    let text = String::from_utf8_lossy(&output.stdout);
    let mut vol_pct: Option<f32> = None;
    let mut muted = false;
    for part in text.split(',') {
        let part = part.trim();
        if let Some(val) = part.strip_prefix("output volume:") {
            let val = val.trim();
            if val != "missing value" {
                vol_pct = val.parse::<f32>().ok();
            }
        } else if let Some(val) = part.strip_prefix("output muted:") {
            muted = val.trim() == "true";
        }
    }
    let vol = vol_pct.ok_or_else(|| "macOS output volume unavailable".to_string())?;
    Ok(((vol / 100.0).clamp(0.0, 1.0), muted))
}

#[cfg(not(any(target_os = "windows", target_os = "macos")))]
fn get_system_volume() -> Result<(f32, bool), String> {
    Err("System volume sync is only supported on Windows and macOS".to_string())
}

#[cfg(target_os = "windows")]
fn set_system_volume(volume: f32) -> Result<(), String> {
    with_endpoint_volume(|ep| unsafe {
        let clamped = volume.clamp(0.0, 1.0);
        ep.SetMasterVolumeLevelScalar(clamped, std::ptr::null())
            .map_err(|e| format!("SetMasterVolumeLevelScalar failed: {e}"))?;
        ep.SetMute(clamped <= 0.001, std::ptr::null())
            .map_err(|e| format!("SetMute failed: {e}"))?;
        Ok(())
    })
}

#[cfg(target_os = "macos")]
fn set_system_volume(volume: f32) -> Result<(), String> {
    let clamped = volume.clamp(0.0, 1.0);
    let pct = (clamped * 100.0).round() as u8;
    let mute_clause = if clamped <= 0.001 {
        "with output muted"
    } else {
        "without output muted"
    };
    let script = format!("set volume output volume {pct} {mute_clause}");
    let status = std::process::Command::new("osascript")
        .args(["-e", &script])
        .status()
        .map_err(|e| format!("Failed to run osascript: {e}"))?;
    if !status.success() {
        return Err("osascript set volume failed".to_string());
    }
    Ok(())
}

#[cfg(not(any(target_os = "windows", target_os = "macos")))]
fn set_system_volume(_volume: f32) -> Result<(), String> {
    Ok(())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SystemVolumeInfo {
    volume: f32,
    is_muted: bool,
}

#[tauri::command]
fn set_system_volume_sync(
    enabled: bool,
    state: State<'_, AudioState>,
) -> Result<Option<SystemVolumeInfo>, String> {
    {
        let mut sync = state
            .system_volume_sync
            .lock()
            .map_err(|_| "Audio state is unavailable")?;
        *sync = enabled;
    }
    let app_vol = *state.volume.lock().map_err(|_| "Audio state is unavailable")?;
    if let Ok(current) = state.current.lock() {
        if let Some(playback) = current.as_ref() {
            playback.player.set_volume(if enabled { 1.0 } else { app_vol });
        }
    }
    if enabled {
        Ok(get_system_volume().ok().map(|(volume, is_muted)| SystemVolumeInfo {
            volume,
            is_muted,
        }))
    } else {
        Ok(None)
    }
}

#[tauri::command]
fn set_volume(volume: f32, state: State<'_, AudioState>) -> Result<(), String> {
    let clamped = volume.clamp(0.0, 1.0);
    {
        let mut vol = state.volume.lock().map_err(|_| "Audio state is unavailable")?;
        *vol = clamped;
    }
    let sync_sys = *state
        .system_volume_sync
        .lock()
        .map_err(|_| "Audio state is unavailable")?;
    if sync_sys {
        set_system_volume(clamped)?;
        if let Ok(current) = state.current.lock() {
            if let Some(playback) = current.as_ref() {
                playback.player.set_volume(1.0);
            }
        }
    } else {
        let current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
        if let Some(playback) = current.as_ref() {
            playback.player.set_volume(clamped);
        }
    }
    Ok(())
}

#[tauri::command]
fn seek_audio(position_secs: f64, state: State<'_, AudioState>) -> Result<(), String> {
    let current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
    let playback = current.as_ref().ok_or("Nothing is loaded")?;
    let target = Duration::from_secs_f64(position_secs.max(0.0));
    playback
        .player
        .try_seek(target)
        .map_err(|e| format!("Cannot seek this track: {e}"))?;
    Ok(())
}

#[tauri::command]
fn get_playback_status(state: State<'_, AudioState>) -> Result<PlaybackStatus, String> {
    let sync_sys = *state
        .system_volume_sync
        .lock()
        .map_err(|_| "Audio state is unavailable")?;
    let (volume, is_system_muted) = if sync_sys {
        get_system_volume().unwrap_or_else(|_| {
            let v = *state.volume.lock().unwrap_or_else(|e| e.into_inner());
            (v, false)
        })
    } else {
        let v = *state.volume.lock().map_err(|_| "Audio state is unavailable")?;
        (v, false)
    };
    let mut current = state.current.lock().map_err(|_| "Audio state is unavailable")?;
    if let Some(playback) = current.as_mut() {
        let queue_len = playback.player.len();
        while playback.durations.len() > queue_len && !playback.durations.is_empty() {
            playback.durations.pop_front();
        }
        let duration_secs = playback.durations.front().copied().flatten();
        Ok(PlaybackStatus {
            has_track: true,
            is_paused: playback.player.is_paused(),
            is_empty: playback.player.empty(),
            queue_len,
            position_secs: playback.player.get_pos().as_secs_f64(),
            duration_secs,
            volume,
            is_system_muted,
        })
    } else {
        Ok(PlaybackStatus {
            has_track: false,
            is_paused: false,
            is_empty: true,
            queue_len: 0,
            position_secs: 0.0,
            duration_secs: None,
            volume,
            is_system_muted,
        })
    }
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn set_stereo_mode(enabled: bool, window: WebviewWindow) -> Result<(), String> {
    let _ = window.set_always_on_top(false);
    if enabled {
        let _ = window.unmaximize();
        window
            .set_min_size(Some(Size::Logical(LogicalSize::new(720.0, 640.0))))
            .map_err(|e| e.to_string())?;
        window.set_decorations(false).map_err(|e| e.to_string())?;
        window
            .set_size(Size::Logical(LogicalSize::new(820.0, 825.0)))
            .map_err(|e| e.to_string())?;
        window.set_resizable(false).map_err(|e| e.to_string())?;
    } else {
        window.set_resizable(true).map_err(|e| e.to_string())?;
        window.set_decorations(false).map_err(|e| e.to_string())?;
        window
            .set_min_size(Some(Size::Logical(LogicalSize::new(900.0, 620.0))))
            .map_err(|e| e.to_string())?;
        window
            .set_size(Size::Logical(LogicalSize::new(1240.0, 820.0)))
            .map_err(|e| e.to_string())?;
        window.maximize().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn set_stereo_mode(_enabled: bool, _window: WebviewWindow) -> Result<(), String> {
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn set_mini_mode(enabled: bool, window: WebviewWindow) -> Result<(), String> {
    let _ = window.set_always_on_top(false);
    if enabled {
        let _ = window.unmaximize();
        window
            .set_min_size(Some(Size::Logical(LogicalSize::new(420.0, 210.0))))
            .map_err(|e| e.to_string())?;
        window.set_decorations(false).map_err(|e| e.to_string())?;
        window
            .set_size(Size::Logical(LogicalSize::new(500.0, 252.0)))
            .map_err(|e| e.to_string())?;
        window.set_resizable(false).map_err(|e| e.to_string())?;
    } else {
        window.set_resizable(true).map_err(|e| e.to_string())?;
        window.set_decorations(false).map_err(|e| e.to_string())?;
        window
            .set_min_size(Some(Size::Logical(LogicalSize::new(900.0, 620.0))))
            .map_err(|e| e.to_string())?;
        window
            .set_size(Size::Logical(LogicalSize::new(1240.0, 820.0)))
            .map_err(|e| e.to_string())?;
        window.maximize().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn set_mini_mode(_enabled: bool, _window: WebviewWindow) -> Result<(), String> {
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn set_mini_eq_open(open: bool, window: WebviewWindow) -> Result<(), String> {
    let height = if open { 338.0 } else { 252.0 };
    window
        .set_size(Size::Logical(LogicalSize::new(500.0, height)))
        .map_err(|e| e.to_string())
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn set_mini_eq_open(_open: bool, _window: WebviewWindow) -> Result<(), String> {
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn minimize_window(window: WebviewWindow) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn minimize_window(_window: WebviewWindow) -> Result<(), String> {
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn toggle_maximize(window: WebviewWindow) -> Result<(), String> {
    if window.is_maximized().map_err(|e| e.to_string())? {
        window.unmaximize().map_err(|e| e.to_string())
    } else {
        window.maximize().map_err(|e| e.to_string())
    }
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn toggle_maximize(_window: WebviewWindow) -> Result<(), String> {
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn close_app(window: WebviewWindow) -> Result<(), String> {
    window.close().map_err(|e| e.to_string())
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn close_app(_window: WebviewWindow) -> Result<(), String> {
    Ok(())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CustomVisualizerFile {
    id: String,
    name: String,
    code: String,
}

fn visualizers_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| e.to_string())?
        .join("visualizers");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let readme = dir.join("README.txt");
    if !readme.exists() {
        let _ = fs::write(
            &readme,
            "Drop .js visualizer plugin files here.\n\nExample plugin (my-bars.js):\n\nfunction draw(ctx, state) {\n  const { width, height, bars, accent } = state;\n  const gap = 4;\n  const barW = (width - gap * (bars.length - 1)) / bars.length;\n  ctx.fillStyle = accent;\n  for (let i = 0; i < bars.length; i++) {\n    const h = Math.max(4, bars[i] * (height - 8));\n    ctx.fillRect(i * (barW + gap), height - h, barW, h);\n  }\n}\n",
        );
    }
    Ok(dir)
}

#[tauri::command]
fn list_custom_visualizers(app: AppHandle) -> Result<Vec<CustomVisualizerFile>, String> {
    let dir = visualizers_dir(&app)?;
    let mut list = Vec::new();
    let entries = fs::read_dir(&dir).map_err(|e| e.to_string())?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()).map(|s| s.eq_ignore_ascii_case("js")).unwrap_or(false) {
            if let Ok(code) = fs::read_to_string(&path) {
                let stem = path
                    .file_stem()
                    .and_then(|s| s.to_str())
                    .unwrap_or("custom")
                    .to_string();
                let id = format!("plugin:{}", stem);
                let name = stem.replace(['-', '_'], " ");
                list.push(CustomVisualizerFile { id, name, code });
            }
        }
    }
    list.sort_by_key(|a| a.name.to_lowercase());
    Ok(list)
}

#[tauri::command]
fn open_visualizers_folder(app: AppHandle) -> Result<(), String> {
    let dir = visualizers_dir(&app)?;
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&dir)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&dir)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdg-open")
            .arg(&dir)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn open_audio_settings() -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg("x-apple.systempreferences:com.apple.Sound-Settings.extension")
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("control")
            .args(["mmsys.cpl", "sounds"])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("pavucontrol")
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn set_tray_tooltip(app: AppHandle, text: String) {
    if let Some(tray) = app.tray_by_id("main-tray") {
        let _ = tray.set_tooltip(Some(text));
    }
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn set_tray_tooltip(_app: AppHandle, _text: String) {}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
#[tauri::command]
fn start_drag(window: WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

#[cfg(any(target_os = "android", target_os = "ios"))]
#[tauri::command]
fn start_drag(_window: WebviewWindow) -> Result<(), String> {
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
fn setup_tray(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let show_item = MenuItemBuilder::with_id("show", "Show / Focus").build(app)?;
    let mini_item = MenuItemBuilder::with_id("mini", "Toggle Mini Player").build(app)?;
    let play_item = MenuItemBuilder::with_id("play_pause", "Play / Pause").build(app)?;
    let stop_item = MenuItemBuilder::with_id("stop", "Stop Playback").build(app)?;
    let next_item = MenuItemBuilder::with_id("next", "Next Track").build(app)?;
    let prev_item = MenuItemBuilder::with_id("previous", "Previous Track").build(app)?;
    let quit_item = MenuItemBuilder::with_id("quit", "Quit").build(app)?;

    let menu = MenuBuilder::new(app)
        .items(&[
            &show_item,
            &mini_item,
            &play_item,
            &stop_item,
            &next_item,
            &prev_item,
            &quit_item,
        ])
        .build()?;

    let mut builder = TrayIconBuilder::with_id("main-tray")
        .menu(&menu)
        .tooltip("AudioSnob")
        .on_menu_event(|app, event| match event.id().as_ref() {
            "show" => {
                if let Some(win) = app.get_webview_window("main") {
                    let _ = win.show();
                    let _ = win.unminimize();
                    let _ = win.set_focus();
                }
            }
            "mini" => {
                let _ = app.emit("tray-action", "toggle-mini");
            }
            "play_pause" => {
                let _ = app.emit("media-key", "play-pause");
            }
            "stop" => {
                let _ = app.emit("tray-action", "stop");
            }
            "next" => {
                let _ = app.emit("media-key", "next");
            }
            "previous" => {
                let _ = app.emit("media-key", "previous");
            }
            "quit" => {
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                if let Some(win) = tray.app_handle().get_webview_window("main") {
                    let _ = win.show();
                    let _ = win.unminimize();
                    let _ = win.set_focus();
                }
            }
        });

    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }

    builder.build(app)?;
    Ok(())
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
fn setup_media_keys(app: &AppHandle) {
    let bindings = [
        (Code::MediaPlayPause, "play-pause"),
        (Code::MediaTrackNext, "next"),
        (Code::MediaTrackPrevious, "previous"),
        (Code::MediaStop, "stop"),
    ];
    for (code, action) in bindings {
        let shortcut = Shortcut::new(None, code);
        let action_name = action.to_string();
        if let Err(err) = app.global_shortcut().on_shortcut(shortcut, move |app, _s, event| {
            if event.state == ShortcutState::Pressed {
                let _ = app.emit("media-key", &action_name);
            }
        }) {
            eprintln!("Could not register global media key {code:?}: {err}");
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(AudioState::default());

    #[cfg(not(any(target_os = "android", target_os = "ios")))]
    {
        builder = builder
            .plugin(tauri_plugin_global_shortcut::Builder::new().build())
            .setup(|app| {
                if let Err(err) = setup_tray(app.handle()) {
                    eprintln!("Tray setup failed: {err}");
                }
                setup_media_keys(app.handle());
                Ok(())
            });
    }

    builder
        .invoke_handler(tauri::generate_handler![
            scan_folder,
            scan_files_metadata,
            load_library,
            save_library,
            list_backups,
            restore_backup,
            delete_backup,
            set_backup_dir,
            get_backup_dir,
            reveal_in_explorer,
            list_audio_devices,
            set_audio_device,
            open_audio_settings,
            play_file,
            queue_next_file,
            set_dsp_eq,
            set_replay_gain,
            set_crossfade,
            update_track_metadata,
            lookup_online_metadata,
            get_eq_data,
            pause_audio,
            resume_audio,
            stop_audio,
            set_volume,
            set_system_volume_sync,
            seek_audio,
            get_playback_status,
            set_mini_mode,
            set_stereo_mode,
            set_mini_eq_open,
            minimize_window,
            toggle_maximize,
            close_app,
            start_drag,
            set_tray_tooltip,
            list_custom_visualizers,
            open_visualizers_folder,
            set_active_library,
            delete_library_file,
            set_dsp_effects,
            scrobble_listenbrainz,
            update_discord_presence
        ])
        .run(tauri::generate_context!())
        .expect("error while running AudioSnob");
}
