import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { open } from "@tauri-apps/plugin-dialog";
import "./style.css";

const $ = (id) => document.getElementById(id);

const THEMES = [
  { id: "midnight-coral", name: "Midnight Terracotta", swatches: ["#0B132B", "#0D2538", "#B54B2E"] },
  { id: "oled-onyx", name: "Obsidian Crimson", swatches: ["#0B0C0E", "#0F0F0F", "#990012"] },
  { id: "studio-split", name: "Ebony & Ivory Split", swatches: ["#1E1D1B", "#FAF7F2", "#9A4620"] },
  { id: "silver-studio", name: "Silver Studio", swatches: ["#dadde0", "#f0f1f2", "#777f87"] },
  { id: "warm-alabaster", name: "Champagne Ivory", swatches: ["#F5EEDB", "#FAF7F2", "#3C2415"] },
  { id: "neumorphic-violet", name: "Pearl & Plum", swatches: ["#D5D8DC", "#FAF7F2", "#5D3954"] },
  { id: "nordic-slate", name: "Nordic Slate", swatches: ["#1b222c", "#273240", "#4cc9f0"] },
  { id: "emerald-studio", name: "Enchanted Forest", swatches: ["#1A3C34", "#014D4E", "#EAA221"] },
  { id: "tokyo-neon", name: "Vintage Plum", swatches: ["#231712", "#5D3954", "#EAA221"] },
  { id: "solarized-sand", name: "Ivory & Cognac", swatches: ["#F5EEDB", "#FAF7F2", "#9A4620"] },
  { id: "oceanic-deep", name: "Oceanic Sapphire", swatches: ["#0B132B", "#0D2538", "#006994"] },
  { id: "matcha-cream", name: "Olive & Ivory", swatches: ["#FAF7F2", "#F5EEDB", "#5C613B"] },
  { id: "monochrome", name: "Monochrome", swatches: ["#050505", "#121212", "#828282"] },
  { id: "monochrome-noir", name: "Monochrome Noir", swatches: ["#0a0a0a", "#171717", "#e5e5e5"] },
  { id: "monochrome-paper", name: "Monochrome Paper", swatches: ["#e4e4e4", "#f7f7f7", "#181818"] },
  { id: "champagne-gold", name: "Champagne & Marigold", swatches: ["#F5EEDB", "#FAF7F2", "#EAA221"] },
  { id: "alpine-emerald", name: "Deep Teal Forest", swatches: ["#0B0C0E", "#1A3C34", "#014D4E"] },
  { id: "technics-charcoal", name: "Smoked Ebony", swatches: ["#1E1D1B", "#212529", "#EAA221"] },
  { id: "walnut-studio", name: "Espresso & Oceanic", swatches: ["#231712", "#3C2415", "#006994"] },
  { id: "disco-tangerine", name: "Chocolate Terracotta", swatches: ["#2B1810", "#4A2C2A", "#B54B2E"] },
  { id: "y2k-cyan", name: "Graphite & Oceanic", swatches: ["#212529", "#4B4E53", "#006994"] },
  { id: "villain-crimson", name: "Mocha & Crimson", swatches: ["#2B1810", "#4A2C2A", "#990012"] },
  { id: "dusty-blush", name: "Charcoal & Dusty Blush", swatches: ["#212529", "#4B4E53", "#D8A4A4"] },
  { id: "matrix", name: "The Matrix", swatches: ["#030A04", "#071409", "#00FF41"] },
  { id: "lab-silver", name: "Lab Coat Silver", swatches: ["#d4dde6", "#eef3f8", "#0ea5e9"] },
];

const ACCENT_PRESETS = [
  { name: "Matrix Green", hex: "#00FF41" },
  { name: "Oceanic Blue", hex: "#006994" },
  { name: "Deep Teal", hex: "#014D4E" },
  { name: "Marigold", hex: "#EAA221" },
  { name: "Cognac", hex: "#9A4620" },
  { name: "Terracotta", hex: "#B54B2E" },
  { name: "Imperial Crimson", hex: "#990012" },
  { name: "Dusty Blush", hex: "#D8A4A4" },
  { name: "Olive Luxe", hex: "#5C613B" },
  { name: "Vintage Plum", hex: "#5D3954" },
  { name: "Coral", hex: "#ff5a4e" },
  { name: "Cyan", hex: "#4cc9f0" },
  { name: "Pink", hex: "#ff2e97" },
  { name: "Steel Grey", hex: "#828282" },
  { name: "Sunset Coral", hex: "#ff5a4e", hex2: "#ff9966", gradient: "linear-gradient(135deg, #ff5a4e, #ff9966)" },
  { name: "Cyber Berry", hex: "#ff2e97", hex2: "#7b4dff", gradient: "linear-gradient(135deg, #ff2e97, #7b4dff)" },
  { name: "Electric Ocean", hex: "#00d2ff", hex2: "#3b82f6", gradient: "linear-gradient(135deg, #00d2ff, #3b82f6)" },
  { name: "Aurora Mint", hex: "#2ecc71", hex2: "#00c9a7", gradient: "linear-gradient(135deg, #2ecc71, #00c9a7)" },
  { name: "Solar Flare", hex: "#f59e0b", hex2: "#ef4444", gradient: "linear-gradient(135deg, #f59e0b, #ef4444)" },
  { name: "Ultraviolet", hex: "#8b5cf6", hex2: "#ec4899", gradient: "linear-gradient(135deg, #8b5cf6, #ec4899)" },
  { name: "Arctic Frost", hex: "#38bdf8", hex2: "#818cf8", gradient: "linear-gradient(135deg, #38bdf8, #818cf8)" },
  { name: "Graphite Steel", hex: "#4a4a4a", hex2: "#8a8a8a", gradient: "linear-gradient(135deg, #4a4a4a, #8a8a8a)" },
  { name: "Neon Prism", hex: "#ff3b5c", hex2: "#00d2ff", gradient: "linear-gradient(90deg, #ff3b5c, #f59e0b, #00d2ff)" },
  { name: "Synthwave Dusk", hex: "#ff2e97", hex2: "#ff9966", gradient: "linear-gradient(45deg, #7b4dff, #ff2e97, #ff9966)" },
  { name: "Emerald Pulse", hex: "#10b981", hex2: "#3b82f6", gradient: "linear-gradient(160deg, #10b981, #06b6d4, #3b82f6)" },
  { name: "Golden Hour", hex: "#fbbf24", hex2: "#f43f5e", gradient: "linear-gradient(45deg, #fbbf24, #fb923c, #f43f5e)" },
  { name: "Deep Nebula", hex: "#6366f1", hex2: "#d946ef", gradient: "radial-gradient(circle at 30% 30%, #d946ef, #6366f1 65%, #1e1b4b)" },
  { name: "Tropical Wave", hex: "#14b8a6", hex2: "#a3e635", gradient: "linear-gradient(120deg, #14b8a6, #22c55e, #a3e635)" },
  { name: "Velvet Rose", hex: "#f43f5e", hex2: "#a855f7", gradient: "radial-gradient(circle at 70% 25%, #fb7185, #e11d48 50%, #7e22ce)" },
  { name: "Chrome Horizon", hex: "#94a3b8", hex2: "#38bdf8", gradient: "linear-gradient(180deg, #e2e8f0, #64748b, #38bdf8)" },
];

let currentTheme = (() => {
  try {
    return localStorage.getItem("app-theme") || "midnight-coral";
  } catch {
    return "midnight-coral";
  }
})();

let customAccent = (() => {
  try {
    return localStorage.getItem("custom-accent") || null;
  } catch {
    return null;
  }
})();

const PALETTES = [
  ["#ff5a4e", "#7b4dff"],
  ["#00c2ff", "#3a47d5"],
  ["#ff8a00", "#e52e71"],
  ["#11998e", "#38ef7d"],
  ["#fc466b", "#3f5efb"],
  ["#f7971e", "#ffd200"],
  ["#8e2de2", "#4a00e0"],
  ["#00b4db", "#0083b0"],
];

let tracks = []; // Array of TrackMetadata
let ratings = {}; // { [path]: 1..5 }
let playCounts = {}; // { [path]: number }
let playlists = []; // [{ id, name, paths: [] }]
let recentPaths = [];

let currentIndex = -1;
let isPlaying = false;
let isStopped = false;
let currentView = "All songs"; // "All songs" | "Recents" | "Artists" | "Albums" | "playlist:<id>" | "Settings"
let lastLibraryView = "All songs";
let activeGroupFilter = null; // { type: "artist" | "album", value: string } | null

let shuffleOn = (() => {
  try {
    return localStorage.getItem("shuffle-on") === "true";
  } catch {
    return false;
  }
})();
let repeatMode = "off"; // "off" | "all" | "one"
let upNextQueue = []; // Explicit "Play next" / "Add to queue" track indices
let preQueuedIndex = -1;
let preQueuedFromUpNext = false;
let lastQueueLen = 0;
let isSeeking = false;
let lastVolume = 85;
let pollTimer = null;
let isMiniMode = false;
let miniEqOpen = false;
let desktopEqOpen = false;
let miniEqRaf = null;
let bottomBarHeight = (() => {
  try {
    return Number(localStorage.getItem("bottom-bar-height")) || 152;
  } catch {
    return 152;
  }
})();
let eqStyle = (() => {
  try {
    const s = localStorage.getItem("eq-style") || "analyzer";
    if (s === "dots" || s === "particles") return "analyzer";
    if (s === "radial" || s === "verticaleq" || s === "spikes") return "analyzer";
    if (s === "capsule") return "sharpbars";
    if (s === "blocks") return "analyzer";
    if (s === "ribbon") return "waterfall";
    return s;
  } catch {
    return "analyzer";
  }
})();
let eqSensitivity = (() => {
  try {
    const n = Number(localStorage.getItem("eq-sensitivity"));
    return n >= 1 && n <= 10 ? Math.round(n) : 5;
  } catch {
    return 5;
  }
})();
let creatingPlaylist = false;
let draggedPaths = [];
let artSize = (() => {
  try {
    return localStorage.getItem("art-size") || "md";
  } catch {
    return "md";
  }
})();
let sidebarWidth = (() => {
  try {
    return Number(localStorage.getItem("sidebar-width")) || 205;
  } catch {
    return 205;
  }
})();
let sidebarCollapsed = (() => {
  try {
    return localStorage.getItem("sidebar-collapsed") === "true";
  } catch {
    return false;
  }
})();

function fallbackName(path) {
  const file = path.split(/[\\/]/).pop() || path;
  return file.replace(/\.[^.]+$/, "");
}

function trackTitle(t) {
  return t.title || fallbackName(t.path);
}

function trackArtist(t) {
  return t.artist || parentFolder(t.path);
}

function formatExt(path) {
  return (path.split(".").pop() || "AUDIO").toUpperCase();
}

function parentFolder(path) {
  const parts = path.split(/[\\/]/);
  return parts.length > 1 ? parts[parts.length - 2] : "Local file";
}

function trackGradient(path) {
  let hash = 0;
  for (let i = 0; i < path.length; i++) {
    hash = (hash * 31 + path.charCodeAt(i)) | 0;
  }
  const [c1, c2] = PALETTES[Math.abs(hash) % PALETTES.length];
  return `linear-gradient(135deg, ${c1}, ${c2})`;
}

function formatTime(secs) {
  if (secs == null || !Number.isFinite(secs) || secs < 0) return "--:--";
  const total = Math.floor(secs);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function syncSliderVars(slider) {
  slider.style.setProperty("--attr-min", slider.min || "0");
  slider.style.setProperty("--attr-max", slider.max || "100");
  slider.style.setProperty("--control-value", slider.value);
}

function trackCoverSrc(track) {
  if (!track) return null;
  if (track.coverPath) return convertFileSrc(track.coverPath);
  return track.coverDataUrl || null;
}

function setArtElement(el, track, glyph = "♫") {
  el.innerHTML = "";
  const src = trackCoverSrc(track);
  if (src) {
    const img = document.createElement("img");
    img.className = "cover-img";
    img.loading = "lazy";
    img.src = src;
    img.alt = trackTitle(track);
    el.style.background = "transparent";
    el.appendChild(img);
  } else {
    el.style.background = track ? trackGradient(track.path) : "linear-gradient(135deg, #ff5a4e, #7b4dff)";
    const span = document.createElement("span");
    span.textContent = glyph;
    el.appendChild(span);
  }
}

async function persistLibrary() {
  try {
    const payload = JSON.stringify({
      tracks,
      ratings,
      playCounts,
      playlists,
      recentPaths: recentPaths.slice(0, 100),
    });
    await invoke("save_library", { json: payload });
  } catch (err) {
    console.warn("Could not save library:", err);
  }
}

async function restoreLibrary() {
  try {
    const raw = await invoke("load_library");
    const data = JSON.parse(raw || "{}");
    if (Array.isArray(data.tracks)) tracks = data.tracks;
    if (data.ratings && typeof data.ratings === "object") ratings = data.ratings;
    if (data.playCounts && typeof data.playCounts === "object") playCounts = data.playCounts;
    if (Array.isArray(data.playlists)) playlists = data.playlists;
    if (Array.isArray(data.recentPaths)) recentPaths = data.recentPaths;
  } catch (err) {
    console.warn("Could not load library:", err);
  }
}

const LOSSLESS_FORMATS = new Set(["FLAC", "WAV", "ALAC", "AIFF", "AIF"]);

const SMART_PLAYLIST_LABELS = {
  "smart:most-played": "Most Played",
  "smart:top-rated": "Top Rated",
  "smart:never-played": "Never Played",
  "smart:lossless": "Lossless / Hi-Res",
};

function getSmartPlaylistFilter(viewId) {
  if (viewId === "smart:most-played") {
    return (list) =>
      list
        .filter(({ track }) => (playCounts[track.path] || 0) > 0)
        .sort((a, b) => (playCounts[b.track.path] || 0) - (playCounts[a.track.path] || 0));
  }
  if (viewId === "smart:top-rated") {
    return (list) =>
      list
        .filter(({ track }) => (ratings[track.path] || 0) >= 4)
        .sort((a, b) => (ratings[b.track.path] || 0) - (ratings[a.track.path] || 0));
  }
  if (viewId === "smart:never-played") {
    const recentSet = new Set(recentPaths);
    return (list) =>
      list.filter(({ track }) => !(playCounts[track.path] > 0) && !recentSet.has(track.path));
  }
  if (viewId === "smart:lossless") {
    return (list) =>
      list.filter(({ track }) => LOSSLESS_FORMATS.has((track.format || "").toUpperCase()));
  }
  return null;
}

function getFilteredTracks() {
  const query = $("search").value.trim().toLowerCase();
  let list = tracks.map((track, index) => ({ track, index }));

  if (currentView === "Recents") {
    const order = new Map(recentPaths.map((p, i) => [p, i]));
    list = list
      .filter(({ track }) => order.has(track.path))
      .sort((a, b) => order.get(a.track.path) - order.get(b.track.path));
  } else if (currentView.startsWith("smart:")) {
    const smartFn = getSmartPlaylistFilter(currentView);
    if (smartFn) list = smartFn(list);
  } else if (currentView.startsWith("playlist:")) {
    const id = currentView.slice("playlist:".length);
    const pl = playlists.find((p) => p.id === id);
    const set = new Set(pl ? pl.paths : []);
    list = list.filter(({ track }) => set.has(track.path));
  }

  if (activeGroupFilter) {
    if (activeGroupFilter.type === "artist") {
      list = list.filter(({ track }) => trackArtist(track) === activeGroupFilter.value);
    } else if (activeGroupFilter.type === "album") {
      list = list.filter(({ track }) => {
        const albumMatch = (track.album || "Unknown Album") === activeGroupFilter.value;
        const artistMatch = !activeGroupFilter.artist || trackArtist(track) === activeGroupFilter.artist;
        return albumMatch && artistMatch;
      });
    }
  }

  if (query) {
    list = list.filter(({ track }) => {
      const hay = `${trackTitle(track)} ${track.artist || ""} ${track.album || ""}`.toLowerCase();
      return hay.includes(query);
    });
  }

  return list;
}

function renderChips() {
  const chips = $("active-chips");
  chips.innerHTML = "";

  const viewChip = document.createElement("span");
  viewChip.className = "chip";
  if (currentView.startsWith("smart:")) {
    viewChip.textContent = SMART_PLAYLIST_LABELS[currentView] || "Smart Playlist";
  } else if (currentView.startsWith("playlist:")) {
    const pl = playlists.find((p) => p.id === currentView.slice("playlist:".length));
    viewChip.textContent = pl ? pl.name : "Playlist";
  } else {
    viewChip.textContent = currentView;
  }
  chips.appendChild(viewChip);

  if (activeGroupFilter) {
    if (activeGroupFilter.artist) {
      const artistChip = document.createElement("span");
      artistChip.className = "chip";
      artistChip.innerHTML = `<span>${activeGroupFilter.artist}</span>`;
      const backBtn = document.createElement("button");
      backBtn.className = "chip-clear";
      backBtn.textContent = "×";
      backBtn.addEventListener("click", () => {
        activeGroupFilter = null;
        renderAll();
      });
      artistChip.appendChild(backBtn);
      chips.appendChild(artistChip);
    }
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.innerHTML = `<span>${activeGroupFilter.value}</span>`;
    const btn = document.createElement("button");
    btn.className = "chip-clear";
    btn.textContent = "×";
    btn.addEventListener("click", () => {
      activeGroupFilter = activeGroupFilter.artist
        ? { type: "artist", value: activeGroupFilter.artist }
        : null;
      renderAll();
    });
    chip.appendChild(btn);
    chips.appendChild(chip);
  }
}

function renderPlaylistsNav() {
  const nav = $("playlist-nav");
  nav.innerHTML = "";

  if (creatingPlaylist) {
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Playlist name…";
    input.className = "nav-item";
    input.style.background = "var(--bg-input)";
    input.style.border = "1px solid var(--accent)";
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim()) {
        const id = `pl-${Date.now()}`;
        playlists.push({ id, name: input.value.trim(), paths: [] });
        creatingPlaylist = false;
        persistLibrary();
        renderAll();
      } else if (e.key === "Escape") {
        creatingPlaylist = false;
        renderPlaylistsNav();
      }
    });
    nav.appendChild(input);
    setTimeout(() => input.focus(), 0);
  }

  playlists.forEach((pl) => {
    const row = document.createElement("div");
    row.className = "playlist-item-row";

    row.addEventListener("dragover", (e) => {
      if (!draggedPaths.length) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      row.classList.add("drag-over");
    });
    row.addEventListener("dragleave", () => {
      row.classList.remove("drag-over");
    });
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      row.classList.remove("drag-over");
      if (draggedPaths.length) {
        addPathsToPlaylist(pl.id, draggedPaths);
        draggedPaths = [];
      }
    });

    const btn = document.createElement("button");
    btn.className = `nav-item ${currentView === `playlist:${pl.id}` ? "active" : ""}`;
    btn.textContent = `♫ ${pl.name}`;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-item[data-view]").forEach((el) => el.classList.remove("active"));
      currentView = `playlist:${pl.id}`;
      activeGroupFilter = null;
      renderAll();
    });

    const del = document.createElement("button");
    del.className = "playlist-del-btn";
    del.textContent = "×";
    del.title = "Delete playlist";
    del.addEventListener("click", () => {
      playlists = playlists.filter((p) => p.id !== pl.id);
      if (currentView === `playlist:${pl.id}`) currentView = "All songs";
      persistLibrary();
      renderAll();
    });

    row.append(btn, del);
    nav.appendChild(row);
  });

  // Update detail drawer "Add to playlist" dropdown
  const select = $("add-to-playlist");
  select.innerHTML = '<option value="">＋ Playlist</option>';
  playlists.forEach((pl) => {
    const opt = document.createElement("option");
    opt.value = pl.id;
    opt.textContent = pl.name;
    select.appendChild(opt);
  });
}

function renderGrid() {
  const grid = $("card-grid");
  grid.innerHTML = "";
  const items = getFilteredTracks();

  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "empty-grid";
    empty.innerHTML = `
      <strong>${tracks.length ? "No matching tracks" : "Your library is waiting"}</strong>
      <span>${tracks.length
        ? "Try clearing your search or filters."
        : "Add a music folder or audio files to build your offline library."
      }</span>
    `;
    if (!tracks.length) {
      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.gap = "10px";
      const folderBtn = document.createElement("button");
      folderBtn.className = "secondary-btn";
      folderBtn.textContent = "📁 Add folder";
      folderBtn.addEventListener("click", addFolder);
      const filesBtn = document.createElement("button");
      filesBtn.className = "primary-btn";
      filesBtn.textContent = "＋ Add files";
      filesBtn.addEventListener("click", addMusic);
      row.append(folderBtn, filesBtn);
      empty.appendChild(row);
    }
    grid.appendChild(empty);
    return;
  }

  // Full-pane Spotify-style Album list view when an album is clicked
  if ((currentView === "Albums" || currentView === "Artists") && activeGroupFilter?.type === "album") {
    const albumName = activeGroupFilter.value;
    const parentArtist = activeGroupFilter.artist || null;
    const albumItems = items;
    const sample = albumItems[0].track;

    const totalSecs = albumItems.reduce((sum, { track }) => sum + (track.durationSecs || 0), 0);
    const totalMin = Math.floor(totalSecs / 60);
    const totalRemSec = Math.floor(totalSecs % 60);
    const totalDurText =
      totalSecs > 0 ? `, ${totalMin} min ${totalRemSec} sec` : "";

    const wrap = document.createElement("div");
    wrap.className = "album-full-view";

    const banner = document.createElement("div");
    banner.className = "album-hero-banner";

    const backBtn = document.createElement("button");
    backBtn.className = "album-back-btn";
    backBtn.textContent = parentArtist ? `← Back to ${parentArtist}` : "← Back to Albums";
    backBtn.addEventListener("click", () => {
      activeGroupFilter = parentArtist ? { type: "artist", value: parentArtist } : null;
      renderAll();
    });

    const hero = document.createElement("div");
    hero.className = "album-hero";

    const art = document.createElement("div");
    art.className = "album-hero-art";
    setArtElement(art, sample, "▦");

    const meta = document.createElement("div");
    meta.className = "album-hero-meta";

    const eyebrow = document.createElement("div");
    eyebrow.className = "album-hero-eyebrow";
    eyebrow.textContent = "Album";

    const title = document.createElement("h2");
    title.textContent = albumName;

    const sub = document.createElement("p");
    sub.className = "album-hero-sub";
    const metaParts = [
      trackArtist(sample),
      sample.year,
      `${albumItems.length} song${albumItems.length === 1 ? "" : "s"}${totalDurText}`,
    ].filter(Boolean);
    sub.textContent = metaParts.join(" · ");

    meta.append(eyebrow, title, sub);
    hero.append(art, meta);
    banner.append(backBtn, hero);

    const actionBar = document.createElement("div");
    actionBar.className = "album-action-bar";

    const bigPlay = document.createElement("button");
    bigPlay.className = "album-big-play";
    bigPlay.title = "Play album";
    bigPlay.textContent = "▶";
    bigPlay.addEventListener("click", () => playTrack(albumItems[0].index));

    const shuffleBtn = document.createElement("button");
    shuffleBtn.className = "album-action-icon";
    shuffleBtn.title = `Shuffle: ${shuffleOn ? "On" : "Off"}`;
    shuffleBtn.setAttribute("aria-pressed", String(shuffleOn));
    shuffleBtn.textContent = "⤨";
    shuffleBtn.addEventListener("click", () => {
      toggleShuffle();
      shuffleBtn.setAttribute("aria-pressed", String(shuffleOn));
    });

    actionBar.append(bigPlay, shuffleBtn);

    const tableHeader = document.createElement("div");
    tableHeader.className = "album-table-header";
    tableHeader.innerHTML = "<span>#</span><span>Title</span><span>Album</span><span>🕒</span>";

    const songsList = document.createElement("div");
    songsList.className = "album-full-songs";
    albumItems.forEach(({ track, index }, i) => {
      const row = document.createElement("button");
      row.className = `album-song-row ${index === currentIndex ? "active" : ""}`;

      const num = document.createElement("span");
      num.className = "album-track-num";
      num.textContent = String(i + 1);

      const main = document.createElement("div");
      main.className = "album-song-main";

      const thumb = document.createElement("div");
      thumb.className = "album-song-thumb";
      setArtElement(thumb, track, "♫");

      const text = document.createElement("div");
      text.className = "album-song-text";

      const songTitle = document.createElement("span");
      songTitle.className = "album-song-title";
      songTitle.textContent = trackTitle(track);

      const songArtist = document.createElement("span");
      songArtist.className = "album-song-artist";
      songArtist.textContent = trackArtist(track);

      text.append(songTitle, songArtist);
      main.append(thumb, text);

      const albumCol = document.createElement("span");
      albumCol.className = "album-song-col";
      albumCol.textContent = track.album || albumName;

      const dur = document.createElement("span");
      dur.className = "album-track-dur";
      dur.textContent = track.durationSecs ? formatTime(track.durationSecs) : track.format;

      row.dataset.trackIndex = String(index);
      row.append(num, main, albumCol, dur);
      row.draggable = true;
      row.addEventListener("dragstart", (e) => {
        draggedPaths = [track.path];
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("text/plain", track.path);
      });
      row.addEventListener("dragend", () => {
        draggedPaths = [];
        document.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
      });
      row.addEventListener("click", () => playTrack(index));
      row.addEventListener("contextmenu", (e) => showTrackContextMenu(e, index));
      songsList.appendChild(row);
    });

    wrap.append(banner, actionBar, tableHeader, songsList);
    grid.appendChild(wrap);
    return;
  }

  // Artist -> Albums drill-down
  if (currentView === "Artists" && activeGroupFilter?.type === "artist") {
    const artistName = activeGroupFilter.value;
    const headerBar = document.createElement("div");
    headerBar.className = "artist-albums-header";

    const backBtn = document.createElement("button");
    backBtn.className = "album-back-btn";
    backBtn.textContent = "← Back to Artists";
    backBtn.addEventListener("click", () => {
      activeGroupFilter = null;
      renderAll();
    });

    const heading = document.createElement("h2");
    heading.className = "artist-albums-title";
    heading.textContent = `${artistName} · Albums`;

    headerBar.append(backBtn, heading);
    grid.appendChild(headerBar);

    const albumGroups = new Map();
    items.forEach(({ track, index }) => {
      const albumKey = track.album || "Unknown Album";
      if (!albumGroups.has(albumKey)) {
        albumGroups.set(albumKey, { key: albumKey, sample: track, firstIndex: index, count: 0 });
      }
      const g = albumGroups.get(albumKey);
      if (!trackCoverSrc(g.sample) && trackCoverSrc(track)) g.sample = track;
      g.count += 1;
    });

    for (const group of albumGroups.values()) {
      const card = document.createElement("button");
      card.className = "track-card";

      const art = document.createElement("div");
      art.className = "card-art";
      setArtElement(art, group.sample, "▦");

      const title = document.createElement("div");
      title.className = "card-title";
      title.textContent = group.key;

      const sub = document.createElement("div");
      sub.className = "card-sub";
      sub.textContent = `${group.count} track${group.count === 1 ? "" : "s"}${group.sample.year ? ` · ${group.sample.year}` : ""}`;

      card.append(art, title, sub);
      card.addEventListener("click", () => {
        activeGroupFilter = { type: "album", value: group.key, artist: artistName };
        renderAll();
      });
      card.addEventListener("contextmenu", (e) => showAlbumContextMenu(e, group.key));
      grid.appendChild(card);
    }
    return;
  }

  // Grouped Artists or Albums view
  if ((currentView === "Albums" || currentView === "Artists") && !activeGroupFilter) {
    const groups = new Map();
    const isArtist = currentView === "Artists";
    items.forEach(({ track, index }) => {
      const key = isArtist ? trackArtist(track) : track.album || "Unknown Album";
      if (!groups.has(key)) {
        groups.set(key, { key, sample: track, firstIndex: index, count: 0 });
      }
      const g = groups.get(key);
      if (!trackCoverSrc(g.sample) && trackCoverSrc(track)) {
        g.sample = track;
      }
      g.count += 1;
    });

    for (const group of groups.values()) {
      const card = document.createElement("button");
      card.className = "track-card";

      const art = document.createElement("div");
      art.className = "card-art";
      setArtElement(art, group.sample, isArtist ? "♙" : "▦");

      const title = document.createElement("div");
      title.className = "card-title";
      title.textContent = group.key;

      const sub = document.createElement("div");
      sub.className = "card-sub";
      sub.textContent = isArtist
        ? `${group.count} track${group.count === 1 ? "" : "s"}`
        : `${trackArtist(group.sample)} · ${group.count} track${group.count === 1 ? "" : "s"}`;

      card.append(art, title, sub);
      card.draggable = true;
      card.addEventListener("dragstart", (e) => {
        draggedPaths = tracks
          .filter((t) =>
            isArtist
              ? trackArtist(t) === group.key
              : (t.album || "Unknown Album") === group.key
          )
          .map((t) => t.path);
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("text/plain", group.key);
      });
      card.addEventListener("dragend", () => {
        draggedPaths = [];
        document.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
      });
      card.addEventListener("click", () => {
        activeGroupFilter = { type: isArtist ? "artist" : "album", value: group.key };
        renderAll();
      });
      if (isArtist) {
        card.addEventListener("contextmenu", (e) => showArtistContextMenu(e, group.key));
      } else {
        card.addEventListener("contextmenu", (e) => showAlbumContextMenu(e, group.key));
      }
      grid.appendChild(card);
    }
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach(({ track, index }) => {
    const card = document.createElement("button");
    card.className = `track-card ${index === currentIndex ? "active" : ""}`;
    card.dataset.trackIndex = String(index);

    const art = document.createElement("div");
    art.className = "card-art";
    setArtElement(art, track, "♫");

    const badge = document.createElement("span");
    badge.className = "card-badge";
    badge.textContent = index === currentIndex && isPlaying ? "Ⅱ" : "▶";
    art.appendChild(badge);

    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = trackTitle(track);

    const sub = document.createElement("div");
    sub.className = "card-sub";
    sub.textContent = `${trackArtist(track)}${track.album ? ` · ${track.album}` : ""}`;

    card.append(art, title, sub);
    card.draggable = true;
    card.addEventListener("dragstart", (e) => {
      draggedPaths = [track.path];
      e.dataTransfer.effectAllowed = "copy";
      e.dataTransfer.setData("text/plain", track.path);
    });
    card.addEventListener("dragend", () => {
      draggedPaths = [];
      document.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
    });
    card.addEventListener("click", () => playTrack(index));
    card.addEventListener("contextmenu", (e) => showTrackContextMenu(e, index));
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}

function updateActiveTrackHighlight() {
  document.querySelectorAll("[data-track-index]").forEach((el) => {
    const idx = Number(el.dataset.trackIndex);
    const active = idx === currentIndex;
    el.classList.toggle("active", active);
    const badge = el.querySelector(".card-badge");
    if (badge) badge.textContent = active && isPlaying ? "Ⅱ" : "▶";
  });
}

function formatAudioSpec(track) {
  if (!track) return "";
  const fmt = (track.format || "").toUpperCase();
  const isLossless = ["FLAC", "WAV", "ALAC", "AIFF", "AIF"].includes(fmt);
  const parts = [];
  if (fmt) parts.push(fmt);
  if (isLossless && track.bitDepth && track.sampleRateHz) {
    const khz = Number((track.sampleRateHz / 1000).toFixed(1));
    parts.push(`${track.bitDepth}-bit / ${khz} kHz`);
  } else if (track.bitrateKbps) {
    parts.push(`${track.bitrateKbps} kbps`);
  } else if (track.sampleRateHz) {
    const khz = Number((track.sampleRateHz / 1000).toFixed(1));
    parts.push(`${khz} kHz`);
  }
  return parts.join(" · ");
}

function updateNowPlayingUI() {
  document.body.classList.toggle("is-playing", isPlaying);

  if (currentIndex < 0 || currentIndex >= tracks.length) {
    const emptySub = tracks.length
      ? `${tracks.length} track(s) ready`
      : "Add tracks to start listening";
    $("play-pause").textContent = "▶";

    $("detail-title").textContent = "Your library is waiting";
    $("detail-meta").textContent = "Click “📁 Folder” or “＋ Add files” to load your music.";
    const specBadge = $("detail-spec-badge");
    if (specBadge) {
      specBadge.textContent = "";
      specBadge.hidden = true;
    }
    setArtElement($("detail-art"), null, "♫");
    document.querySelectorAll(".star-btn").forEach((s) => s.classList.remove("filled"));

    setArtElement($("mini-art"), null, "♫");
    $("mini-artist-album").textContent = "AudioSnob";
    $("mini-title").textContent = emptySub;
    $("mini-play").textContent = "▶";
    if ($("stereo-cassette-artist")) $("stereo-cassette-artist").textContent = "AUDIOSNOB";
    if ($("stereo-vfd-kbps")) $("stereo-vfd-kbps").textContent = "KBPS: ---";
    if ($("stereo-vfd-khz")) $("stereo-vfd-khz").textContent = "KHZ: --.-";
    const badge = document.querySelector(".stereo-vfd-badge");
    if (badge) badge.textContent = dspStereoWidth === 0 ? "MONO" : "STEREO";
    if ($("stereo-play")) $("stereo-play").textContent = "▶";
    if ($("amp-pilot-led")) $("amp-pilot-led").classList.remove("lit");
    if ($("amp-sw-power")) $("amp-sw-power").classList.remove("on");
    invoke("set_tray_tooltip", { text: "AudioSnob" }).catch(() => { });
    syncDiscordPresence(null, false);
    return;
  }

  const track = tracks[currentIndex];
  const title = trackTitle(track);
  const artist = trackArtist(track);
  const playGlyph = isPlaying ? "Ⅱ" : "▶";
  const stars = ratings[track.path] || 0;

  $("play-pause").textContent = playGlyph;

  setArtElement($("detail-art"), track, "♫");
  $("detail-title").textContent = title;
  const metaParts = [artist, track.album, track.genre, track.year].filter(Boolean);
  $("detail-meta").textContent = metaParts.join(" · ") || track.format;
  const specBadge = $("detail-spec-badge");
  if (specBadge) {
    const specText = formatAudioSpec(track);
    specBadge.textContent = specText;
    specBadge.hidden = !specText;
  }
  document.querySelectorAll(".star-btn").forEach((btn) => {
    btn.classList.toggle("filled", Number(btn.dataset.star) <= stars);
  });

  setArtElement($("mini-art"), track, "♫");
  $("mini-artist-album").textContent = track.album ? `${artist} — ${track.album}` : artist;
  $("mini-title").textContent = title;
  $("mini-play").textContent = playGlyph;
  if ($("stereo-cassette-artist")) $("stereo-cassette-artist").textContent = artist.toUpperCase();
  if ($("stereo-vfd-kbps")) {
    let kbps = track.bitrateKbps;
    if (!kbps && track.sampleRateHz && track.bitDepth) {
      kbps = Math.round((track.sampleRateHz * track.bitDepth * 2) / 1000);
    }
    $("stereo-vfd-kbps").textContent = `KBPS: ${kbps || "---"}`;
  }
  if ($("stereo-vfd-khz")) {
    const khz = track.sampleRateHz ? (track.sampleRateHz / 1000).toFixed(1) : "--.-";
    $("stereo-vfd-khz").textContent = `KHZ: ${khz}`;
  }
  const badge = document.querySelector(".stereo-vfd-badge");
  if (badge) {
    const fmt = (track.format || "").toUpperCase();
    const chMode = dspStereoWidth === 0 ? "MONO" : "STEREO";
    badge.textContent = fmt ? `${fmt} • ${chMode}` : chMode;
  }
  if ($("stereo-play")) $("stereo-play").textContent = playGlyph;
  if ($("amp-pilot-led")) $("amp-pilot-led").classList.toggle("lit", isPlaying);
  if ($("amp-sw-power")) $("amp-sw-power").classList.toggle("on", isPlaying);
  invoke("set_tray_tooltip", { text: `AudioSnob — ${artist} - ${title}` }).catch(() => { });
  syncDiscordPresence(track, isPlaying);
}

function syncSeekUI(positionSecs, durationSecs) {
  const maxVal = durationSecs && durationSecs > 0 ? String(durationSecs) : null;
  const posStr = String(positionSecs || 0);
  const elapsedText = formatTime(positionSecs || 0);
  const durText = formatTime(durationSecs);

  for (const slider of [$("seek-slider"), $("mini-seek"), $("stereo-seek")]) {
    if (!slider) continue;
    if (maxVal) slider.max = maxVal;
    slider.value = posStr;
    syncSliderVars(slider);
  }
  $("elapsed").textContent = elapsedText;
  $("mini-elapsed").textContent = elapsedText;
  if (durationSecs !== undefined) {
    $("duration").textContent = durText;
    $("mini-duration").textContent = durText;
  }
  const resolvedDur = $("duration").textContent || "--:--";
  const durSecsNum = Number($("seek-slider").max) || 0;
  const remSecs = Math.max(0, durSecsNum - (positionSecs || 0));
  const totalDisplay = stereoShowRemaining && durSecsNum > 0 ? `-${formatTime(remSecs)}` : resolvedDur;
  if ($("stereo-vfd-time")) {
    $("stereo-vfd-time").textContent = `${elapsedText} / ${resolvedDur}`;
  }
  if ($("stereo-seek-elapsed")) {
    $("stereo-seek-elapsed").textContent = elapsedText;
  }
  if ($("stereo-seek-total")) {
    $("stereo-seek-total").textContent = totalDisplay;
  }
  if ($("stereo-tape-counter")) {
    const countVal = Math.max(0, Math.floor((positionSecs || 0) - stereoTapeOffset));
    $("stereo-tape-counter").textContent = String(countVal % 10000).padStart(4, "0");
  }
  const dur = Number($("seek-slider").max) || 0;
  const pct = dur > 0 ? Math.max(0, Math.min(1, (positionSecs || 0) / dur)) : 0;
  document.documentElement.style.setProperty("--arm-angle", `${(-8 + pct * 18).toFixed(2)}deg`);
}

function applyTheme(themeId) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  currentTheme = theme.id;
  document.documentElement.dataset.theme = theme.id;
  try {
    localStorage.setItem("app-theme", theme.id);
  } catch { }
  if (!customAccent && $("accent-picker")) {
    $("accent-picker").value = theme.swatches[2];
  }
  renderThemes();
}

let customAccentPacks = (() => {
  try {
    const raw = localStorage.getItem("custom-accent-packs");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
})();

function getAllAccentPresets() {
  return [...ACCENT_PRESETS, ...customAccentPacks];
}

function applyAccent(valOrNull) {
  customAccent = valOrNull;
  const rootStyle = document.documentElement.style;
  if (valOrNull) {
    const preset = getAllAccentPresets().find((p) => (p.gradient ? p.gradient === valOrNull : p.hex === valOrNull));
    if (preset && preset.gradient) {
      rootStyle.setProperty("--accent", preset.hex);
      rootStyle.setProperty("--accent-secondary", preset.hex2);
      rootStyle.setProperty("--accent-bg", preset.gradient);
      if ($("accent-picker")) $("accent-picker").value = preset.hex;
    } else {
      rootStyle.setProperty("--accent", valOrNull);
      rootStyle.removeProperty("--accent-secondary");
      rootStyle.setProperty("--accent-bg", valOrNull);
      if ($("accent-picker")) $("accent-picker").value = valOrNull;
    }
    try {
      localStorage.setItem("custom-accent", valOrNull);
    } catch { }
  } else {
    rootStyle.removeProperty("--accent");
    rootStyle.removeProperty("--accent-secondary");
    rootStyle.removeProperty("--accent-bg");
    try {
      localStorage.removeItem("custom-accent");
    } catch { }
    const theme = THEMES.find((t) => t.id === currentTheme) || THEMES[0];
    if ($("accent-picker")) $("accent-picker").value = theme.swatches[2];
  }
  renderAccentPresets();
}

function renderAccentPresets() {
  const wrap = $("accent-presets");
  const gradWrap = $("accent-gradients");
  if (wrap) wrap.innerHTML = "";
  if (gradWrap) gradWrap.innerHTML = "";
  getAllAccentPresets().forEach((preset) => {
    const target = preset.gradient ? gradWrap : wrap;
    if (!target) return;
    const val = preset.gradient || preset.hex;
    const btn = document.createElement("button");
    btn.className = `accent-swatch-btn ${customAccent === val ? "active" : ""}`;
    btn.style.background = val;
    btn.title = preset.gradient ? `${preset.name} (Gradient)` : preset.name;
    btn.setAttribute("aria-label", `Accent color ${preset.name}`);
    btn.addEventListener("click", () => applyAccent(val));
    target.appendChild(btn);
  });
}

function renderThemes() {
  const grid = $("theme-grid");
  if (!grid) return;
  grid.innerHTML = "";
  THEMES.forEach((theme) => {
    const card = document.createElement("button");
    card.className = `theme-card ${theme.id === currentTheme ? "active" : ""}`;
    card.innerHTML = `
      <div class="theme-swatches">
        <span class="theme-swatch" style="background:${theme.swatches[0]}"></span>
        <span class="theme-swatch" style="background:${theme.swatches[1]}"></span>
        <span class="theme-swatch" style="background:${theme.swatches[2]}"></span>
      </div>
      <div class="theme-card-name">${theme.name}</div>
    `;
    card.addEventListener("click", () => applyTheme(theme.id));
    grid.appendChild(card);
  });
}

function renderLibraryCounts() {
  const artistCount = new Set(tracks.map(trackArtist)).size;
  const albumCount = new Set(tracks.map((t) => t.album || "Unknown Album")).size;
  $("count-all").textContent = tracks.length ? `(${tracks.length})` : "(0)";
  $("count-artists").textContent = `(${artistCount})`;
  $("count-albums").textContent = `(${albumCount})`;
  const allIndexed = tracks.map((track, index) => ({ track, index }));
  if ($("count-most-played")) {
    $("count-most-played").textContent = `(${getSmartPlaylistFilter("smart:most-played")(allIndexed).length})`;
  }
  if ($("count-top-rated")) {
    $("count-top-rated").textContent = `(${getSmartPlaylistFilter("smart:top-rated")(allIndexed).length})`;
  }
  if ($("count-never-played")) {
    $("count-never-played").textContent = `(${getSmartPlaylistFilter("smart:never-played")(allIndexed).length})`;
  }
  if ($("count-lossless")) {
    $("count-lossless").textContent = `(${getSmartPlaylistFilter("smart:lossless")(allIndexed).length})`;
  }
}

function formatTotalDuration(totalSecs) {
  if (!totalSecs || totalSecs <= 0) return "0m";
  const minsTotal = Math.floor(totalSecs / 60);
  const days = Math.floor(minsTotal / (60 * 24));
  const hours = Math.floor((minsTotal % (60 * 24)) / 60);
  const mins = minsTotal % 60;
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function renderSettingsHome() {
  const grid = $("stats-grid");
  const plList = $("stats-playlists");
  const plSummary = $("stats-playlist-summary");
  const fmtWrap = $("stats-formats");
  if (!grid || !plList || !fmtWrap) return;

  const totalTracks = tracks.length;
  const totalSecs = tracks.reduce((sum, t) => sum + (t.durationSecs || 0), 0);
  const artistsCount = new Set(tracks.map(trackArtist)).size;
  const albumsCount = new Set(tracks.map((t) => t.album || "Unknown Album")).size;
  const ratedCount = tracks.filter((t) => (ratings[t.path] || 0) > 0).length;
  const artCount = tracks.filter((t) => Boolean(trackCoverSrc(t))).length;

  const cards = [
    { label: "Total Music Files", value: totalTracks.toLocaleString() },
    { label: "Total Play Time", value: formatTotalDuration(totalSecs) },
    { label: "Artists", value: artistsCount.toLocaleString() },
    { label: "Albums", value: albumsCount.toLocaleString() },
    { label: "Playlists", value: playlists.length.toLocaleString() },
    { label: "Rated Songs", value: ratedCount.toLocaleString() },
    { label: "With Artwork", value: `${artCount} / ${totalTracks}` },
  ];

  grid.innerHTML = "";
  cards.forEach((c) => {
    const card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = `<span class="stat-value">${c.value}</span><span class="stat-label">${c.label}</span>`;
    grid.appendChild(card);
  });

  plSummary.textContent = playlists.length
    ? `You have ${playlists.length} playlist${playlists.length === 1 ? "" : "s"}.`
    : "No custom playlists yet — create one from the left sidebar.";

  plList.innerHTML = "";
  const durByPath = new Map(tracks.map((t) => [t.path, t.durationSecs || 0]));
  playlists.forEach((pl) => {
    const row = document.createElement("div");
    row.className = "stats-row";
    const plSecs = pl.paths.reduce((s, p) => s + (durByPath.get(p) || 0), 0);
    const name = document.createElement("strong");
    name.textContent = `♫ ${pl.name}`;
    const info = document.createElement("span");
    info.textContent = `${pl.paths.length} song${pl.paths.length === 1 ? "" : "s"}${plSecs > 0 ? ` · ${formatTotalDuration(plSecs)}` : ""
      }`;
    row.append(name, info);
    plList.appendChild(row);
  });

  const formatCounts = new Map();
  tracks.forEach((t) => {
    const fmt = t.format || formatExt(t.path);
    formatCounts.set(fmt, (formatCounts.get(fmt) || 0) + 1);
  });
  fmtWrap.innerHTML = "";
  if (!formatCounts.size) {
    fmtWrap.innerHTML = '<span class="backup-empty">No audio files imported yet.</span>';
  } else {
    [...formatCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .forEach(([fmt, count]) => {
        const pill = document.createElement("span");
        pill.className = "stats-format-pill";
        pill.textContent = `${fmt}: ${count.toLocaleString()}`;
        fmtWrap.appendChild(pill);
      });
  }
}

const EQ_STYLE_GROUPS = [
  "Vertical Bars",
  "Stereo & Dual-Channel",
  "Waves & Curves",
  "Custom Plugins",
];

let customVisualizers = []; // [{ id, name, desc, draw }]

async function loadCustomVisualizers() {
  try {
    const files = await invoke("list_custom_visualizers");
    const loaded = [];
    for (const file of files || []) {
      try {
        const factory = new Function(
          `${file.code}\n;if (typeof draw === "function") return draw; if (typeof module !== "undefined" && module.exports && typeof module.exports.draw === "function") return module.exports.draw; return null;`
        );
        const drawFn = factory();
        if (typeof drawFn === "function") {
          loaded.push({
            id: file.id,
            group: "Custom Plugins",
            name: file.name,
            desc: "Custom drop-in .js visualizer plugin.",
            draw: drawFn,
          });
        }
      } catch (err) {
        console.warn(`Failed to load visualizer plugin ${file.name}:`, err);
      }
    }
    customVisualizers = loaded;
    if (currentView === "Settings") renderEqStyles();
  } catch (err) {
    console.warn("Could not list custom visualizers:", err);
  }
}

const EQ_STYLES = [
  {
    id: "analyzer",
    group: "Vertical Bars",
    name: "Spectrum Analyzer",
    desc: "Classic frequency bars with floating peak-hold caps and grid lines.",
  },
  {
    id: "pixel",
    group: "Vertical Bars",
    name: "Pixel Visualizer",
    desc: "Retro segmented LED pixel blocks stacked per frequency column.",
  },
  {
    id: "segmented",
    group: "Vertical Bars",
    name: "Segmented Bars",
    desc: "Crisp sliced LED-style vertical frequency bars with glowing top caps.",
  },
  {
    id: "floatingbars",
    group: "Vertical Bars",
    name: "Floating Bars",
    desc: "Hovering frequency bars with trailing peak-hold caps.",
  },
  {
    id: "matrix",
    group: "Vertical Bars",
    name: "Matrix Rain",
    desc: "Falling phosphor-green digital rain columns reactive to the audio spectrum.",
  },
  {
    id: "sharpbars",
    group: "Vertical Bars",
    name: "Sharp Block Bars",
    desc: "Bold flat-top rectangular studio bars with bright edge highlights.",
  },
  {
    id: "mirror",
    group: "Vertical Bars",
    name: "Mirrored Bars",
    desc: "Symmetrical frequency bars pulsing outward from the center line.",
  },
  {
    id: "reflectedrainbow",
    group: "Vertical Bars",
    name: "Reflected Rainbow LED",
    desc: "Rainbow LED matrix with vertical light-beam glow and floor reflection.",
  },
  {
    id: "studioled",
    group: "Vertical Bars",
    name: "Classic Studio LED",
    desc: "Green, yellow, and red hardware LED bars with a subtle floor reflection.",
  },
  {
    id: "neonhorizon",
    group: "Vertical Bars",
    name: "Neon Horizon Lines",
    desc: "High-density vertical lines on a glowing horizon with glossy reflection.",
  },
  {
    id: "neonglowmirror",
    group: "Vertical Bars",
    name: "Neon Glow Mirror",
    desc: "Sharp mirrored rainbow bars pulsing with a soft neon aura glow.",
  },
  {
    id: "stereo",
    group: "Stereo & Dual-Channel",
    name: "Stereo Dual Channel",
    desc: "True 2-channel Left & Right frequency bars side by side.",
  },
  {
    id: "dualbars",
    group: "Stereo & Dual-Channel",
    name: "Stereo Paired Bars",
    desc: "Interleaved Left and Right vertical bars paired across every band.",
  },
  {
    id: "stereohoriz",
    group: "Stereo & Dual-Channel",
    name: "Stereo Horizontal",
    desc: "Horizontal Left & Right frequency bars expanding outward from the center.",
  },
  {
    id: "stereohorizin",
    group: "Stereo & Dual-Channel",
    name: "Stereo Horizontal Inward",
    desc: "Horizontal Left & Right frequency bars flowing inward from the edges.",
  },
  {
    id: "vu",
    group: "Stereo & Dual-Channel",
    name: "Stereo VU Meters",
    desc: "Classic horizontal Left and Right segmented LED level meters.",
  },
  {
    id: "vu-ii",
    group: "Stereo & Dual-Channel",
    name: "Stereo VU Meter II",
    desc: "Fluoroscan VFD power meter with W(8Ω) wattage scale, L/R bars, and peak hold.",
  },
  {
    id: "spectrum",
    group: "Waves & Curves",
    name: "Spectrum",
    desc: "Smooth flowing waveform spectrum curve with a soft gradient fill.",
  },
  {
    id: "oscilloscope",
    group: "Waves & Curves",
    name: "Oscilloscope",
    desc: "Live PCM audio waveform trace reacting directly to the signal.",
  },
  {
    id: "wavefill",
    group: "Waves & Curves",
    name: "Filled Wave",
    desc: "Symmetrical gradient-filled live waveform around the center axis.",
  },
  {
    id: "waterfall",
    group: "Waves & Curves",
    name: "Dual Horizon",
    desc: "Layered Left and Right stereo waves mirrored across the horizon.",
  },
];

function renderEqStyles() {
  const grid = $("eq-style-grid");
  if (!grid) return;
  grid.innerHTML = "";
  const allStyles = [...EQ_STYLES, ...customVisualizers];
  EQ_STYLE_GROUPS.forEach((groupName) => {
    const groupStyles = allStyles.filter((s) => s.group === groupName);
    if (!groupStyles.length) return;

    const section = document.createElement("div");
    section.className = "eq-style-group";

    const heading = document.createElement("div");
    heading.className = "eq-style-group-title";
    heading.textContent = groupName;
    section.appendChild(heading);

    const cardsWrap = document.createElement("div");
    cardsWrap.className = "eq-style-group-cards";

    groupStyles.forEach((style) => {
      const card = document.createElement("button");
      card.className = `eq-style-card ${style.id === eqStyle ? "active" : ""}`;

      let previewSvg = "";
      if (style.id === "analyzer") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><rect x="4" y="10" width="8" height="14" rx="2" fill="var(--accent)"/><rect x="18" y="4" width="8" height="20" rx="2" fill="var(--accent)"/><rect x="32" y="8" width="8" height="16" rx="2" fill="var(--accent)"/><rect x="46" y="2" width="8" height="22" rx="2" fill="var(--accent)"/><rect x="60" y="7" width="8" height="17" rx="2" fill="var(--accent)"/><rect x="74" y="12" width="8" height="12" rx="2" fill="var(--accent)"/><rect x="88" y="5" width="8" height="19" rx="2" fill="var(--accent)"/><rect x="102" y="9" width="8" height="15" rx="2" fill="var(--accent)"/></svg>`;
      } else if (style.id === "spectrum") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><path d="M0 24 L0 16 Q15 4 30 14 T60 8 T90 12 T120 6 L120 24 Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/></svg>`;
      } else if (style.id === "pixel") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="4" y="18" width="10" height="4"/><rect x="4" y="12" width="10" height="4"/><rect x="20" y="18" width="10" height="4"/><rect x="20" y="12" width="10" height="4"/><rect x="20" y="6" width="10" height="4"/><rect x="36" y="18" width="10" height="4"/><rect x="36" y="12" width="10" height="4"/><rect x="36" y="6" width="10" height="4"/><rect x="36" y="0" width="10" height="4"/><rect x="52" y="18" width="10" height="4"/><rect x="52" y="12" width="10" height="4"/><rect x="68" y="18" width="10" height="4"/><rect x="68" y="12" width="10" height="4"/><rect x="68" y="6" width="10" height="4"/><rect x="84" y="18" width="10" height="4"/><rect x="84" y="12" width="10" height="4"/><rect x="100" y="18" width="10" height="4"/><rect x="100" y="12" width="10" height="4"/><rect x="100" y="6" width="10" height="4"/></g></svg>`;
      } else if (style.id === "stereo") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="6" y="8" width="7" height="16" rx="2"/><rect x="17" y="4" width="7" height="20" rx="2"/><rect x="28" y="10" width="7" height="14" rx="2"/><rect x="39" y="6" width="7" height="18" rx="2"/><line x1="60" y1="2" x2="60" y2="22" stroke="var(--text-muted)" stroke-width="1"/><rect x="74" y="6" width="7" height="18" rx="2"/><rect x="85" y="10" width="7" height="14" rx="2"/><rect x="96" y="4" width="7" height="20" rx="2"/><rect x="107" y="8" width="7" height="16" rx="2"/></g></svg>`;
      } else if (style.id === "stereohoriz") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><line x1="60" y1="2" x2="60" y2="22" stroke="var(--text-muted)" stroke-width="1"/><g fill="var(--accent)"><rect x="26" y="3" width="30" height="3.2" rx="1.5"/><rect x="14" y="8.5" width="42" height="3.2" rx="1.5"/><rect x="34" y="14" width="22" height="3.2" rx="1.5"/><rect x="20" y="19.5" width="36" height="3.2" rx="1.5"/><rect x="64" y="3" width="34" height="3.2" rx="1.5"/><rect x="64" y="8.5" width="46" height="3.2" rx="1.5"/><rect x="64" y="14" width="24" height="3.2" rx="1.5"/><rect x="64" y="19.5" width="38" height="3.2" rx="1.5"/></g></svg>`;
      } else if (style.id === "stereohorizin") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><line x1="60" y1="2" x2="60" y2="22" stroke="var(--text-muted)" stroke-width="1"/><g fill="var(--accent)"><rect x="4" y="3" width="32" height="3.2" rx="1.5"/><rect x="4" y="8.5" width="44" height="3.2" rx="1.5"/><rect x="4" y="14" width="24" height="3.2" rx="1.5"/><rect x="4" y="19.5" width="38" height="3.2" rx="1.5"/><rect x="82" y="3" width="34" height="3.2" rx="1.5"/><rect x="70" y="8.5" width="46" height="3.2" rx="1.5"/><rect x="92" y="14" width="24" height="3.2" rx="1.5"/><rect x="78" y="19.5" width="38" height="3.2" rx="1.5"/></g></svg>`;
      } else if (style.id === "oscilloscope") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><path d="M0 12 Q10 2 20 12 T40 12 T60 12 T80 12 T100 12 T120 12" fill="none" stroke="var(--accent)" stroke-width="2.2"/></svg>`;
      } else if (style.id === "mirror") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="10" y="6" width="8" height="12" rx="2"/><rect x="26" y="2" width="8" height="20" rx="2"/><rect x="42" y="7" width="8" height="10" rx="2"/><rect x="58" y="1" width="8" height="22" rx="2"/><rect x="74" y="5" width="8" height="14" rx="2"/><rect x="90" y="3" width="8" height="18" rx="2"/><rect x="106" y="8" width="8" height="8" rx="2"/></g></svg>`;
      } else if (style.id === "wavefill") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><path d="M0 12 Q15 2 30 12 T60 12 T90 12 T120 12 Q90 22 60 12 T0 12 Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/></svg>`;
      } else if (style.id === "vu") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="4" y="4" width="14" height="6" rx="1.5"/><rect x="21" y="4" width="14" height="6" rx="1.5"/><rect x="38" y="4" width="14" height="6" rx="1.5"/><rect x="55" y="4" width="14" height="6" rx="1.5"/><rect x="72" y="4" width="14" height="6" rx="1.5" opacity="0.3"/><rect x="4" y="14" width="14" height="6" rx="1.5"/><rect x="21" y="14" width="14" height="6" rx="1.5"/><rect x="38" y="14" width="14" height="6" rx="1.5"/><rect x="55" y="14" width="14" height="6" rx="1.5" opacity="0.3"/></g></svg>`;
      } else if (style.id === "segmented") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="6" y="18" width="10" height="4" rx="1"/><rect x="6" y="12" width="10" height="4" rx="1"/><rect x="22" y="18" width="10" height="4" rx="1"/><rect x="22" y="12" width="10" height="4" rx="1"/><rect x="22" y="6" width="10" height="4" rx="1"/><rect x="38" y="18" width="10" height="4" rx="1"/><rect x="38" y="12" width="10" height="4" rx="1"/><rect x="38" y="6" width="10" height="4" rx="1"/><rect x="38" y="0" width="10" height="4" rx="1"/><rect x="54" y="18" width="10" height="4" rx="1"/><rect x="54" y="12" width="10" height="4" rx="1"/><rect x="70" y="18" width="10" height="4" rx="1"/><rect x="70" y="12" width="10" height="4" rx="1"/><rect x="70" y="6" width="10" height="4" rx="1"/><rect x="86" y="18" width="10" height="4" rx="1"/><rect x="86" y="12" width="10" height="4" rx="1"/><rect x="102" y="18" width="10" height="4" rx="1"/><rect x="102" y="12" width="10" height="4" rx="1"/><rect x="102" y="6" width="10" height="4" rx="1"/></g></svg>`;
      } else if (style.id === "floatingbars") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="6" y="10" width="8" height="8" rx="2"/><rect x="6" y="6" width="8" height="2" rx="1" opacity="0.65"/><rect x="21" y="6" width="8" height="12" rx="2"/><rect x="21" y="2" width="8" height="2" rx="1" opacity="0.65"/><rect x="36" y="9" width="8" height="9" rx="2"/><rect x="36" y="5" width="8" height="2" rx="1" opacity="0.65"/><rect x="51" y="5" width="8" height="13" rx="2"/><rect x="51" y="1" width="8" height="2" rx="1" opacity="0.65"/><rect x="66" y="8" width="8" height="10" rx="2"/><rect x="66" y="4" width="8" height="2" rx="1" opacity="0.65"/><rect x="81" y="11" width="8" height="7" rx="2"/><rect x="81" y="7" width="8" height="2" rx="1" opacity="0.65"/><rect x="96" y="7" width="8" height="11" rx="2"/><rect x="96" y="3" width="8" height="2" rx="1" opacity="0.65"/></g></svg>`;
      } else if (style.id === "dualbars") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="6" y="10" width="5" height="14" rx="1.5"/><rect x="12" y="7" width="5" height="17" rx="1.5" opacity="0.65"/><rect x="24" y="5" width="5" height="19" rx="1.5"/><rect x="30" y="9" width="5" height="15" rx="1.5" opacity="0.65"/><rect x="42" y="8" width="5" height="16" rx="1.5"/><rect x="48" y="4" width="5" height="20" rx="1.5" opacity="0.65"/><rect x="60" y="3" width="5" height="21" rx="1.5"/><rect x="66" y="6" width="5" height="18" rx="1.5" opacity="0.65"/><rect x="78" y="7" width="5" height="17" rx="1.5"/><rect x="84" y="11" width="5" height="13" rx="1.5" opacity="0.65"/><rect x="96" y="5" width="5" height="19" rx="1.5"/><rect x="102" y="8" width="5" height="16" rx="1.5" opacity="0.65"/></g></svg>`;
      } else if (style.id === "sharpbars") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><g fill="var(--accent)"><rect x="5" y="10" width="12" height="14"/><rect x="21" y="4" width="12" height="20"/><rect x="37" y="8" width="12" height="16"/><rect x="53" y="2" width="12" height="22"/><rect x="69" y="6" width="12" height="18"/><rect x="85" y="11" width="12" height="13"/><rect x="101" y="5" width="12" height="19"/></g></svg>`;
      } else if (style.id === "reflectedrainbow") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><line x1="2" y1="16" x2="118" y2="16" stroke="var(--text-muted)" stroke-width="0.8"/><rect x="6" y="7" width="10" height="8" fill="#ef4444"/><rect x="22" y="4" width="10" height="11" fill="#eab308"/><rect x="38" y="6" width="10" height="9" fill="#22c55e"/><rect x="54" y="2" width="10" height="13" fill="#06b6d4"/><rect x="70" y="5" width="10" height="10" fill="#3b82f6"/><rect x="86" y="8" width="10" height="7" fill="#a855f7"/><rect x="102" y="4" width="10" height="11" fill="#ec4899"/><g opacity="0.25"><rect x="6" y="17" width="10" height="5" fill="#ef4444"/><rect x="22" y="17" width="10" height="6" fill="#eab308"/><rect x="38" y="17" width="10" height="5" fill="#22c55e"/><rect x="54" y="17" width="10" height="6" fill="#06b6d4"/><rect x="70" y="17" width="10" height="5" fill="#3b82f6"/><rect x="86" y="17" width="10" height="4" fill="#a855f7"/><rect x="102" y="17" width="10" height="6" fill="#ec4899"/></g></svg>`;
      } else if (style.id === "studioled") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><line x1="2" y1="16" x2="118" y2="16" stroke="var(--text-muted)" stroke-width="0.8"/><rect x="8" y="10" width="11" height="5" fill="#22c55e"/><rect x="24" y="6" width="11" height="9" fill="#22c55e"/><rect x="24" y="3" width="11" height="2.5" fill="#eab308"/><rect x="40" y="8" width="11" height="7" fill="#22c55e"/><rect x="56" y="5" width="11" height="10" fill="#22c55e"/><rect x="56" y="2.5" width="11" height="2" fill="#eab308"/><rect x="56" y="0.5" width="11" height="1.5" fill="#ef4444"/><rect x="72" y="7" width="11" height="8" fill="#22c55e"/><rect x="88" y="4" width="11" height="11" fill="#22c55e"/><rect x="88" y="1.5" width="11" height="2" fill="#eab308"/><rect x="104" y="9" width="11" height="6" fill="#22c55e"/><g opacity="0.22" fill="#22c55e"><rect x="8" y="17" width="11" height="3"/><rect x="24" y="17" width="11" height="5"/><rect x="40" y="17" width="11" height="4"/><rect x="56" y="17" width="11" height="6"/><rect x="72" y="17" width="11" height="4"/><rect x="88" y="17" width="11" height="5"/><rect x="104" y="17" width="11" height="3"/></g></svg>`;
      } else if (style.id === "neonhorizon") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><line x1="0" y1="16" x2="120" y2="16" stroke="var(--accent)" stroke-width="1.2"/><g stroke="var(--accent)" stroke-width="1.5"><line x1="8" y1="15" x2="8" y2="7"/><line x1="16" y1="15" x2="16" y2="3"/><line x1="24" y1="15" x2="24" y2="9"/><line x1="32" y1="15" x2="32" y2="5"/><line x1="40" y1="15" x2="40" y2="11"/><line x1="48" y1="15" x2="48" y2="4"/><line x1="56" y1="15" x2="56" y2="2"/><line x1="64" y1="15" x2="64" y2="8"/><line x1="72" y1="15" x2="72" y2="6"/><line x1="80" y1="15" x2="80" y2="10"/><line x1="88" y1="15" x2="88" y2="3"/><line x1="96" y1="15" x2="96" y2="7"/><line x1="104" y1="15" x2="104" y2="11"/><line x1="112" y1="15" x2="112" y2="5"/></g></svg>`;
      } else if (style.id === "neonglowmirror") {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><rect x="6" y="8" width="6" height="8" fill="#3b82f6"/><rect x="18" y="4" width="6" height="16" fill="#8b5cf6"/><rect x="30" y="7" width="6" height="10" fill="#ec4899"/><rect x="42" y="2" width="6" height="20" fill="#ef4444"/><rect x="54" y="5" width="6" height="14" fill="#f97316"/><rect x="66" y="3" width="6" height="18" fill="#eab308"/><rect x="78" y="6" width="6" height="12" fill="#22c55e"/><rect x="90" y="4" width="6" height="16" fill="#06b6d4"/><rect x="102" y="8" width="6" height="8" fill="#6366f1"/></svg>`;
      } else {
        previewSvg = `<svg width="100%" height="24" viewBox="0 0 120 24" preserveAspectRatio="none"><path d="M0 14 Q30 3 60 12 T120 7 L120 24 L0 24 Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/><path d="M0 18 Q40 9 80 17 T120 13" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity="0.65"/></svg>`;
      }

      card.innerHTML = `
        <div class="eq-style-preview">${previewSvg}</div>
        <div class="eq-style-title">${style.name}</div>
        <div class="eq-style-desc">${style.desc}</div>
      `;
      card.addEventListener("click", () => {
        eqStyle = style.id;
        try {
          localStorage.setItem("eq-style", eqStyle);
        } catch { }
        renderEqStyles();
      });
      cardsWrap.appendChild(card);
    });

    section.appendChild(cardsWrap);
    grid.appendChild(section);
  });
}

function renderAll() {
  const isSettings = currentView === "Settings";
  $("browser-scroll").hidden = isSettings;
  $("detail-drawer").hidden = isSettings;
  $("settings-view").hidden = !isSettings;
  $("settings-nav")?.setAttribute("aria-pressed", String(isSettings));

  renderLibraryCounts();
  renderChips();
  renderPlaylistsNav();
  if (isSettings) {
    renderSettingsHome();
    renderAccentPresets();
    renderStereoUxDesigns();
    renderThemes();
    renderEqStyles();
    syncEqSensitivityUI();
    refreshBackups();
    refreshAudioDevices();
  } else {
    renderGrid();
  }
  updateNowPlayingUI();
}

function mergeTracks(incomingMeta) {
  const existing = new Set(tracks.map((t) => t.path));
  const added = incomingMeta.filter((t) => !existing.has(t.path));
  if (!added.length) return;
  tracks = [...tracks, ...added];
  added.forEach((t) => {
    recentPaths = [t.path, ...recentPaths.filter((x) => x !== t.path)];
  });
  persistLibrary();
  renderAll();
}

async function addMusic() {
  const selected = await open({
    multiple: true,
    title: "Add music files",
    filters: [{ name: "Audio", extensions: ["mp3", "flac", "wav", "aac", "ogg", "m4a"] }],
  });
  if (!selected) return;
  const paths = Array.isArray(selected) ? selected : [selected];
  const metas = await invoke("scan_files_metadata", { paths });
  mergeTracks(metas);
}

async function addFolder() {
  const folder = await open({
    directory: true,
    multiple: false,
    title: "Select a music folder",
  });
  if (!folder || Array.isArray(folder)) return;
  try {
    const metas = await invoke("scan_folder", { folder });
    mergeTracks(metas);
    if (!watchedFolders.includes(folder)) {
      watchedFolders.push(folder);
      saveWatchedFolders();
      renderWatchedFolders();
    }
  } catch (error) {
    alert(`Could not scan folder:\n${error}`);
  }
}

let armChangeTimer = null;
function liftTonearmForSwap(waitMs = 0) {
  if (armChangeTimer) clearTimeout(armChangeTimer);
  document.body.classList.add("changing-track");
  if (waitMs > 0) {
    return new Promise((resolve) => setTimeout(resolve, waitMs));
  }
  return Promise.resolve();
}

function dropTonearmAfterSwap() {
  requestAnimationFrame(() => {
    armChangeTimer = setTimeout(() => {
      document.body.classList.remove("changing-track");
      armChangeTimer = null;
    }, 40);
  });
}

async function ensureTrackSpecs(track) {
  if (!track || (track.sampleRateHz && (track.bitrateKbps || track.bitDepth))) return;
  try {
    const res = await invoke("scan_files_metadata", { paths: [track.path] });
    const fresh = Array.isArray(res) ? res[0] : null;
    if (fresh) {
      if (fresh.sampleRateHz) track.sampleRateHz = fresh.sampleRateHz;
      if (fresh.bitDepth) track.bitDepth = fresh.bitDepth;
      if (fresh.bitrateKbps) track.bitrateKbps = fresh.bitrateKbps;
      persistLibrary();
      if (tracks[currentIndex]?.path === track.path) updateNowPlayingUI();
    }
  } catch { }
}

async function playTrack(index) {
  if (index < 0 || index >= tracks.length) return;
  const track = tracks[index];
  try {
    preQueuedIndex = -1;
    preQueuedFromUpNext = false;
    lastQueueLen = 1;
    if (isMiniMode && isPlaying) {
      await invoke("pause_audio").catch(() => { });
      await liftTonearmForSwap(440);
    } else if (isMiniMode) {
      await liftTonearmForSwap(0);
    }
    const durationSecs = await invoke("play_file", { path: track.path });
    const finalDur = durationSecs ?? track.durationSecs ?? null;
    if (finalDur && !track.durationSecs) track.durationSecs = finalDur;
    currentIndex = index;
    isPlaying = true;
    isStopped = false;
    scrobbledCurrentTrack = false;
    playCounts[track.path] = (playCounts[track.path] || 0) + 1;
    recentPaths = [track.path, ...recentPaths.filter((x) => x !== track.path)];
    persistLibrary();
    renderLibraryCounts();

    syncSeekUI(0, finalDur);
    startPolling();
    if (currentView === "Recents") {
      renderAll();
    } else {
      updateNowPlayingUI();
      updateActiveTrackHighlight();
    }
    ensureTrackSpecs(track);
    if (isMiniMode) dropTonearmAfterSwap();
  } catch (error) {
    document.body.classList.remove("changing-track");
    alert(`Could not play this file:\n${error}`);
  }
}

function peekNextIndex(consumeUpNext = false) {
  if (upNextQueue.length > 0) {
    const next = consumeUpNext ? upNextQueue.shift() : upNextQueue[0];
    if (consumeUpNext) renderQueueDrawer();
    if (next >= 0 && next < tracks.length) return { index: next, fromUpNext: true };
  }
  if (!tracks.length) return { index: -1, fromUpNext: false };
  if (repeatMode === "one" && currentIndex >= 0) {
    return { index: currentIndex, fromUpNext: false };
  }
  if (shuffleOn && tracks.length > 1) {
    let pick = currentIndex;
    while (pick === currentIndex) {
      pick = Math.floor(Math.random() * tracks.length);
    }
    return { index: pick, fromUpNext: false };
  }
  const isLast = currentIndex === tracks.length - 1;
  if (isLast && repeatMode === "off") {
    return { index: -1, fromUpNext: false };
  }
  return { index: (currentIndex + 1) % tracks.length, fromUpNext: false };
}

function nextIndex() {
  return peekNextIndex(true).index;
}

async function handleTrackEnded() {
  const next = nextIndex();
  if (next === -1) {
    isPlaying = false;
    preQueuedIndex = -1;
    stopPolling();
    updateNowPlayingUI();
    renderGrid();
    return;
  }
  await playTrack(next);
}

function startPolling() {
  stopPolling();
  pollTimer = setInterval(async () => {
    if (!isPlaying || currentIndex === -1) return;
    try {
      const status = await invoke("get_playback_status");

      // Detect gapless transition when pre-queued track starts
      if (lastQueueLen >= 2 && status.queueLen === 1 && preQueuedIndex !== -1) {
        if (preQueuedFromUpNext && upNextQueue[0] === preQueuedIndex) {
          upNextQueue.shift();
          renderQueueDrawer();
        }
        currentIndex = preQueuedIndex;
        preQueuedIndex = -1;
        preQueuedFromUpNext = false;
        scrobbledCurrentTrack = false;
        if (isMiniMode) {
          liftTonearmForSwap(0);
          setTimeout(dropTonearmAfterSwap, 440);
        }
        const track = tracks[currentIndex];
        if (track) {
          recentPaths = [track.path, ...recentPaths.filter((x) => x !== track.path)];
          persistLibrary();
          ensureTrackSpecs(track);
        }
        if (currentView === "Recents") {
          renderAll();
        } else {
          updateNowPlayingUI();
          updateActiveTrackHighlight();
        }
      }
      lastQueueLen = status.queueLen;

      if (status.hasTrack && status.isEmpty && !status.isPaused) {
        await handleTrackEnded();
        return;
      }

      // Crossfade or gapless pre-queue before current track ends
      if (
        status.hasTrack &&
        status.queueLen === 1 &&
        preQueuedIndex === -1 &&
        (crossfadeSecs > 0 || gaplessEnabled) &&
        status.durationSecs &&
        status.durationSecs - status.positionSecs <= (crossfadeSecs > 0 ? crossfadeSecs : 2.0)
      ) {
        const cand = peekNextIndex(false);
        if (cand.index !== -1 && tracks[cand.index]) {
          if (crossfadeSecs > 0) {
            preQueuedIndex = cand.index;
            if (cand.fromUpNext && upNextQueue[0] === cand.index) {
              upNextQueue.shift();
              renderQueueDrawer();
            }
            playTrack(cand.index);
            return;
          } else {
            preQueuedIndex = cand.index;
            preQueuedFromUpNext = cand.fromUpNext;
            invoke("queue_next_file", { path: tracks[cand.index].path }).catch(() => {
              preQueuedIndex = -1;
              preQueuedFromUpNext = false;
            });
          }
        }
      }

      if (!isSeeking && status.hasTrack) {
        const knownDur = status.durationSecs ?? tracks[currentIndex]?.durationSecs ?? null;
        syncSeekUI(status.positionSecs, knownDur);
        if (
          listenBrainzEnabled &&
          listenBrainzToken &&
          !scrobbledCurrentTrack &&
          status.positionSecs >= Math.min(30, (knownDur || 60) * 0.5)
        ) {
          const t = tracks[currentIndex];
          if (t) {
            scrobbledCurrentTrack = true;
            invoke("scrobble_listenbrainz", {
              token: listenBrainzToken,
              title: trackTitle(t),
              artist: trackArtist(t),
              album: t.album || null,
              durationSecs: knownDur ? Math.round(knownDur) : null,
            }).catch(() => { });
          }
        }
      }
    } catch { }
  }, 250);
}

function stopPolling() {
  if (pollTimer !== null) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

async function togglePlayPause() {
  if (currentIndex === -1) {
    if (tracks.length) await playTrack(0);
    return;
  }
  try {
    if (isPlaying) {
      await invoke("pause_audio");
      isPlaying = false;
    } else if (isStopped) {
      await playTrack(currentIndex);
      return;
    } else {
      try {
        await invoke("resume_audio");
        isPlaying = true;
      } catch {
        await playTrack(currentIndex);
        return;
      }
    }
    updateNowPlayingUI();
    updateActiveTrackHighlight();
  } catch (error) {
    alert(String(error));
  }
}

// Sidebar & Topbar Bindings
$("add-music").addEventListener("click", addMusic);
$("add-music-sidebar").addEventListener("click", addMusic);
$("add-folder").addEventListener("click", addFolder);
$("add-folder-sidebar").addEventListener("click", addFolder);

$("new-playlist-btn").addEventListener("click", () => {
  creatingPlaylist = !creatingPlaylist;
  renderPlaylistsNav();
});

$("clear-library").addEventListener("click", async () => {
  try {
    await invoke("stop_audio");
  } catch { }
  stopPolling();
  tracks = [];
  recentPaths = [];
  currentIndex = -1;
  isPlaying = false;
  activeGroupFilter = null;
  persistLibrary();
  syncSeekUI(0, null);
  renderAll();
});

let searchTimer = null;
$("search").addEventListener("input", () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    renderGrid();
    searchTimer = null;
  }, 120);
});

document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-view]").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    currentView = btn.dataset.view;
    if (currentView !== "Settings") lastLibraryView = currentView;
    activeGroupFilter = null;
    renderAll();
  });
});

function closeSettings() {
  if (currentView !== "Settings") return;
  currentView = lastLibraryView || "All songs";
  document.querySelectorAll(".nav-item[data-view]").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === currentView);
  });
  renderAll();
}

$("settings-close-btn").addEventListener("click", closeSettings);
$("settings-nav").addEventListener("click", () => {
  if (currentView === "Settings") {
    closeSettings();
    return;
  }
  document.querySelectorAll(".nav-item[data-view]").forEach((el) => el.classList.remove("active"));
  lastLibraryView = currentView;
  currentView = "Settings";
  activeGroupFilter = null;
  renderAll();
});

// Detail drawer rating & playlist assignment
document.querySelectorAll(".star-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (currentIndex < 0 || currentIndex >= tracks.length) return;
    const path = tracks[currentIndex].path;
    const star = Number(btn.dataset.star);
    ratings[path] = ratings[path] === star ? 0 : star;
    persistLibrary();
    renderAll();
  });
});

$("add-to-playlist").addEventListener("change", (e) => {
  const plId = e.target.value;
  e.target.value = "";
  if (!plId || currentIndex < 0 || currentIndex >= tracks.length) return;
  const pl = playlists.find((p) => p.id === plId);
  const path = tracks[currentIndex].path;
  if (pl && !pl.paths.includes(path)) {
    pl.paths.push(path);
    persistLibrary();
    renderAll();
  }
});

// Transport
function playNext() {
  const idx = nextIndex();
  if (idx !== -1) playTrack(idx);
}

function playPrev() {
  if (!tracks.length) return;
  const idx = (currentIndex - 1 + tracks.length) % tracks.length;
  playTrack(idx);
}

$("play-pause").addEventListener("click", togglePlayPause);
$("mini-play").addEventListener("click", togglePlayPause);
$("next").addEventListener("click", playNext);
$("mini-next").addEventListener("click", playNext);
$("previous").addEventListener("click", playPrev);
$("mini-prev").addEventListener("click", playPrev);

function syncShuffleUI() {
  const title = `Shuffle: ${shuffleOn ? "On" : "Off"}`;
  for (const btn of [$("shuffle"), $("mini-shuffle")]) {
    btn.setAttribute("aria-pressed", String(shuffleOn));
    btn.title = title;
  }
}

function toggleShuffle() {
  shuffleOn = !shuffleOn;
  try {
    localStorage.setItem("shuffle-on", String(shuffleOn));
  } catch { }
  syncShuffleUI();
}

syncShuffleUI();
$("shuffle").addEventListener("click", toggleShuffle);
$("mini-shuffle").addEventListener("click", toggleShuffle);

function syncRepeatUI() {
  const glyph = repeatMode === "one" ? "↻¹" : "↻";
  const title = `Repeat: ${repeatMode}`;
  const pressed = String(repeatMode !== "off");
  for (const btn of [$("repeat"), $("mini-repeat")]) {
    btn.setAttribute("aria-pressed", pressed);
    btn.textContent = glyph;
    btn.title = title;
  }
}

function cycleRepeat() {
  const modes = ["off", "all", "one"];
  repeatMode = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
  syncRepeatUI();
}

$("repeat").addEventListener("click", cycleRepeat);
$("mini-repeat").addEventListener("click", cycleRepeat);

// Seek sliders (full + mini)
for (const slider of [$("seek-slider"), $("mini-seek")]) {
  syncSliderVars(slider);
  slider.addEventListener("input", () => {
    isSeeking = true;
    const val = Number(slider.value);
    for (const s of [$("seek-slider"), $("mini-seek")]) {
      s.value = String(val);
      syncSliderVars(s);
    }
    const t = formatTime(val);
    $("elapsed").textContent = t;
    $("mini-elapsed").textContent = t;
  });
  slider.addEventListener("change", async () => {
    isSeeking = false;
    if (currentIndex === -1) return;
    try {
      await invoke("seek_audio", { positionSecs: Number(slider.value) });
    } catch (error) {
      console.warn(error);
    }
  });
}

let systemVolumeSync = (() => {
  try {
    const v = localStorage.getItem("system-volume-sync");
    return v === null ? true : v === "true";
  } catch {
    return true;
  }
})();
let isAdjustingVolume = false;

// Volume sliders & mute (full + mini)
function syncVolumeUI(pct, muted = false) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const displayPct = muted ? 0 : clamped;
  for (const s of [$("volume-slider"), $("mini-volume"), $("stereo-volume")]) {
    if (!s) continue;
    s.value = String(displayPct);
    syncSliderVars(s);
  }
  $("volume-pct").textContent = `${displayPct}%`;
  if ($("stereo-vol-val")) $("stereo-vol-val").textContent = `${displayPct}%`;
  const ampVolKnob = $("amp-knob-volume");
  if (ampVolKnob) {
    const deg = -135 + (displayPct / 100) * 270;
    ampVolKnob.querySelector(".amp-knob-cap")?.style.setProperty("--knob-deg", `${deg.toFixed(1)}deg`);
    ampVolKnob.setAttribute("aria-valuenow", String(displayPct));
  }
  const icon = displayPct === 0 ? "🔇" : displayPct < 40 ? "🔉" : "🔊";
  $("mute-btn").textContent = icon;
  $("mini-mute").textContent = icon;
  if ($("stereo-mute-btn")) $("stereo-mute-btn").classList.toggle("active", displayPct === 0);
  if (clamped > 0 && !muted) lastVolume = clamped;
}

syncSliderVars($("volume-slider"));
syncSliderVars($("mini-volume"));
async function applyVolume(pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  syncVolumeUI(clamped, false);
  try {
    await invoke("set_volume", { volume: clamped / 100 });
  } catch { }
}
for (const slider of [$("volume-slider"), $("mini-volume")]) {
  slider.addEventListener("pointerdown", () => {
    isAdjustingVolume = true;
  });
  slider.addEventListener("pointerup", () => {
    isAdjustingVolume = false;
  });
  slider.addEventListener("input", () => applyVolume(Number(slider.value)));
}
for (const btn of [$("mute-btn"), $("mini-mute")]) {
  btn.addEventListener("click", () => {
    const current = Number($("volume-slider").value);
    applyVolume(current > 0 ? 0 : lastVolume || 85);
  });
}

async function applySystemVolumeSyncSetting(enabled) {
  systemVolumeSync = enabled;
  const toggle = $("system-volume-sync-toggle");
  if (toggle) toggle.checked = enabled;
  try {
    localStorage.setItem("system-volume-sync", String(enabled));
  } catch { }
  try {
    const info = await invoke("set_system_volume_sync", { enabled });
    if (info && typeof info.volume === "number") {
      syncVolumeUI(Math.round(info.volume * 100), Boolean(info.isMuted));
    }
  } catch { }
}

$("system-volume-sync-toggle")?.addEventListener("change", (e) => {
  applySystemVolumeSyncSetting(Boolean(e.target.checked));
});

setInterval(async () => {
  if (!systemVolumeSync || isAdjustingVolume) return;
  try {
    const status = await invoke("get_playback_status");
    if (status && typeof status.volume === "number") {
      const targetPct = status.isSystemMuted ? 0 : Math.round(status.volume * 100);
      if (Number($("volume-slider").value) !== targetPct) {
        syncVolumeUI(Math.round(status.volume * 100), Boolean(status.isSystemMuted));
      }
    }
  } catch { }
}, 750);

// Mini Player mode toggle & window controls
async function setMiniMode(enabled) {
  try {
    if (!enabled && miniEqOpen) {
      miniEqOpen = false;
      $("mini-eq-drawer").hidden = true;
      $("mini-eq-toggle").setAttribute("aria-pressed", "false");
      if (!desktopEqOpen && !isStereoMode) stopMiniEq();
    }
    if (enabled && isStereoMode) {
      isStereoMode = false;
      document.body.classList.remove("stereo-mode");
    }
    await invoke("set_mini_mode", { enabled });
    isMiniMode = enabled;
    document.body.classList.toggle("mini-mode", enabled);
    if (enabled && desktopEqOpen) startMiniEq();
    if (!enabled && !desktopEqOpen && !isStereoMode) stopMiniEq();
  } catch (error) {
    alert(`Could not switch mini player mode:\n${error}`);
  }
}

const STEREO_UX_DESIGNS = [
  {
    id: "technics-vu",
    name: "Snob-A-Tron 9000",
    desc: "EQ / Visualizer on top, Cassette in the middle, Dual VU meters on the bottom.",
    modelTag: "CLASS-A SNOBBERY • DUAL VU",
    themeId: "technics-charcoal",
    previewImg: "/stereo-technics.png",
    orderLabels: ["VISUALIZER", "CASSETTE DECK", "DUAL VU METERS"],
    colors: ["#212529", "#EAA221", "#F5EEDB"],
  },
  {
    id: "champagne-pioneer",
    name: "Trust Fund Champagne",
    desc: "Cassette deck on top, Visualizer in the middle, Dual VU meters on the bottom.",
    modelTag: "OVERPRICED 1979 GOLD EDITION",
    themeId: "champagne-gold",
    previewImg: "/stereo-champagne.png",
    orderLabels: ["CASSETTE DECK", "VISUALIZER", "DUAL VU METERS"],
    colors: ["#FAF7F2", "#EAA221", "#9A4620"],
  },
  {
    id: "alpine-green",
    name: "1994 Civic Trunk Rattler",
    desc: "Visualizer on top, Dual VU meters in the middle, Cassette deck on the bottom.",
    modelTag: "NEON GREEN BASS MACHINE",
    themeId: "alpine-emerald",
    previewImg: "/stereo-alpine.png",
    orderLabels: ["VISUALIZER", "DUAL VU METERS", "CASSETTE DECK"],
    colors: ["#1A3C34", "#014D4E", "#EAA221"],
  },
  {
    id: "walnut-studio",
    name: "Mahogany & Superiority",
    desc: "Dual VU meters on top, Cassette in the middle, Visualizer on the bottom.",
    modelTag: "ARTISANAL WOODGRAIN RIG",
    themeId: "walnut-studio",
    previewImg: "/stereo-walnut.png",
    orderLabels: ["DUAL VU METERS", "CASSETTE DECK", "VISUALIZER"],
    colors: ["#3C2415", "#006994", "#9A4620"],
  },
  {
    id: "nuclear-orange",
    name: "70s Basement Disco",
    desc: "Cassette on top, Dual VU meters in the middle, Visualizer on the bottom.",
    modelTag: "SHAG CARPET QUAD-AMP",
    themeId: "disco-tangerine",
    previewImg: "/stereo-disco.png",
    orderLabels: ["CASSETTE DECK", "DUAL VU METERS", "VISUALIZER"],
    colors: ["#4A2C2A", "#B54B2E", "#F5EEDB"],
  },
  {
    id: "cyber-cyan",
    name: "Y2K Chrome Deck",
    desc: "Dual VU meters on top, Visualizer in the middle, Cassette deck on the bottom.",
    modelTag: "MILLENNIUM BUG EDITION",
    themeId: "y2k-cyan",
    previewImg: "/stereo-y2k.png",
    orderLabels: ["DUAL VU METERS", "VISUALIZER", "CASSETTE DECK"],
    colors: ["#4B4E53", "#006994", "#0D2538"],
  },
  {
    id: "crimson-rack",
    name: "Vinyl Villain 666",
    desc: "Visualizer on top, Dual VU meters in the middle, Cassette deck on the bottom.",
    modelTag: "EVIL AUDIOPHILE EDITION",
    themeId: "villain-crimson",
    previewImg: "/stereo-villain.png",
    orderLabels: ["VISUALIZER", "DUAL VU METERS", "CASSETTE DECK"],
    colors: ["#4A2C2A", "#990012", "#D8A4A4"],
  },
  {
    id: "mint-lab",
    name: "Audiophile Lab Coat",
    desc: "Cassette on top, Visualizer in the middle, Dual VU meters on the bottom.",
    modelTag: "CLINICAL FLAT-RESPONSE",
    themeId: "lab-silver",
    previewImg: "/stereo-lab.png",
    orderLabels: ["CASSETTE DECK", "VISUALIZER", "DUAL VU METERS"],
    colors: ["#d8e1ea", "#0ea5e9", "#ffffff"],
  },
  {
    id: "silver-sa7800",
    name: "Silver-Face Overcompensator",
    desc: "Brushed aluminum SA-7800 rig with Fluoroscan blue VFD amp, cassette, and dual VU.",
    modelTag: "SA-7800 BRUSHED ALUMINUM • FLUOROSCAN",
    themeId: "silver-studio",
    previewImg: "/stereo-silver.png",
    orderLabels: ["VISUALIZER", "INTEGRATED AMP", "CASSETTE DECK", "DUAL VU METERS"],
    colors: ["#cfd4dc", "#38bdf8", "#1c2026"],
  },
];

let stereoUxDesign = (() => {
  try {
    return localStorage.getItem("stereo-ux-design") || "";
  } catch {
    return "";
  }
})();
let isStereoMode = false;

function syncStereoButtonsVisibility() {
  const hasDesign = STEREO_UX_DESIGNS.some((d) => d.id === stereoUxDesign);
  if ($("stereo-player-btn")) $("stereo-player-btn").hidden = !hasDesign;
  if ($("stereo-player-sidebar")) $("stereo-player-sidebar").hidden = !hasDesign;
  const design = STEREO_UX_DESIGNS.find((d) => d.id === stereoUxDesign);
  if (design) {
    document.documentElement.dataset.stereoUx = design.id;
    if ($("stereo-model-tag")) $("stereo-model-tag").textContent = design.modelTag;
  }
}

function renderStereoUxDesigns() {
  const grid = $("stereo-ux-grid");
  if (!grid) return;
  grid.innerHTML = "";
  STEREO_UX_DESIGNS.forEach((design) => {
    const card = document.createElement("button");
    card.className = `theme-card ${design.id === stereoUxDesign ? "active" : ""}`;
    const previewHtml = design.previewImg
      ? `<div class="stereo-ux-preview"><img src="${design.previewImg}" alt="${design.name}" loading="lazy" /></div>`
      : `<div class="stereo-ux-preview">
          <div class="stereo-ux-diagram" style="background:${design.colors[0]}">
            <div class="stereo-ux-diag-row" style="background:rgba(0,0,0,0.35);color:${design.colors[1]};border:1px solid ${design.colors[1]}">${design.orderLabels[0]}</div>
            <div class="stereo-ux-diag-row" style="background:rgba(0,0,0,0.25);color:${design.colors[2]};border:1px solid rgba(255,255,255,0.2)">${design.orderLabels[1]}</div>
            <div class="stereo-ux-diag-row" style="background:rgba(0,0,0,0.35);color:${design.colors[1]};border:1px solid rgba(255,255,255,0.18)">${design.orderLabels[2]}</div>
          </div>
        </div>`;
    card.innerHTML = `
      ${previewHtml}
      <div class="theme-name">${design.name}</div>
      <div class="eq-style-desc">${design.desc}</div>
    `;
    card.addEventListener("click", () => {
      stereoUxDesign = design.id;
      try {
        localStorage.setItem("stereo-ux-design", stereoUxDesign);
      } catch { }
      applyTheme(design.themeId);
      syncStereoButtonsVisibility();
      renderStereoUxDesigns();
      setStereoMode(true);
    });
    grid.appendChild(card);
  });
}

async function setStereoMode(enabled) {
  if (enabled && !STEREO_UX_DESIGNS.some((d) => d.id === stereoUxDesign)) {
    stereoUxDesign = STEREO_UX_DESIGNS[0].id;
    syncStereoButtonsVisibility();
  }
  if (enabled && isMiniMode) {
    isMiniMode = false;
    document.body.classList.remove("mini-mode");
  }
  await invoke("set_stereo_mode", { enabled }).catch(() => { });
  isStereoMode = Boolean(enabled);
  document.body.classList.toggle("stereo-mode", isStereoMode);
  if (isStereoMode) {
    syncStereoButtonsVisibility();
    updateNowPlayingUI();
    syncVolumeUI(Number($("volume-slider")?.value || 85), false);
    if ($("stereo-shuffle")) $("stereo-shuffle").classList.toggle("active", shuffleOn);
    if ($("stereo-repeat")) $("stereo-repeat").classList.toggle("active", repeatMode !== "off");
    startMiniEq();
  } else if (!miniEqOpen && !desktopEqOpen) {
    stopMiniEq();
  }
}

const eqBars = new Float32Array(28).fill(0.04);
const eqTargets = new Float32Array(28).fill(0.04);
const eqPeaks = new Float32Array(28).fill(0.04);
const eqLeftBars = new Float32Array(14).fill(0.04);
const eqLeftTargets = new Float32Array(14).fill(0.04);
const eqRightBars = new Float32Array(14).fill(0.04);
const eqRightTargets = new Float32Array(14).fill(0.04);
const eqWave = new Float32Array(64).fill(0);
const eqWaveTargets = new Float32Array(64).fill(0);
let eqPollTimer = null;
const matrixDrops = Array.from({ length: 44 }, (_, i) => ({
  y: (i * 0.37) % 1,
  speed: 0.25 + ((i * 19) % 10) * 0.03,
  seed: i * 17 + 3,
}));
const MATRIX_GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789";

function buildEqPalette(accentHex, textHex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(accentHex.trim());
  if (!m) {
    return { low: accentHex, mid: accentHex, high: textHex || accentHex };
  }
  const num = parseInt(m[1], 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const sat = Math.round(s * 100);
  const lit = Math.round(l * 100);
  const secondaryHex = getComputedStyle(document.documentElement)
    .getPropertyValue("--accent-secondary")
    .trim();
  if (sat < 10) {
    return {
      low: accentHex,
      mid: secondaryHex || `hsl(0, 0%, ${Math.max(25, Math.min(78, lit + 15))}%)`,
      high: textHex || `hsl(0, 0%, ${Math.min(92, lit + 30)}%)`,
      peak: textHex || `hsl(0, 0%, ${Math.min(96, lit + 38)}%)`,
    };
  }
  return {
    low: accentHex,
    mid:
      secondaryHex ||
      `hsl(${Math.round((h + 115) % 360)}, ${Math.min(96, Math.max(68, sat + 8))}%, ${Math.min(64, Math.max(46, lit + 4))}%)`,
    high: `hsl(${Math.round((h + 215) % 360)}, ${Math.min(96, Math.max(72, sat + 10))}%, ${Math.min(70, Math.max(52, lit + 10))}%)`,
    peak: `hsl(${Math.round((h + 295) % 360)}, ${Math.min(96, Math.max(70, sat + 8))}%, ${Math.min(74, Math.max(56, lit + 14))}%)`,
  };
}

function renderEqOnCanvas(canvas, accent, textColor) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const count = eqBars.length;
  const pal = buildEqPalette(accent, textColor);
  const vertGrad = ctx.createLinearGradient(0, h, 0, 0);
  vertGrad.addColorStop(0, pal.low);
  vertGrad.addColorStop(0.4, pal.mid);
  vertGrad.addColorStop(0.75, pal.high);
  vertGrad.addColorStop(1, pal.peak);
  const horizGrad = ctx.createLinearGradient(0, 0, w, 0);
  horizGrad.addColorStop(0, pal.low);
  horizGrad.addColorStop(0.35, pal.mid);
  horizGrad.addColorStop(0.7, pal.high);
  horizGrad.addColorStop(1, pal.peak);

  const customPlugin = customVisualizers.find((p) => p.id === eqStyle);
  if (customPlugin) {
    try {
      ctx.save();
      customPlugin.draw(ctx, {
        width: w,
        height: h,
        bars: eqBars,
        peaks: eqPeaks,
        leftBars: eqLeftBars,
        rightBars: eqRightBars,
        wave: eqWave,
        accent,
        textColor,
        palette: pal,
      });
      ctx.restore();
    } catch (err) {
      console.warn(`Custom visualizer ${customPlugin.name} error:`, err);
    }
    ctx.globalAlpha = 1;
    return;
  }

  if (eqStyle !== "vu-ii") {
    // Subtle dark glass instrument depth
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "rgba(255, 255, 255, 0.03)");
    bgGrad.addColorStop(1, "rgba(0, 0, 0, 0.22)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
  }

  if (eqStyle === "spectrum") {
    // Subtle dB reference grid
    ctx.strokeStyle = pal.mid;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 1;
    for (let g = 1; g <= 3; g++) {
      const gy = Math.round((h / 4) * g) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let i = 0; i < count; i++) {
      const x = (i / (count - 1)) * w;
      const y = h - eqBars[i] * (h - 10) - 4;
      if (i === 0) ctx.lineTo(x, y);
      else {
        const prevX = ((i - 1) / (count - 1)) * w;
        const prevY = h - eqBars[i - 1] * (h - 10) - 4;
        const midX = (prevX + x) / 2;
        ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + y) / 2);
      }
    }
    ctx.lineTo(w, h - eqBars[count - 1] * (h - 10) - 4);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = horizGrad;
    ctx.globalAlpha = 0.28;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = (i / (count - 1)) * w;
      const y = h - eqBars[i] * (h - 10) - 4;
      if (i === 0) ctx.moveTo(x, y);
      else {
        const prevX = ((i - 1) / (count - 1)) * w;
        const prevY = h - eqBars[i - 1] * (h - 10) - 4;
        const midX = (prevX + x) / 2;
        ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + y) / 2);
      }
    }
    ctx.save();
    ctx.strokeStyle = horizGrad;
    ctx.shadowColor = pal.high;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.96;
    ctx.stroke();
    ctx.restore();
  } else if (eqStyle === "pixel") {
    const gapX = 5;
    const barW = (w - gapX * (count - 1)) / count;
    const rows = 9;
    const gapY = 2;
    const cellH = (h - gapY * (rows - 1)) / rows;
    for (let i = 0; i < count; i++) {
      const litRows = Math.max(1, Math.round(eqBars[i] * rows));
      const peakRow = Math.min(rows - 1, Math.round(eqPeaks[i] * (rows - 1)));
      const x = i * (barW + gapX);
      for (let r = 0; r < rows; r++) {
        const y = h - (r + 1) * cellH - r * gapY;
        const isLit = r < litRows;
        const isPeak = r === peakRow;
        ctx.fillStyle = r >= rows - 2 ? pal.high : r >= Math.floor(rows / 2) ? pal.mid : pal.low;
        ctx.globalAlpha = isLit ? 0.94 : isPeak ? 0.86 : 0.1;
        ctx.fillRect(x, y, barW, cellH);
        if (isLit) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
          ctx.globalAlpha = 1;
          ctx.fillRect(x, y, barW, 1);
        }
      }
    }
  } else if (eqStyle === "stereo") {
    // True 2-Channel Left / Right Dual Visualizer
    const chCount = eqLeftBars.length;
    const midX = w / 2;
    const halfW = midX - 10;
    const gap = 4;
    const barW = (halfW - gap * (chCount - 1)) / chCount;

    ctx.strokeStyle = pal.mid;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, 4);
    ctx.lineTo(midX, h - 4);
    ctx.stroke();

    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.fillStyle = pal.high;
    ctx.globalAlpha = 0.7;
    ctx.fillText("L", 4, 10);
    ctx.fillText("R", w - 11, 10);

    for (let i = 0; i < chCount; i++) {
      const lh = Math.max(4, eqLeftBars[i] * (h - 10));
      const lx = midX - 8 - (i + 1) * barW - i * gap;
      ctx.fillStyle = vertGrad;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(lx, h - lh, barW, lh, 3);
      ctx.fill();
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(lx, Math.max(2, h - lh - 3), barW, 2);

      const rh = Math.max(4, eqRightBars[i] * (h - 10));
      const rx = midX + 8 + i * (barW + gap);
      ctx.fillStyle = vertGrad;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(rx, h - rh, barW, rh, 3);
      ctx.fill();
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(rx, Math.max(2, h - rh - 3), barW, 2);
    }
  } else if (eqStyle === "stereohoriz" || eqStyle === "stereohorizin") {
    // True 2-Channel Left / Right Horizontal Dual Visualizer (center-out or out-to-in)
    const inward = eqStyle === "stereohorizin";
    const chCount = eqLeftBars.length;
    const midX = w / 2;
    const padY = 4;
    const gap = 1.5;
    const barH = Math.max(2, (h - padY * 2 - gap * (chCount - 1)) / chCount);
    const maxHalfW = midX - 10;

    const leftGrad = inward
      ? ctx.createLinearGradient(0, 0, midX, 0)
      : ctx.createLinearGradient(midX, 0, 0, 0);
    leftGrad.addColorStop(0, pal.low);
    leftGrad.addColorStop(0.4, pal.mid);
    leftGrad.addColorStop(0.75, pal.high);
    leftGrad.addColorStop(1, pal.peak);

    const rightGrad = inward
      ? ctx.createLinearGradient(w, 0, midX, 0)
      : ctx.createLinearGradient(midX, 0, w, 0);
    rightGrad.addColorStop(0, pal.low);
    rightGrad.addColorStop(0.4, pal.mid);
    rightGrad.addColorStop(0.75, pal.high);
    rightGrad.addColorStop(1, pal.peak);

    ctx.strokeStyle = pal.mid;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, 4);
    ctx.lineTo(midX, h - 4);
    ctx.stroke();

    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.fillStyle = pal.high;
    ctx.globalAlpha = 0.7;
    if (inward) {
      ctx.fillText("L", midX - 14, 10);
      ctx.fillText("R", midX + 6, 10);
    } else {
      ctx.fillText("L", 4, 10);
      ctx.fillText("R", w - 11, 10);
    }

    const radius = Math.min(2, barH / 2);
    for (let i = 0; i < chCount; i++) {
      const y = padY + i * (barH + gap);

      const lw = Math.max(4, eqLeftBars[i] * maxHalfW);
      const lx = inward ? 4 : midX - 6 - lw;
      ctx.fillStyle = leftGrad;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(lx, y, lw, barH, radius);
      ctx.fill();
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(inward ? Math.min(midX - 6, lx + lw + 2) : Math.max(2, lx - 3), y, 2, barH);

      const rw = Math.max(4, eqRightBars[i] * maxHalfW);
      const rx = inward ? w - 4 - rw : midX + 6;
      ctx.fillStyle = rightGrad;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(rx, y, rw, barH, radius);
      ctx.fill();
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(inward ? Math.max(midX + 4, rx - 4) : Math.min(w - 3, rx + rw + 2), y, 2, barH);
    }
  } else if (eqStyle === "oscilloscope") {
    // CRT graticule grid + center crosshairs
    ctx.strokeStyle = pal.mid;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1;
    for (let gx = 1; gx < 8; gx++) {
      const px = Math.round((w / 8) * gx) + 0.5;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }
    for (let gy = 1; gy < 4; gy++) {
      const py = Math.round((h / 4) * gy) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < eqWave.length; i++) {
      const x = (i / (eqWave.length - 1)) * w;
      const y = h / 2 + eqWave[i] * (h * 0.44);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.save();
    ctx.strokeStyle = horizGrad;
    ctx.shadowColor = pal.high;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.98;
    ctx.stroke();
    ctx.restore();
  } else if (eqStyle === "mirror") {
    const gap = 5;
    const barW = (w - gap * (count - 1)) / count;
    const cy = h / 2;
    ctx.strokeStyle = pal.mid;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.stroke();

    for (let i = 0; i < count; i++) {
      const halfH = Math.max(2, eqBars[i] * (cy - 4));
      const peakH = Math.max(halfH, eqPeaks[i] * (cy - 4));
      const x = i * (barW + gap);
      ctx.fillStyle = vertGrad;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.roundRect(x, cy - halfH, barW, halfH * 2, 3);
      ctx.fill();

      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x, cy - peakH - 2, barW, 1.8);
      ctx.fillRect(x, cy + peakH + 0.5, barW, 1.8);
    }
  } else if (eqStyle === "wavefill") {
    const cy = h / 2;
    ctx.strokeStyle = pal.mid;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, cy);
    for (let i = 0; i < eqWave.length; i++) {
      const x = (i / (eqWave.length - 1)) * w;
      const amp = Math.abs(eqWave[i]) * (cy - 4);
      ctx.lineTo(x, cy - amp);
    }
    for (let i = eqWave.length - 1; i >= 0; i--) {
      const x = (i / (eqWave.length - 1)) * w;
      const amp = Math.abs(eqWave[i]) * (cy - 4);
      ctx.lineTo(x, cy + amp);
    }
    ctx.closePath();
    ctx.fillStyle = vertGrad;
    ctx.globalAlpha = 0.42;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < eqWave.length; i++) {
      const x = (i / (eqWave.length - 1)) * w;
      const y = cy + eqWave[i] * (cy - 4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.save();
    ctx.strokeStyle = horizGrad;
    ctx.shadowColor = pal.high;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.96;
    ctx.stroke();
    ctx.restore();
  } else if (eqStyle === "matrix") {
    ctx.fillStyle = "#020803";
    ctx.fillRect(0, 0, w, h);

    const cols = Math.min(matrixDrops.length, Math.max(16, Math.floor(w / 14)));
    const colW = w / cols;
    const stepY = Math.max(9, Math.min(13, Math.round(h / 9)));
    const rows = Math.max(4, Math.ceil(h / stepY));
    ctx.font = `bold ${stepY - 1}px monospace`;
    ctx.textAlign = "center";

    for (let c = 0; c < cols; c++) {
      const barIdx = Math.min(count - 1, Math.floor((c / cols) * count));
      const energy = isPlaying ? eqBars[barIdx] : 0.06;
      const drop = matrixDrops[c];
      drop.y = (drop.y + (0.003 + energy * 0.014) * drop.speed) % 1.35;

      const headRow = Math.floor(drop.y * rows);
      const tailLen = Math.max(3, Math.round(3 + energy * 7));
      const x = c * colW + colW * 0.5;

      for (let t = 0; t < tailLen; t++) {
        const r = headRow - t;
        if (r < 0 || r >= rows) continue;
        const gy = (r + 0.85) * stepY;
        const gIdx = Math.abs(drop.seed + r * 7 + (isPlaying ? Math.floor(performance.now() / 220) : 0)) % MATRIX_GLYPHS.length;
        const ch = MATRIX_GLYPHS[gIdx];
        if (t === 0) {
          ctx.fillStyle = "#E8FFE8";
          ctx.shadowColor = "#00FF41";
          ctx.shadowBlur = 8;
          ctx.globalAlpha = 0.95;
        } else {
          ctx.fillStyle = "#00FF41";
          ctx.shadowBlur = 0;
          ctx.globalAlpha = Math.max(0.08, (1 - t / tailLen) * (0.45 + energy * 0.55));
        }
        ctx.fillText(ch, x, gy);
      }
    }
    ctx.shadowBlur = 0;
    ctx.textAlign = "left";
  } else if (eqStyle === "vu") {
    const segs = 22;
    const gap = 3;
    const labelW = 16;
    const meterW = w - labelW - 6;
    const segW = (meterW - gap * (segs - 1)) / segs;
    const rowH = Math.max(8, (h - 18) / 2);

    const avgL = eqLeftBars.reduce((a, b) => a + b, 0) / eqLeftBars.length;
    const avgR = eqRightBars.reduce((a, b) => a + b, 0) / eqRightBars.length;
    const peakLIdx = Math.min(segs - 1, Math.round(Math.min(1, Math.max(...eqLeftBars) * 1.2) * (segs - 1)));
    const peakRIdx = Math.min(segs - 1, Math.round(Math.min(1, Math.max(...eqRightBars) * 1.2) * (segs - 1)));
    const litL = isPlaying ? Math.max(1, Math.round(Math.min(1, avgL * 1.4) * segs)) : 0;
    const litR = isPlaying ? Math.max(1, Math.round(Math.min(1, avgR * 1.4) * segs)) : 0;

    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.fillStyle = pal.high;
    ctx.globalAlpha = 0.85;
    ctx.fillText("L", 2, 6 + rowH * 0.65);
    ctx.fillText("R", 2, 12 + rowH * 1.65);

    ctx.save();
    for (let s = 0; s < segs; s++) {
      const x = labelW + s * (segW + gap);
      const color = s >= segs - 4 ? pal.high : s >= Math.floor(segs * 0.55) ? pal.mid : pal.low;
      const onL = s < litL || (isPlaying && s === peakLIdx);
      const onR = s < litR || (isPlaying && s === peakRIdx);

      ctx.fillStyle = color;
      ctx.shadowColor = onL ? color : "transparent";
      ctx.shadowBlur = onL ? 5 : 0;
      ctx.globalAlpha = onL ? 0.95 : 0.12;
      ctx.beginPath();
      ctx.roundRect(x, 6, segW, rowH - 4, 2);
      ctx.fill();

      ctx.shadowColor = onR ? color : "transparent";
      ctx.shadowBlur = onR ? 5 : 0;
      ctx.globalAlpha = onR ? 0.95 : 0.12;
      ctx.beginPath();
      ctx.roundRect(x, 10 + rowH, segW, rowH - 4, 2);
      ctx.fill();
    }
    ctx.restore();

    if (h >= 46) {
      ctx.font = "7.5px monospace";
      ctx.fillStyle = pal.high;
      ctx.globalAlpha = 0.55;
      ["-20", "-10", "-5", "0", "+3 dB"].forEach((lbl, idx, arr) => {
        const tx = labelW + (idx / (arr.length - 1)) * (meterW - 22);
        ctx.fillText(lbl, tx, h - 2);
      });
    }
  } else if (eqStyle === "vu-ii") {
    const padX = Math.max(8, Math.round(w * 0.025));
    const barX = padX + 22;
    const barW = Math.max(40, w - barX - padX);
    const segs = 24;
    const gap = Math.max(2, Math.round(barW * 0.008));
    const segW = Math.max(3, (barW - gap * (segs - 1)) / segs);
    const headerH = Math.max(12, Math.round(h * 0.19));
    const scaleH = Math.max(12, Math.round(h * 0.18));
    const barH = Math.max(6, Math.floor((h - headerH - scaleH - 12) / 2));
    const yL = headerH + 2;
    const yScale = yL + barH + Math.round(scaleH * 0.72);
    const yR = yL + barH + scaleH + 2;

    const avgL = eqLeftBars.reduce((a, b) => a + b, 0) / eqLeftBars.length;
    const avgR = eqRightBars.reduce((a, b) => a + b, 0) / eqRightBars.length;
    const peakLVal = Math.max(...eqLeftBars);
    const peakRVal = Math.max(...eqRightBars);
    const lvlL = isPlaying ? Math.min(1, avgL * 1.55) : 0;
    const lvlR = isPlaying ? Math.min(1, avgR * 1.55) : 0;
    const litL = Math.round(lvlL * segs);
    const litR = Math.round(lvlR * segs);
    const pIdxL = isPlaying ? Math.min(segs - 1, Math.max(litL - 1, Math.round(Math.min(1, peakLVal * 1.3) * segs) - 1)) : -1;
    const pIdxR = isPlaying ? Math.min(segs - 1, Math.max(litR - 1, Math.round(Math.min(1, peakRVal * 1.3) * segs) - 1)) : -1;

    ctx.fillStyle = "#040912";
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 4);
    ctx.fill();

    const headerFontPx = Math.max(8, Math.min(11, Math.round(h * 0.11)));
    ctx.font = `bold ${headerFontPx}px monospace`;
    ctx.fillStyle = "rgba(125, 211, 252, 0.9)";
    ctx.fillText("FLUOROSCAN", padX, headerH - 3);
    ctx.fillStyle = "rgba(56, 189, 248, 0.75)";
    const rightTitle = "POWER METER";
    const rtW = ctx.measureText(rightTitle).width;
    ctx.fillText(rightTitle, w - padX - rtW, headerH - 3);

    const chFontPx = Math.max(9, Math.min(12, Math.round(barH * 0.78)));
    ctx.font = `bold ${chFontPx}px monospace`;
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("L", padX + 4, yL + barH * 0.78);
    ctx.fillText("R", padX + 4, yR + barH * 0.78);

    for (let i = 0; i < segs; i++) {
      const x = barX + i * (segW + gap);
      const isPeakZone = i >= segs - 4;
      const litColor = isPeakZone ? "#38bdf8" : "#7dd3fc";
      const glowColor = isPeakZone ? "#0ea5e9" : "#38bdf8";

      const onL = i < litL || i === pIdxL;
      ctx.fillStyle = onL ? litColor : "rgba(56, 189, 248, 0.12)";
      ctx.shadowColor = onL ? glowColor : "transparent";
      ctx.shadowBlur = onL ? 6 : 0;
      ctx.fillRect(x, yL, segW, barH);

      const onR = i < litR || i === pIdxR;
      ctx.fillStyle = onR ? litColor : "rgba(56, 189, 248, 0.12)";
      ctx.shadowColor = onR ? glowColor : "transparent";
      ctx.shadowBlur = onR ? 6 : 0;
      ctx.fillRect(x, yR, segW, barH);
    }
    ctx.shadowBlur = 0;

    const scaleFontPx = Math.max(7.5, Math.min(10, Math.round(scaleH * 0.68)));
    ctx.font = `${scaleFontPx}px monospace`;
    ctx.fillStyle = "rgba(125, 211, 252, 0.8)";
    ctx.fillText("W(8Ω)", padX, yScale);
    const marks = ["0.001", "0.01", "0.1", "1", "10", "60"];
    marks.forEach((m, idx) => {
      const startOffset = barX + 16;
      const mx = startOffset + (idx / (marks.length - 1)) * (barW - 34);
      ctx.fillText(m, mx, yScale);
    });
  } else if (eqStyle === "segmented") {
    const gapX = 4;
    const barW = (w - gapX * (count - 1)) / count;
    const segH = 4;
    const segGap = 2;
    const maxSegs = Math.floor((h - 4) / (segH + segGap));
    for (let i = 0; i < count; i++) {
      const lit = Math.max(1, Math.round(eqBars[i] * maxSegs));
      const x = i * (barW + gapX);
      for (let s = 0; s < maxSegs; s++) {
        const y = h - 2 - (s + 1) * segH - s * segGap;
        ctx.fillStyle = s >= maxSegs - 2 ? pal.peak : s >= Math.floor(maxSegs * 0.55) ? pal.high : pal.mid;
        ctx.globalAlpha = s < lit ? 0.92 : 0.08;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, segH, 1.5);
        ctx.fill();
      }
      const peakY = Math.max(2, h - eqPeaks[i] * (h - 6) - 3);
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(x, peakY, barW, 2);
    }
  } else if (eqStyle === "floatingbars") {
    const gap = 5;
    const barW = (w - gap * (count - 1)) / count;
    for (let i = 0; i < count; i++) {
      const x = i * (barW + gap);
      const peakY = Math.max(3, h - eqPeaks[i] * (h - 10) - 2);
      const barH = Math.max(6, eqBars[i] * (h - 14) * 0.68);
      const y = Math.min(h - barH - 4, peakY + 4);

      // Vertical slider rail behind each floating bar
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.globalAlpha = 1;
      ctx.fillRect(x + barW * 0.42, 3, Math.max(1.5, barW * 0.16), h - 6);

      ctx.fillStyle = vertGrad;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 3);
      ctx.fill();

      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.roundRect(x, peakY, barW, 2.5, 1.25);
      ctx.fill();
    }
  } else if (eqStyle === "dualbars") {
    const chCount = eqLeftBars.length;
    const groupGap = 5;
    const innerGap = 2;
    const groupW = (w - groupGap * (chCount - 1)) / chCount;
    const barW = Math.max(2, (groupW - innerGap) / 2);
    for (let i = 0; i < chCount; i++) {
      const gx = i * (groupW + groupGap);
      const lh = Math.max(4, eqLeftBars[i] * (h - 10));
      const rh = Math.max(4, eqRightBars[i] * (h - 10));

      ctx.fillStyle = vertGrad;
      ctx.globalAlpha = 0.94;
      ctx.beginPath();
      ctx.roundRect(gx, h - lh, barW, lh, 2.5);
      ctx.fill();
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(gx, Math.max(2, h - lh - 3), barW, 2);

      ctx.fillStyle = pal.high;
      ctx.globalAlpha = 0.74;
      ctx.beginPath();
      ctx.roundRect(gx + barW + innerGap, h - rh, barW, rh, 2.5);
      ctx.fill();
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(gx + barW + innerGap, Math.max(2, h - rh - 3), barW, 2);
    }
  } else if (eqStyle === "sharpbars") {
    const cols = 18;
    const gap = 5;
    const barW = (w - gap * (cols - 1)) / cols;
    for (let i = 0; i < cols; i++) {
      const idx = Math.min(count - 1, Math.floor((i / cols) * count));
      const barH = Math.max(4, eqBars[idx] * (h - 6));
      const x = i * (barW + gap);
      const y = h - barH;

      ctx.fillStyle = vertGrad;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(x, y, barW, barH);

      // Subtle vertical edge highlight
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x, y, Math.max(1.5, barW * 0.14), barH);

      // Crisp flat top cap
      ctx.fillStyle = pal.peak;
      ctx.globalAlpha = 0.95;
      ctx.fillRect(x, y, barW, 2.5);
    }
  } else if (eqStyle === "reflectedrainbow" || eqStyle === "studioled") {
    const isStudio = eqStyle === "studioled";
    const cols = isStudio ? 20 : count;
    const gapX = isStudio ? 5 : 4;
    const barW = (w - gapX * (cols - 1)) / cols;
    const horizonY = Math.round(h * 0.68);
    const segH = 3;
    const segGap = 1.5;
    const mainRows = Math.max(4, Math.floor((horizonY - 4) / (segH + segGap)));
    const reflRows = Math.max(2, Math.floor((h - horizonY - 3) / (segH + segGap)));

    const cellColor = (colIdx, rowIdx, totalRows) => {
      if (isStudio) {
        const ratio = rowIdx / Math.max(1, totalRows - 1);
        if (ratio >= 0.8) return "#ef4444";
        if (ratio >= 0.56) return "#eab308";
        return "#22c55e";
      }
      const hue = Math.round((colIdx / cols) * 320);
      return `hsl(${hue}, 90%, 56%)`;
    };

    // Subtle horizon line
    ctx.strokeStyle = isStudio ? "rgba(34, 197, 94, 0.28)" : "rgba(255, 255, 255, 0.22)";
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();

    for (let i = 0; i < cols; i++) {
      const idx = Math.min(count - 1, Math.floor((i / cols) * count));
      const val = eqBars[idx];
      const lit = Math.max(1, Math.round(val * mainRows));
      const peakRow = Math.min(mainRows - 1, Math.round(eqPeaks[idx] * (mainRows - 1)));
      const x = i * (barW + gapX);

      // Vertical light-beam glow trail for rainbow mode
      if (!isStudio && val > 0.08) {
        const beamH = Math.min(horizonY - 2, lit * (segH + segGap) + 14);
        const hue = Math.round((i / cols) * 320);
        const beamGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY - beamH);
        beamGrad.addColorStop(0, `hsla(${hue}, 95%, 60%, 0.26)`);
        beamGrad.addColorStop(1, `hsla(${hue}, 95%, 60%, 0)`);
        ctx.fillStyle = beamGrad;
        ctx.globalAlpha = 1;
        ctx.fillRect(x - 1, horizonY - beamH, barW + 2, beamH);
      }

      // Main upward LED segments + dim background matrix
      for (let r = 0; r < mainRows; r++) {
        const y = horizonY - 2 - (r + 1) * segH - r * segGap;
        ctx.fillStyle = cellColor(i, r, mainRows);
        ctx.globalAlpha = r < lit ? 0.94 : r === peakRow ? 0.88 : 0.08;
        ctx.fillRect(x, y, barW, segH);
      }

      // Faded floor reflection below horizon
      const reflLit = Math.min(reflRows, Math.ceil(lit * 0.6));
      for (let r = 0; r < reflLit; r++) {
        const y = horizonY + 2 + r * (segH + segGap);
        ctx.fillStyle = cellColor(i, r, mainRows);
        ctx.globalAlpha = Math.max(0.03, 0.24 * (1 - r / Math.max(1, reflRows)));
        ctx.fillRect(x, y, barW, segH);
      }
    }
  } else if (eqStyle === "neonhorizon") {
    const lines = 56;
    const stepW = w / lines;
    const horizonY = Math.round(h * 0.68);
    const horizonGrad = ctx.createLinearGradient(0, 0, w, 0);
    horizonGrad.addColorStop(0, "#fbbf24");
    horizonGrad.addColorStop(0.25, "#f43f5e");
    horizonGrad.addColorStop(0.55, "#a855f7");
    horizonGrad.addColorStop(0.8, "#06b6d4");
    horizonGrad.addColorStop(1, "#3b82f6");

    // Glowing horizon line
    ctx.save();
    ctx.strokeStyle = horizonGrad;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < lines; i++) {
      const pos = (i / (lines - 1)) * (count - 1);
      const lo = Math.floor(pos);
      const hi = Math.min(count - 1, lo + 1);
      const frac = pos - lo;
      const val = eqBars[lo] * (1 - frac) + eqBars[hi] * frac;
      const x = i * stepW + stepW * 0.5;
      const lineH = Math.max(2, val * (horizonY - 4));
      const reflH = Math.max(1, lineH * 0.42);

      // Soft vertical glow
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.moveTo(x, horizonY);
      ctx.lineTo(x, horizonY - lineH);
      ctx.stroke();

      // Crisp needle line
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.94;
      ctx.beginPath();
      ctx.moveTo(x, horizonY);
      ctx.lineTo(x, horizonY - lineH);
      ctx.stroke();

      // Floor reflection
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(x, horizonY + 1);
      ctx.lineTo(x, Math.min(h - 1, horizonY + 1 + reflH));
      ctx.stroke();
    }
  } else if (eqStyle === "neonglowmirror") {
    const gap = 5;
    const barW = (w - gap * (count - 1)) / count;
    const cy = h / 2;
    ctx.save();
    ctx.shadowBlur = 10;
    for (let i = 0; i < count; i++) {
      const halfH = Math.max(2, eqBars[i] * (cy - 4));
      const x = i * (barW + gap);
      const hue = Math.round(220 + (i / (count - 1)) * 195) % 360;
      const color = `hsl(${hue}, 94%, 58%)`;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(x, cy - halfH, barW, halfH * 2);
    }
    ctx.restore();
  } else if (eqStyle === "waterfall") {
    const drawHorizon = (vals, color, alpha, flip) => {
      const cy = h / 2;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      for (let i = 0; i < vals.length; i++) {
        const x = (i / (vals.length - 1)) * w;
        const y = flip ? cy + vals[i] * (cy - 4) : cy - vals[i] * (cy - 4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, cy);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha * 0.35;
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < vals.length; i++) {
        const x = (i / (vals.length - 1)) * w;
        const y = flip ? cy + vals[i] * (cy - 4) : cy - vals[i] * (cy - 4);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = alpha;
      ctx.stroke();
    };
    drawHorizon(eqLeftBars, pal.mid, 0.92, false);
    drawHorizon(eqRightBars, pal.high, 0.85, true);
  } else {
    ctx.strokeStyle = textColor || pal.mid;
    ctx.globalAlpha = 0.1;
    ctx.lineWidth = 1;
    for (let g = 1; g <= 3; g++) {
      const gy = (h / 4) * g;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Parse accent hue so the remaining bars avoid it and span a rich multi-color spectrum
    let baseHue = 0;
    const hexMatch = /^#?([0-9a-f]{6})$/i.exec(accent.trim());
    if (hexMatch) {
      const num = parseInt(hexMatch[1], 16);
      const r = ((num >> 16) & 255) / 255;
      const g = ((num >> 8) & 255) / 255;
      const b = (num & 255) / 255;
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      if (mx !== mn) {
        const d = mx - mn;
        if (mx === r) baseHue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        else if (mx === g) baseHue = ((b - r) / d + 2) * 60;
        else baseHue = ((r - g) / d + 4) * 60;
      }
    }

    const gap = 5;
    const barW = (w - gap * (count - 1)) / count;
    for (let i = 0; i < count; i++) {
      const barH = Math.max(4, eqBars[i] * (h - 8));
      const x = i * (barW + gap);
      const y = h - barH;

      let barFill;
      let peakFill;
      if (i < 2) {
        // Limit accent color to at most 2 bars
        barFill = accent;
        peakFill = accent;
      } else {
        const t = (i - 2) / Math.max(1, count - 3);
        const hue = Math.round((baseHue + 45 + t * 270) % 360);
        const topHue = (hue + 14) % 360;
        const barGrad = ctx.createLinearGradient(0, h, 0, y);
        barGrad.addColorStop(0, `hsl(${hue}, 84%, 52%)`);
        barGrad.addColorStop(1, `hsl(${topHue}, 92%, 66%)`);
        barFill = barGrad;
        peakFill = `hsl(${topHue}, 94%, 75%)`;
      }

      ctx.fillStyle = barFill;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 3);
      ctx.fill();

      const peakY = Math.max(2, h - eqPeaks[i] * (h - 8) - 3);
      ctx.fillStyle = peakFill;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(x, peakY, barW, 2);
    }

    if (h >= 64) {
      ctx.font = "7.5px monospace";
      ctx.fillStyle = textColor || pal.mid;
      ctx.globalAlpha = 0.45;
      ["31Hz", "125", "500", "2k", "8k", "16k"].forEach((freq, idx, arr) => {
        const fx = 4 + (idx / (arr.length - 1)) * (w - 30);
        ctx.fillText(freq, fx, h - 2);
      });
    }
  }

  // Subtle hardware VFD/CRT scanline & glass sheen
  ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
  ctx.globalAlpha = 1;
  for (let sy = 1; sy < h; sy += 3) {
    ctx.fillRect(0, sy, w, 1);
  }
  ctx.globalAlpha = 1;
}

function getEqSensitivityGain() {
  return eqSensitivity <= 5
    ? 0.35 + (eqSensitivity - 1) * (0.65 / 4)
    : 1.0 + (eqSensitivity - 5) * (1.4 / 5);
}

function syncEqSensitivityUI() {
  const slider = $("eq-sensitivity-slider");
  const label = $("eq-sensitivity-val");
  if (!slider || !label) return;
  slider.value = String(eqSensitivity);
  label.textContent = String(eqSensitivity);
  syncSliderVars(slider);
}

$("eq-sensitivity-slider")?.addEventListener("input", (e) => {
  const val = Math.max(1, Math.min(10, Math.round(Number(e.target.value) || 5)));
  eqSensitivity = val;
  syncEqSensitivityUI();
  try {
    localStorage.setItem("eq-sensitivity", String(val));
  } catch { }
});

function drawAnalogVuMeter(canvas, level, inkColor, needleColor) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h - 2;
  const rx = Math.round(w * 0.365);
  const ry = h - 38;
  const startAng = Math.PI * 1.2;
  const endAng = Math.PI * 1.8;
  const span = endAng - startAng;

  // Top-left & top-right VU labels + Peak LED
  ctx.font = "bold 13px Segoe UI, sans-serif";
  ctx.fillStyle = inkColor;
  ctx.globalAlpha = 0.78;
  ctx.textAlign = "left";
  ctx.fillText("VU", 18, 22);
  ctx.fillStyle = "#dc2626";
  ctx.textAlign = "right";
  ctx.fillText("VU", w - 38, 22);

  const clamped = Math.max(0, Math.min(1, level));
  const isPeak = clamped > 0.78;
  ctx.beginPath();
  ctx.arc(w - 20, 18, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = isPeak ? "#ef4444" : "rgba(120, 120, 120, 0.28)";
  ctx.globalAlpha = 1;
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Main arc (-20 to 0 dB) & red overload arc (0 to +3 dB)
  const zeroRatio = 0.72;
  const zeroAng = startAng + span * zeroRatio;

  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, startAng, zeroAng);
  ctx.stroke();

  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 3.5;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, zeroAng, endAng);
  ctx.stroke();

  // dB scale ticks and numbers (-20, -10, -7, -5, -3, -2, -1, 0, +1, +2, +3)
  const dbMarks = [
    { r: 0.0, label: "-20", red: false },
    { r: 0.14, label: "-10", red: false },
    { r: 0.26, label: "-7", red: false },
    { r: 0.36, label: "-5", red: false },
    { r: 0.48, label: "-3", red: false },
    { r: 0.56, label: "-2", red: false },
    { r: 0.64, label: "-1", red: false },
    { r: 0.72, label: "0", red: false },
    { r: 0.81, label: "+1", red: true },
    { r: 0.90, label: "+2", red: true },
    { r: 1.0, label: "+3", red: true },
  ];

  ctx.font = "bold 11.5px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  dbMarks.forEach((m) => {
    const a = startAng + span * m.r;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    ctx.strokeStyle = m.red ? "#dc2626" : inkColor;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(cx + cosA * rx, cy + sinA * ry);
    ctx.lineTo(cx + cosA * (rx + 10), cy + sinA * (ry + 8));
    ctx.stroke();

    ctx.fillStyle = m.red ? "#dc2626" : inkColor;
    ctx.fillText(m.label, cx + cosA * (rx + 22), cy + sinA * (ry + 18));
  });

  // Inner percentage dots & labels (0, 20, 40, 60, 80, 100)
  const pctMarks = [
    { r: 0.0, label: "0" },
    { r: 0.18, label: "20" },
    { r: 0.32, label: "40" },
    { r: 0.45, label: "60" },
    { r: 0.58, label: "80" },
    { r: 0.72, label: "100" },
  ];
  ctx.font = "700 10px Segoe UI, sans-serif";
  pctMarks.forEach((p) => {
    const a = startAng + span * p.r;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    ctx.fillStyle = inkColor;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(cx + cosA * (rx - 7), cy + sinA * (ry - 6), 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(p.label, cx + cosA * (rx - 19), cy + sinA * (ry - 15));
  });

  // Swinging needle from exact center (cx, cy) of the bottom half-circle pivot cap
  const needleAng = startAng + span * clamped;
  ctx.strokeStyle = needleColor;
  ctx.lineWidth = 2.6;
  ctx.globalAlpha = 0.96;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needleAng) * (rx + 10), cy + Math.sin(needleAng) * (ry + 8));
  ctx.stroke();

  ctx.fillStyle = inkColor;
  ctx.globalAlpha = 0.94;
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, Math.PI, 0);
  ctx.fill();
}

let cachedEqTheme = null;
let cachedEqThemeAt = 0;

function getEqThemeColors() {
  const now = performance.now();
  if (cachedEqTheme && now - cachedEqThemeAt < 500) return cachedEqTheme;
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue("--accent").trim() || "#ff5a4e";
  const textColor = styles.getPropertyValue("--text-primary").trim() || "#ffffff";
  const unit = document.querySelector(".stereo-unit");
  const uStyles = unit ? getComputedStyle(unit) : styles;
  const vfdAccent = uStyles.getPropertyValue("--stereo-vfd-accent").trim() || textColor;
  const vuInk = uStyles.getPropertyValue("--stereo-vu-ink").trim() || "#222222";
  const vuNeedle = accent || uStyles.getPropertyValue("--stereo-vu-needle").trim() || "#dc2626";
  cachedEqTheme = { accent, textColor, vfdAccent, vuInk, vuNeedle };
  cachedEqThemeAt = now;
  return cachedEqTheme;
}

function drawMiniEq() {
  if (!miniEqOpen && !desktopEqOpen && !isStereoMode) {
    miniEqRaf = null;
    return;
  }
  const { accent, textColor, vfdAccent, vuInk, vuNeedle } = getEqThemeColors();
  const count = eqBars.length;
  const gain = getEqSensitivityGain();

  for (let i = 0; i < count; i++) {
    const raw = (eqTargets[i] || 0.04) * gain;
    const target = isPlaying ? Math.min(1, Math.max(0.04, raw)) : 0.04;
    const speed = target > eqBars[i] ? 0.45 : 0.18;
    eqBars[i] += (target - eqBars[i]) * speed;
    if (eqBars[i] > eqPeaks[i]) eqPeaks[i] = eqBars[i];
    else eqPeaks[i] = Math.max(eqBars[i], eqPeaks[i] - 0.015);
  }
  for (let i = 0; i < eqLeftBars.length; i++) {
    const lt = isPlaying ? Math.min(1, Math.max(0.04, (eqLeftTargets[i] || 0.04) * gain)) : 0.04;
    const rt = isPlaying ? Math.min(1, Math.max(0.04, (eqRightTargets[i] || 0.04) * gain)) : 0.04;
    eqLeftBars[i] += (lt - eqLeftBars[i]) * (lt > eqLeftBars[i] ? 0.45 : 0.18);
    eqRightBars[i] += (rt - eqRightBars[i]) * (rt > eqRightBars[i] ? 0.45 : 0.18);
  }
  for (let i = 0; i < eqWave.length; i++) {
    const wt = isPlaying ? Math.max(-1, Math.min(1, (eqWaveTargets[i] || 0) * gain)) : 0;
    eqWave[i] += (wt - eqWave[i]) * 0.5;
  }

  if (miniEqOpen) renderEqOnCanvas($("mini-eq-canvas"), accent, textColor);
  if (desktopEqOpen && !isMiniMode && !isStereoMode) renderEqOnCanvas($("desktop-eq-canvas"), accent, textColor);
  if (isStereoMode) {
    renderEqOnCanvas($("stereo-vfd-canvas"), accent, vfdAccent);
    const avgL = eqLeftBars.reduce((a, b) => a + b, 0) / eqLeftBars.length;
    const avgR = eqRightBars.reduce((a, b) => a + b, 0) / eqRightBars.length;
    drawAnalogVuMeter($("stereo-vu-left"), Math.min(1, avgL * 1.45), vuInk, vuNeedle);
    drawAnalogVuMeter($("stereo-vu-right"), Math.min(1, avgR * 1.45), vuInk, vuNeedle);
    drawAmpFluoroscanVfd($("stereo-amp-vfd"), stereoUxDesign === "silver-sa7800" ? "#38bdf8" : accent);
  }
  miniEqRaf = requestAnimationFrame(drawMiniEq);
}

function startMiniEq() {
  if (!miniEqRaf) miniEqRaf = requestAnimationFrame(drawMiniEq);
  if (!eqPollTimer) {
    eqPollTimer = setInterval(async () => {
      if ((!miniEqOpen && !desktopEqOpen && !isStereoMode) || !isPlaying) return;
      try {
        const data = await invoke("get_eq_data");
        if (data && Array.isArray(data.mono)) {
          for (let i = 0; i < eqTargets.length; i++) {
            eqTargets[i] = data.mono[i] ?? 0.04;
          }
        }
        if (data && Array.isArray(data.left)) {
          for (let i = 0; i < eqLeftTargets.length; i++) {
            eqLeftTargets[i] = data.left[i] ?? 0.04;
            eqRightTargets[i] = data.right?.[i] ?? 0.04;
          }
        }
        if (data && Array.isArray(data.waveform)) {
          for (let i = 0; i < eqWaveTargets.length; i++) {
            eqWaveTargets[i] = data.waveform[i] ?? 0;
          }
        }
      } catch { }
    }, 33);
  }
}

function stopMiniEq() {
  if (miniEqRaf) {
    cancelAnimationFrame(miniEqRaf);
    miniEqRaf = null;
  }
  if (eqPollTimer) {
    clearInterval(eqPollTimer);
    eqPollTimer = null;
  }
}

$("mini-eq-toggle").addEventListener("click", async () => {
  miniEqOpen = !miniEqOpen;
  $("mini-eq-toggle").setAttribute("aria-pressed", String(miniEqOpen));
  $("mini-eq-drawer").hidden = !miniEqOpen;
  await invoke("set_mini_eq_open", { open: miniEqOpen }).catch(() => { });
  if (miniEqOpen || desktopEqOpen) startMiniEq();
  else stopMiniEq();
});

$("desktop-eq-toggle").addEventListener("click", () => {
  desktopEqOpen = !desktopEqOpen;
  $("desktop-eq-toggle").setAttribute("aria-pressed", String(desktopEqOpen));
  $("desktop-eq-drawer").hidden = !desktopEqOpen;
  if (desktopEqOpen || miniEqOpen) startMiniEq();
  else stopMiniEq();
});

// Resizable Bottom Playback Bar
const detailDrawerEl = $("detail-drawer");
function applyBottomBarHeight(px) {
  bottomBarHeight = Math.max(110, Math.min(340, px));
  detailDrawerEl.style.setProperty("--bottom-bar-height", `${bottomBarHeight}px`);
}
let resizingBottom = false;
$("bottom-resizer").addEventListener("mousedown", (e) => {
  e.preventDefault();
  resizingBottom = true;
});
window.addEventListener("mousemove", (e) => {
  if (!resizingBottom) return;
  const newHeight = window.innerHeight - e.clientY;
  applyBottomBarHeight(newHeight);
});
window.addEventListener("mouseup", () => {
  if (!resizingBottom) return;
  resizingBottom = false;
  try {
    localStorage.setItem("bottom-bar-height", String(bottomBarHeight));
  } catch { }
});

$("mini-player-btn").addEventListener("click", () => setMiniMode(true));
$("mini-player-sidebar").addEventListener("click", () => setMiniMode(true));
$("stereo-player-btn")?.addEventListener("click", () => setStereoMode(true));
$("stereo-player-sidebar")?.addEventListener("click", () => setStereoMode(true));
$("stereo-to-desktop")?.addEventListener("click", () => setStereoMode(false));
$("stereo-to-settings")?.addEventListener("click", async () => {
  await setStereoMode(false);
  currentView = "Settings";
  renderAll();
});
$("stereo-to-mini")?.addEventListener("click", () => setMiniMode(true));
$("stereo-play")?.addEventListener("click", () => $("play-pause")?.click());
$("stereo-prev")?.addEventListener("click", () => $("previous")?.click());
$("stereo-next")?.addEventListener("click", () => $("next")?.click());
$("stereo-stop")?.addEventListener("click", async () => {
  await invoke("stop_audio").catch(() => { });
  isPlaying = false;
  isStopped = true;
  stopPolling();
  syncSeekUI(0, tracks[currentIndex]?.durationSecs || 0);
  updateNowPlayingUI();
});
$("stereo-shuffle")?.addEventListener("click", () => {
  $("shuffle")?.click();
  $("stereo-shuffle").classList.toggle("active", shuffleOn);
});
$("stereo-repeat")?.addEventListener("click", () => {
  $("repeat")?.click();
  $("stereo-repeat").classList.toggle("active", repeatMode !== "off");
});
$("stereo-seek")?.addEventListener("input", (e) => {
  const val = Number(e.target.value) || 0;
  invoke("seek_audio", { positionSecs: val }).catch(() => { });
  syncSeekUI(val, tracks[currentIndex]?.durationSecs);
});
$("stereo-volume")?.addEventListener("input", (e) => applyVolume(Number(e.target.value)));
let ejectModalTimer = null;
$("stereo-eject")?.addEventListener("click", () => {
  const dlg = $("stereo-eject-dialog");
  if (!dlg) return;
  if (!dlg.open) dlg.showModal();
  if (ejectModalTimer) clearTimeout(ejectModalTimer);
  ejectModalTimer = setTimeout(() => {
    if (dlg.open) dlg.close();
    ejectModalTimer = null;
  }, 4000);
});
$("stereo-eject-close")?.addEventListener("click", () => {
  if (ejectModalTimer) {
    clearTimeout(ejectModalTimer);
    ejectModalTimer = null;
  }
  $("stereo-eject-dialog")?.close();
});
$("mini-expand").addEventListener("click", () => setMiniMode(false));
$("mini-minimize").addEventListener("click", () => invoke("minimize_window").catch(() => { }));
$("mini-deck-power").addEventListener("click", togglePlayPause);

$("mini-player-shell").addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  if (e.target.closest("button, input, select, a")) return;
  invoke("start_drag").catch(() => { });
});
let stereoShowRemaining = false;
let stereoTapeOffset = 0;

$("stereo-tape-rst")?.addEventListener("click", () => {
  stereoTapeOffset = Math.floor(Number($("seek-slider")?.value || 0));
  if ($("stereo-tape-counter")) $("stereo-tape-counter").textContent = "0000";
});

$("stereo-rem-btn")?.addEventListener("click", (e) => {
  stereoShowRemaining = !stereoShowRemaining;
  e.currentTarget.classList.toggle("active", stereoShowRemaining);
  e.currentTarget.setAttribute("aria-pressed", String(stereoShowRemaining));
  syncTimeUI(Number($("seek-slider")?.value || 0));
});

$("stereo-mute-btn")?.addEventListener("click", () => {
  $("mute-btn")?.click();
});

$("stereo-dolby-btn")?.addEventListener("click", (e) => {
  const next = !e.currentTarget.classList.contains("active");
  e.currentTarget.classList.toggle("active", next);
  e.currentTarget.setAttribute("aria-pressed", String(next));
  // Subtle Dolby NR warm contour (gentle high-frequency roll-off + low warmth)
  dspEqGains[1] = next ? 2 : 0;
  dspEqGains[8] = next ? -2.5 : 0;
  dspEqGains[9] = next ? -3.5 : 0;
  if (next && !dspEqEnabled) {
    dspEqEnabled = true;
    if ($("dsp-eq-toggle")) $("dsp-eq-toggle").checked = true;
  }
  renderDspEqRack();
  applyDspEq();
});

$("stereo-player-shell")?.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  if (e.target.closest("button, input, select, a, label, .amp-knob")) return;
  invoke("start_drag").catch(() => { });
});

function drawAmpFluoroscanVfd(canvas, vfdColor = "#38bdf8") {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Smoked VFD glass background
  ctx.fillStyle = "#040912";
  ctx.fillRect(0, 0, w, h);

  // Subtle top header label
  ctx.font = "bold 8.5px monospace";
  ctx.fillStyle = vfdColor;
  ctx.globalAlpha = 0.85;
  ctx.fillText("AUDIOSNOB HI-FI", 10, 13);
  ctx.globalAlpha = isPlaying ? 0.95 : 0.48;
  const statusTxt = isPlaying ? "● STEREO" : "STANDBY";
  const stW = ctx.measureText(statusTxt).width;
  ctx.fillText(statusTxt, w - 10 - stW, 13);

  // Thin divider rule
  ctx.globalAlpha = 0.24;
  ctx.fillRect(10, 18, w - 20, 1);
  ctx.globalAlpha = 1;

  const track = currentIndex >= 0 && currentIndex < tracks.length ? tracks[currentIndex] : null;
  const artist = (track?.artist || "AUDIOSNOB").toUpperCase();
  const album = (track?.album || "").trim().toUpperCase();
  const title = (track?.title || "SELECT A TRACK").toUpperCase();
  const parts = album ? [artist, album, title] : [artist, title];
  const marqueeText = track
    ? `♫  ${parts.join("  |  ")}     |     `
    : "AUDIOSNOB HI-FI  |  READY     |     ";

  ctx.save();
  ctx.beginPath();
  ctx.rect(8, 22, w - 16, h - 26);
  ctx.clip();

  ctx.font = "bold 13px monospace";
  const textW = ctx.measureText(marqueeText).width;
  const speed = 34; // px/sec
  const offset = ((performance.now() / 1000) * speed) % textW;

  ctx.fillStyle = vfdColor;
  ctx.shadowColor = vfdColor;
  ctx.shadowBlur = 7;
  const yPos = 41;
  ctx.fillText(marqueeText, 10 - offset, yPos);
  ctx.fillText(marqueeText, 10 - offset + textW, yPos);
  ctx.restore();
}

(function initAmpControls() {
  let ampLoudness = false;
  let ampMuting = false;
  let ampPreMuteVol = 85;
  let ampBassDb = 0;
  let ampTrebleDb = 0;

  const setKnobDeg = (el, val, min, max) => {
    if (!el) return;
    const ratio = (val - min) / (max - min);
    const deg = -135 + ratio * 270;
    el.querySelector(".amp-knob-cap")?.style.setProperty("--knob-deg", `${deg.toFixed(1)}deg`);
    el.setAttribute("aria-valuenow", String(Math.round(val)));
  };

  const applyToneToEq = () => {
    const loudLow = ampLoudness ? 3.5 : 0;
    const loudHigh = ampLoudness ? 3.0 : 0;
    dspEqGains[0] = Math.max(-12, Math.min(12, ampBassDb + loudLow));
    dspEqGains[1] = Math.max(-12, Math.min(12, ampBassDb * 0.8 + loudLow * 0.7));
    dspEqGains[2] = Math.max(-12, Math.min(12, ampBassDb * 0.45));
    dspEqGains[7] = Math.max(-12, Math.min(12, ampTrebleDb * 0.5));
    dspEqGains[8] = Math.max(-12, Math.min(12, ampTrebleDb * 0.8 + loudHigh * 0.7));
    dspEqGains[9] = Math.max(-12, Math.min(12, ampTrebleDb + loudHigh));
    if (!dspEqEnabled && (ampLoudness || ampBassDb !== 0 || ampTrebleDb !== 0)) {
      dspEqEnabled = true;
      if ($("dsp-eq-toggle")) $("dsp-eq-toggle").checked = true;
      $("amp-sw-tone")?.classList.add("on");
    }
    renderDspEqRack();
    applyDspEq();
  };

  const bindRotaryKnob = (el, getVal, setVal, min, max, step = 1, onReset = null) => {
    if (!el) return;
    setKnobDeg(el, getVal(), min, max);
    el.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const startY = e.clientY;
      const startVal = getVal();
      const onMove = (ev) => {
        const dy = startY - ev.clientY;
        const next = Math.max(min, Math.min(max, startVal + (dy / 120) * (max - min)));
        const snapped = Math.round(next / step) * step;
        setVal(snapped);
        setKnobDeg(el, snapped, min, max);
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const dir = e.deltaY < 0 ? 1 : -1;
      const next = Math.max(min, Math.min(max, getVal() + dir * step * 2));
      setVal(next);
      setKnobDeg(el, next, min, max);
    }, { passive: false });
    if (onReset) {
      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        onReset();
        setKnobDeg(el, getVal(), min, max);
      });
    }
  };

  bindRotaryKnob(
    $("amp-knob-volume"),
    () => Number($("volume-slider")?.value || 85),
    (v) => {
      ampMuting = false;
      $("amp-sw-muting")?.classList.remove("on");
      applyVolume(v);
    },
    0,
    100,
    1
  );

  bindRotaryKnob(
    $("amp-knob-bass"),
    () => ampBassDb,
    (v) => {
      ampBassDb = v;
      if ($("amp-bass-val")) $("amp-bass-val").textContent = `${v > 0 ? "+" : ""}${v} dB`;
      applyToneToEq();
    },
    -12,
    12,
    1,
    () => {
      ampBassDb = 0;
      if ($("amp-bass-val")) $("amp-bass-val").textContent = "0 dB";
      applyToneToEq();
    }
  );

  bindRotaryKnob(
    $("amp-knob-treble"),
    () => ampTrebleDb,
    (v) => {
      ampTrebleDb = v;
      if ($("amp-treble-val")) $("amp-treble-val").textContent = `${v > 0 ? "+" : ""}${v} dB`;
      applyToneToEq();
    },
    -12,
    12,
    1,
    () => {
      ampTrebleDb = 0;
      if ($("amp-treble-val")) $("amp-treble-val").textContent = "0 dB";
      applyToneToEq();
    }
  );

  $("amp-sw-power")?.addEventListener("click", () => $("play-pause")?.click());

  $("amp-sw-loudness")?.addEventListener("click", (e) => {
    ampLoudness = !ampLoudness;
    e.currentTarget.classList.toggle("on", ampLoudness);
    e.currentTarget.setAttribute("aria-pressed", String(ampLoudness));
    applyToneToEq();
  });

  $("amp-sw-tone")?.addEventListener("click", (e) => {
    dspEqEnabled = !dspEqEnabled;
    e.currentTarget.classList.toggle("on", dspEqEnabled);
    e.currentTarget.setAttribute("aria-pressed", String(dspEqEnabled));
    if ($("dsp-eq-toggle")) $("dsp-eq-toggle").checked = dspEqEnabled;
    applyDspEq();
  });

  $("amp-sw-muting")?.addEventListener("click", (e) => {
    ampMuting = !ampMuting;
    e.currentTarget.classList.toggle("on", ampMuting);
    e.currentTarget.setAttribute("aria-pressed", String(ampMuting));
    if (ampMuting) {
      ampPreMuteVol = Number($("volume-slider")?.value || 85);
      applyVolume(Math.max(5, Math.round(ampPreMuteVol * 0.2)));
    } else {
      applyVolume(ampPreMuteVol);
    }
  });

  document.querySelectorAll(".amp-eq-fader").forEach((fader) => {
    const band = Number(fader.dataset.band);
    if (!Number.isFinite(band)) return;
    fader.addEventListener("input", () => {
      dspEqGains[band] = Number(fader.value) || 0;
      if (!dspEqEnabled) {
        dspEqEnabled = true;
        if ($("dsp-eq-toggle")) $("dsp-eq-toggle").checked = true;
        $("amp-sw-tone")?.classList.add("on");
      }
      renderDspEqRack();
      applyDspEq();
    });
    fader.addEventListener("dblclick", () => {
      fader.value = "0";
      dspEqGains[band] = 0;
      renderDspEqRack();
      applyDspEq();
    });
  });
})();

function setSidebarCollapsed(collapsed) {
  sidebarCollapsed = collapsed;
  document.body.classList.toggle("sidebar-collapsed", collapsed);
  const btn = $("sidebar-toggle");
  if (btn) btn.setAttribute("aria-expanded", String(!collapsed));
  try {
    localStorage.setItem("sidebar-collapsed", String(collapsed));
  } catch { }
}

$("sidebar-toggle").addEventListener("click", () => setSidebarCollapsed(!sidebarCollapsed));

// Keyboard shortcuts
window.addEventListener("keydown", async (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
    if (!isMiniMode) {
      e.preventDefault();
      $("search").focus();
      $("search").select();
    }
    return;
  }

  const active = document.activeElement;
  const tag = active?.tagName;
  if (tag === "INPUT" && active.type !== "range") return;
  if (tag === "SELECT") return;
  if (tag === "INPUT" && active.type === "range" && e.code.startsWith("Arrow")) return;

  switch (e.code) {
    case "Space":
      e.preventDefault();
      togglePlayPause();
      break;
    case "KeyS":
      toggleShuffle();
      break;
    case "KeyR":
      cycleRepeat();
      break;
    case "KeyN":
      playNext();
      break;
    case "KeyP":
      playPrev();
      break;
    case "KeyM":
      setMiniMode(!isMiniMode);
      break;
    case "KeyB":
      if (!isMiniMode) setSidebarCollapsed(!sidebarCollapsed);
      break;
    case "ArrowLeft":
    case "ArrowRight": {
      if (currentIndex === -1) break;
      e.preventDefault();
      const delta = e.code === "ArrowRight" ? 5 : -5;
      const cur = Number($("seek-slider").value) || 0;
      const max = Number($("seek-slider").max) || 0;
      const target = Math.max(0, max > 0 ? Math.min(max, cur + delta) : cur + delta);
      syncSeekUI(target);
      try {
        await invoke("seek_audio", { positionSecs: target });
      } catch { }
      break;
    }
    case "ArrowUp":
    case "ArrowDown": {
      e.preventDefault();
      const step = e.code === "ArrowUp" ? 5 : -5;
      applyVolume(Number($("volume-slider").value) + step);
      break;
    }
  }
});

// Global Media Keys & Tray Actions
listen("media-key", async ({ payload }) => {
  if (payload === "play-pause") await togglePlayPause();
  else if (payload === "next") playNext();
  else if (payload === "previous") playPrev();
  else if (payload === "stop") {
    try {
      await invoke("stop_audio");
    } catch { }
    isPlaying = false;
    stopPolling();
    updateNowPlayingUI();
    renderGrid();
  }
});

listen("tray-action", async ({ payload }) => {
  if (payload === "toggle-mini") setMiniMode(!isMiniMode);
  if (payload === "stop") {
    await invoke("stop_audio").catch(() => { });
    isPlaying = false;
    isStopped = true;
    stopPolling();
    syncSeekUI(0, tracks[currentIndex]?.durationSecs || 0);
    updateNowPlayingUI();
  }
});

$("accent-picker").addEventListener("input", (e) => applyAccent(e.target.value));
$("accent-reset").addEventListener("click", () => applyAccent(null));

document.querySelectorAll("[data-settings-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.settingsTab;
    document.querySelectorAll("[data-settings-tab]").forEach((t) => {
      const active = t.dataset.settingsTab === target;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-settings-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.settingsPanel !== target;
    });
  });
});

// Artwork Size Toggle (S / M / L)
const ART_SIZES = { sm: "115px", md: "150px", lg: "210px" };
function applyArtSize(size) {
  artSize = ART_SIZES[size] ? size : "md";
  $("card-grid").style.setProperty("--card-min", ART_SIZES[artSize]);
  document.querySelectorAll("[data-art-size]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.artSize === artSize);
  });
  try {
    localStorage.setItem("art-size", artSize);
  } catch { }
}
document.querySelectorAll("[data-art-size]").forEach((btn) => {
  btn.addEventListener("click", () => applyArtSize(btn.dataset.artSize));
});

// Resizable Sidebar
const shellEl = document.querySelector(".app-shell");
function applySidebarWidth(px) {
  sidebarWidth = Math.max(160, Math.min(340, px));
  shellEl.style.setProperty("--sidebar-width", `${sidebarWidth}px`);
}
let resizingSidebar = false;
$("sidebar-resizer").addEventListener("mousedown", (e) => {
  if (sidebarCollapsed) return;
  e.preventDefault();
  resizingSidebar = true;
  document.body.classList.add("resizing-sidebar");
});
window.addEventListener("mousemove", (e) => {
  if (!resizingSidebar) return;
  applySidebarWidth(e.clientX);
});
window.addEventListener("mouseup", () => {
  if (!resizingSidebar) return;
  resizingSidebar = false;
  document.body.classList.remove("resizing-sidebar");
  try {
    localStorage.setItem("sidebar-width", String(sidebarWidth));
  } catch { }
});

// Context Menu for Songs & Albums
const ctxMenu = $("context-menu");
function hideContextMenu() {
  ctxMenu.hidden = true;
  ctxMenu.innerHTML = "";
}
function openContextMenu(e, items) {
  e.preventDefault();
  e.stopPropagation();
  ctxMenu.innerHTML = "";
  items.forEach((item) => {
    if (item.sep) {
      const sep = document.createElement("div");
      sep.className = "context-sep";
      ctxMenu.appendChild(sep);
      return;
    }
    const btn = document.createElement("button");
    btn.className = `context-item ${item.danger ? "danger" : ""}`;
    btn.textContent = item.label;
    btn.addEventListener("click", () => {
      hideContextMenu();
      item.action();
    });
    ctxMenu.appendChild(btn);
  });
  ctxMenu.hidden = false;
  const rect = ctxMenu.getBoundingClientRect();
  const x = Math.min(e.clientX, window.innerWidth - rect.width - 8);
  const y = Math.min(e.clientY, window.innerHeight - rect.height - 8);
  ctxMenu.style.left = `${Math.max(8, x)}px`;
  ctxMenu.style.top = `${Math.max(8, y)}px`;
}
async function rescanIndices(indices) {
  if (!indices.length) return;
  const paths = indices.map((i) => tracks[i]?.path).filter(Boolean);
  if (!paths.length) return;
  const updated = [];
  for (let i = 0; i < paths.length; i += 10) {
    const batch = paths.slice(i, i + 10);
    const metas = await invoke("scan_files_metadata", { paths: batch });
    updated.push(...metas);
  }
  const byPath = new Map(updated.map((m) => [m.path, m]));
  indices.forEach((idx) => {
    const t = tracks[idx];
    if (t && byPath.has(t.path)) {
      tracks[idx] = byPath.get(t.path);
    }
  });
  await persistLibrary();
  renderAll();
}

function addPathsToPlaylist(playlistId, pathsToAdd) {
  const pl = playlists.find((p) => p.id === playlistId);
  if (!pl) return;
  const existing = new Set(pl.paths);
  let changed = false;
  pathsToAdd.forEach((p) => {
    if (!existing.has(p)) {
      pl.paths.push(p);
      existing.add(p);
      changed = true;
    }
  });
  if (changed) {
    persistLibrary();
    renderAll();
  }
}

function buildPlaylistMenuItems(pathsToAdd) {
  if (!playlists.length) {
    return [
      {
        label: "＋ Create playlist first…",
        action: () => {
          creatingPlaylist = true;
          renderPlaylistsNav();
        },
      },
    ];
  }
  return playlists.map((pl) => ({
    label: `＋ Add to "${pl.name}"`,
    action: () => addPathsToPlaylist(pl.id, pathsToAdd),
  }));
}

function showTrackContextMenu(e, index) {
  const track = tracks[index];
  if (!track) return;
  openContextMenu(e, [
    { label: "▶ Play now", action: () => playTrack(index) },
    { label: "⏭ Play next", action: () => { upNextQueue.unshift(index); renderQueueDrawer(); } },
    { label: "＋ Add to queue", action: () => { upNextQueue.push(index); renderQueueDrawer(); } },
    { sep: true },
    { label: "✎ Edit metadata & cover", action: () => openMetaEditor(index) },
    { label: "↻ Refresh artwork & tags", action: () => rescanIndices([index]) },
    ...buildPlaylistMenuItems([track.path]),
    { sep: true },
    {
      label: "📂 Open file location",
      action: () => invoke("reveal_in_explorer", { path: track.path }).catch(() => { }),
    },
    { sep: true },
    {
      label: "✕ Remove from library",
      danger: true,
      action: () => {
        removeTrackByIndex(index);
        persistLibrary();
        renderAll();
      },
    },
  ]);
}

function showAlbumContextMenu(e, albumName) {
  const indices = tracks
    .map((t, idx) => ({ t, idx }))
    .filter(({ t }) => (t.album || "Unknown Album") === albumName)
    .map(({ idx }) => idx);
  if (!indices.length) return;
  const albumPaths = indices.map((i) => tracks[i].path);
  openContextMenu(e, [
    { label: "▶ Play album", action: () => playTrack(indices[0]) },
    {
      label: "⏭ Play album next",
      action: () => {
        upNextQueue = [...indices, ...upNextQueue];
        renderQueueDrawer();
      },
    },
    {
      label: "＋ Add album to queue",
      action: () => {
        upNextQueue.push(...indices);
        renderQueueDrawer();
      },
    },
    { sep: true },
    { label: "↻ Refresh artwork & tags", action: () => rescanIndices(indices) },
    ...buildPlaylistMenuItems(albumPaths),
    { sep: true },
    {
      label: "▦ Open album",
      action: () => {
        activeGroupFilter = { type: "album", value: albumName };
        renderAll();
      },
    },
  ]);
}

function showArtistContextMenu(e, artistName) {
  const indices = tracks
    .map((t, idx) => ({ t, idx }))
    .filter(({ t }) => trackArtist(t) === artistName)
    .map(({ idx }) => idx);
  if (!indices.length) return;
  const artistPaths = indices.map((i) => tracks[i].path);
  openContextMenu(e, [
    { label: "▶ Play artist", action: () => playTrack(indices[0]) },
    {
      label: "⏭ Play artist next",
      action: () => {
        upNextQueue = [...indices, ...upNextQueue];
        renderQueueDrawer();
      },
    },
    {
      label: "＋ Add artist to queue",
      action: () => {
        upNextQueue.push(...indices);
        renderQueueDrawer();
      },
    },
    { sep: true },
    { label: "↻ Refresh artwork & tags", action: () => rescanIndices(indices) },
    ...buildPlaylistMenuItems(artistPaths),
    { sep: true },
    {
      label: "♙ Open artist",
      action: () => {
        activeGroupFilter = { type: "artist", value: artistName };
        renderAll();
      },
    },
  ]);
}
window.addEventListener("click", hideContextMenu);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideContextMenu();
});

// Settings: Audio Output Device, MP3 Tag Rescan & Automatic Backups
async function refreshAudioDevices() {
  const select = $("audio-device-select");
  if (!select) return;
  try {
    const devices = await invoke("list_audio_devices");
    const saved = localStorage.getItem("audio-device") || "";
    select.innerHTML = '<option value="">System Default</option>';
    devices.forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      select.appendChild(opt);
    });
    select.value = devices.includes(saved) ? saved : "";
  } catch { }
}
$("audio-device-select").addEventListener("change", async (e) => {
  const name = e.target.value || null;
  try {
    localStorage.setItem("audio-device", name || "");
  } catch { }
  await invoke("set_audio_device", { deviceName: name }).catch(() => { });
});
$("refresh-devices-btn").addEventListener("click", refreshAudioDevices);
$("open-audio-settings-btn")?.addEventListener("click", () => {
  invoke("open_audio_settings").catch(() => { });
});

$("rescan-tags-btn").addEventListener("click", async () => {
  const statusEl = $("rescan-status");
  if (!tracks.length) {
    statusEl.textContent = "No tracks in library.";
    return;
  }
  $("rescan-tags-btn").disabled = true;
  try {
    const paths = tracks.map((t) => t.path);
    const updated = [];
    const batchSize = 5;
    for (let i = 0; i < paths.length; i += batchSize) {
      statusEl.textContent = `Scanning ${Math.min(i + batchSize, paths.length)} / ${paths.length}…`;
      const batch = paths.slice(i, i + batchSize);
      const metas = await invoke("scan_files_metadata", { paths: batch });
      updated.push(...metas);
      // Pause briefly between small batches so UI & playback commands stay responsive
      await new Promise((r) => setTimeout(r, 80));
    }
    tracks = updated;
    statusEl.textContent = "Saving library & refreshing artwork…";
    await new Promise((r) => setTimeout(r, 20));
    await persistLibrary();
    renderAll();
    statusEl.textContent = `Updated tags and artwork for ${tracks.length} track(s).`;
  } catch (err) {
    statusEl.textContent = `Scan error: ${err}`;
  } finally {
    $("rescan-tags-btn").disabled = false;
  }
});

function removeTrackByIndex(index) {
  const track = tracks[index];
  if (!track) return;
  tracks.splice(index, 1);
  recentPaths = recentPaths.filter((p) => p !== track.path);
  playlists.forEach((pl) => {
    pl.paths = pl.paths.filter((p) => p !== track.path);
  });
  if (currentIndex === index) {
    invoke("stop_audio").catch(() => { });
    currentIndex = -1;
    isPlaying = false;
    stopPolling();
  } else if (currentIndex > index) {
    currentIndex -= 1;
  }
  upNextQueue = [];
  renderQueueDrawer();
}

function findDuplicateGroups() {
  const map = new Map();
  tracks.forEach((track, index) => {
    const normTitle = trackTitle(track).toLowerCase().replace(/\s+/g, " ").trim();
    const normArtist = (track.artist || "").toLowerCase().replace(/\s+/g, " ").trim();
    const key = `${normTitle}::${normArtist}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push({ track, index });
  });
  return [...map.values()].filter((group) => group.length > 1);
}

function renderDuplicates() {
  const listEl = $("dupes-list");
  const statusEl = $("dupes-status");
  const removeAllBtn = $("remove-all-dupes-btn");
  const groups = findDuplicateGroups();
  listEl.innerHTML = "";

  if (!groups.length) {
    statusEl.textContent = tracks.length ? "No duplicate songs found." : "No tracks in library.";
    removeAllBtn.hidden = true;
    return;
  }

  const extraCount = groups.reduce((sum, g) => sum + (g.length - 1), 0);
  statusEl.textContent = `Found ${groups.length} duplicate song(s) (${extraCount} extra copies).`;
  removeAllBtn.hidden = false;

  groups.forEach((group) => {
    const box = document.createElement("div");
    box.className = "dupe-group";

    const first = group[0].track;
    const header = document.createElement("div");
    header.className = "dupe-group-title";
    header.textContent = first.artist
      ? `${trackTitle(first)} — ${first.artist}`
      : trackTitle(first);
    box.appendChild(header);

    group.forEach(({ track, index }) => {
      const row = document.createElement("div");
      row.className = "dupe-item-row";

      const meta = document.createElement("div");
      meta.className = "dupe-item-meta";

      const album = document.createElement("span");
      album.className = "dupe-item-album";
      album.textContent = `${track.album || "Unknown Album"} · ${track.format}${track.durationSecs ? ` · ${formatTime(track.durationSecs)}` : ""
        }`;

      const pathEl = document.createElement("span");
      pathEl.className = "dupe-item-path";
      pathEl.title = track.path;
      pathEl.textContent = track.path;

      meta.append(album, pathEl);

      const actions = document.createElement("div");
      actions.className = "dupe-item-actions";

      const playBtn = document.createElement("button");
      playBtn.className = "secondary-btn";
      playBtn.textContent = "▶";
      playBtn.title = "Play this copy";
      playBtn.addEventListener("click", () => playTrack(index));

      const rmBtn = document.createElement("button");
      rmBtn.className = "secondary-btn danger-btn";
      rmBtn.textContent = "✕ Remove";
      rmBtn.title = "Remove from library (keeps file on disk)";
      rmBtn.addEventListener("click", () => {
        removeTrackByIndex(index);
        persistLibrary();
        renderAll();
        renderDuplicates();
      });

      actions.append(playBtn, rmBtn);
      row.append(meta, actions);
      box.appendChild(row);
    });

    listEl.appendChild(box);
  });
}

$("scan-dupes-btn").addEventListener("click", renderDuplicates);
$("remove-all-dupes-btn").addEventListener("click", () => {
  const groups = findDuplicateGroups();
  const toRemove = [];
  groups.forEach((group) => {
    group.slice(1).forEach(({ index }) => toRemove.push(index));
  });
  toRemove.sort((a, b) => b - a).forEach((idx) => removeTrackByIndex(idx));
  persistLibrary();
  renderAll();
  renderDuplicates();
});

async function refreshBackups() {
  const select = $("backup-select");
  const restoreBtn = $("restore-backup-btn");
  const deleteBtn = $("delete-backup-btn");
  const dirLabel = $("backup-dir-label");
  if (!select) return;
  try {
    if (dirLabel) {
      dirLabel.textContent = await invoke("get_backup_dir");
    }
    const names = await invoke("list_backups");
    select.innerHTML = "";
    if (!names.length) {
      select.innerHTML = '<option value="">No backups yet</option>';
      restoreBtn.disabled = true;
      deleteBtn.disabled = true;
      return;
    }
    restoreBtn.disabled = false;
    deleteBtn.disabled = false;
    names.forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      const match = name.match(/library_(\d+)\.json/);
      opt.textContent = match ? new Date(Number(match[1]) * 1000).toLocaleString() : name;
      select.appendChild(opt);
    });
  } catch { }
}

$("restore-backup-btn").addEventListener("click", async () => {
  const filename = $("backup-select").value;
  if (!filename) return;
  try {
    const json = await invoke("restore_backup", { filename });
    const data = JSON.parse(json || "{}");
    tracks = Array.isArray(data.tracks) ? data.tracks : [];
    ratings = data.ratings && typeof data.ratings === "object" ? data.ratings : {};
    playlists = Array.isArray(data.playlists) ? data.playlists : [];
    recentPaths = Array.isArray(data.recentPaths) ? data.recentPaths : [];
    currentIndex = -1;
    isPlaying = false;
    $("backup-status").textContent = "Backup restored.";
    renderAll();
  } catch (err) {
    $("backup-status").textContent = `Restore error: ${err}`;
  }
});

$("delete-backup-btn").addEventListener("click", async () => {
  const filename = $("backup-select").value;
  if (!filename) return;
  try {
    await invoke("delete_backup", { filename });
    $("backup-status").textContent = "Backup deleted.";
    await refreshBackups();
  } catch (err) {
    $("backup-status").textContent = `Delete error: ${err}`;
  }
});

$("choose-backup-dir-btn").addEventListener("click", async () => {
  const folder = await open({
    directory: true,
    multiple: false,
    title: "Select backup storage folder",
  });
  if (!folder || Array.isArray(folder)) return;
  try {
    localStorage.setItem("backup-dir", folder);
  } catch { }
  await invoke("set_backup_dir", { path: folder }).catch(() => { });
  $("backup-status").textContent = "Backup folder updated.";
  await refreshBackups();
});

$("reset-backup-dir-btn").addEventListener("click", async () => {
  try {
    localStorage.removeItem("backup-dir");
  } catch { }
  await invoke("set_backup_dir", { path: null }).catch(() => { });
  $("backup-status").textContent = "Using default backup folder.";
  await refreshBackups();
});

// 10-Band DSP Equalizer, Crossfade, ReplayGain, Watched Folders & Metadata Editor
const DSP_EQ_FREQS = ["31", "62", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];
const DSP_EQ_PRESETS = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  rock: [5, 4, 3, 1, -1, -1, 1, 3, 4, 5],
  hiphop: [6, 5, 3, 1, -1, -1, 1, 2, 3, 4],
  jazz: [3, 2, 1, 2, -2, -2, 0, 2, 3, 4],
  bass: [8, 6, 5, 3, 1, 0, 0, 0, 0, 0],
  vocal: [-2, -1, 0, 2, 4, 5, 4, 2, 0, -1],
  electronic: [5, 4, 2, 0, -2, 1, 2, 4, 5, 6],
  classical: [4, 3, 2, 0, -1, -1, 0, 2, 3, 4],
};

let dspEqEnabled = (() => {
  try {
    return localStorage.getItem("dsp-eq-enabled") === "true";
  } catch {
    return false;
  }
})();
let dspEqPreset = (() => {
  try {
    return localStorage.getItem("dsp-eq-preset") || "flat";
  } catch {
    return "flat";
  }
})();
let dspEqGains = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem("dsp-eq-gains") || "null");
    if (Array.isArray(raw) && raw.length === 10) return raw.map((n) => Number(n) || 0);
  } catch { }
  return [...DSP_EQ_PRESETS.flat];
})();

function applyDspEq() {
  invoke("set_dsp_eq", { enabled: dspEqEnabled, gains: dspEqGains }).catch(() => { });
  try {
    localStorage.setItem("dsp-eq-enabled", String(dspEqEnabled));
    localStorage.setItem("dsp-eq-preset", dspEqPreset);
    localStorage.setItem("dsp-eq-gains", JSON.stringify(dspEqGains));
  } catch { }
}

function renderDspEqRack() {
  const rack = $("dsp-eq-rack");
  const toggle = $("dsp-eq-toggle");
  const presetSel = $("dsp-eq-preset");
  if (toggle) toggle.checked = dspEqEnabled;
  if (presetSel && DSP_EQ_PRESETS[dspEqPreset]) presetSel.value = dspEqPreset;
  document.querySelectorAll(".amp-eq-fader").forEach((fader) => {
    const b = Number(fader.dataset.band);
    if (Number.isFinite(b)) fader.value = String(dspEqGains[b] || 0);
  });
  if (!rack) return;
  rack.innerHTML = "";
  DSP_EQ_FREQS.forEach((label, idx) => {
    const band = document.createElement("div");
    band.className = "dsp-eq-band";

    const dbLabel = document.createElement("span");
    dbLabel.className = "dsp-eq-db";
    const val = dspEqGains[idx] || 0;
    dbLabel.textContent = `${val > 0 ? "+" : ""}${val}`;

    const wrap = document.createElement("div");
    wrap.className = "dsp-eq-slider-wrap";

    const slider = document.createElement("input");
    slider.type = "range";
    slider.className = "dsp-eq-slider";
    slider.min = "-12";
    slider.max = "12";
    slider.step = "1";
    slider.value = String(val);
    slider.setAttribute("aria-label", `${label} Hz gain`);
    slider.addEventListener("input", () => {
      const g = Number(slider.value) || 0;
      dspEqGains[idx] = g;
      dbLabel.textContent = `${g > 0 ? "+" : ""}${g}`;
      applyDspEq();
    });

    const freq = document.createElement("span");
    freq.className = "dsp-eq-freq";
    freq.textContent = label;

    wrap.appendChild(slider);
    band.append(dbLabel, wrap, freq);
    rack.appendChild(band);
  });
}

$("dsp-eq-toggle")?.addEventListener("change", (e) => {
  dspEqEnabled = Boolean(e.target.checked);
  applyDspEq();
});
$("dsp-eq-preset")?.addEventListener("change", (e) => {
  const key = e.target.value;
  if (DSP_EQ_PRESETS[key]) {
    dspEqPreset = key;
    dspEqGains = [...DSP_EQ_PRESETS[key]];
    dspEqEnabled = key !== "flat" ? true : dspEqEnabled;
    renderDspEqRack();
    applyDspEq();
  }
});
$("dsp-eq-reset")?.addEventListener("click", () => {
  dspEqPreset = "flat";
  dspEqGains = [...DSP_EQ_PRESETS.flat];
  renderDspEqRack();
  applyDspEq();
});

// Crossfade & ReplayGain
let crossfadeSecs = (() => {
  try {
    const n = Number(localStorage.getItem("crossfade-secs"));
    return n >= 0 && n <= 10 ? Math.round(n) : 0;
  } catch {
    return 0;
  }
})();
let gaplessEnabled = (() => {
  try {
    const val = localStorage.getItem("gapless-enabled");
    return val === null ? true : val === "true";
  } catch {
    return true;
  }
})();
let replayGainEnabled = (() => {
  try {
    return localStorage.getItem("replay-gain") === "true";
  } catch {
    return false;
  }
})();

function syncCrossfadeAndRgUI() {
  const cf = $("crossfade-slider");
  const cfVal = $("crossfade-val");
  if (cf && cfVal) {
    cf.value = String(crossfadeSecs);
    cfVal.textContent = crossfadeSecs > 0 ? `${crossfadeSecs}s` : "Off";
    syncSliderVars(cf);
  }
  const gp = $("gapless-toggle");
  if (gp) gp.checked = gaplessEnabled;
  const rg = $("replay-gain-toggle");
  if (rg) rg.checked = replayGainEnabled;
}

$("crossfade-slider")?.addEventListener("input", (e) => {
  crossfadeSecs = Math.max(0, Math.min(10, Math.round(Number(e.target.value) || 0)));
  syncCrossfadeAndRgUI();
  invoke("set_crossfade", { secs: crossfadeSecs }).catch(() => { });
  try {
    localStorage.setItem("crossfade-secs", String(crossfadeSecs));
  } catch { }
});
$("gapless-toggle")?.addEventListener("change", (e) => {
  gaplessEnabled = Boolean(e.target.checked);
  try {
    localStorage.setItem("gapless-enabled", String(gaplessEnabled));
  } catch { }
});
$("replay-gain-toggle")?.addEventListener("change", (e) => {
  replayGainEnabled = Boolean(e.target.checked);
  invoke("set_replay_gain", { enabled: replayGainEnabled }).catch(() => { });
  try {
    localStorage.setItem("replay-gain", String(replayGainEnabled));
  } catch { }
});

// Watched Music Folders
let watchedFolders = (() => {
  try {
    const arr = JSON.parse(localStorage.getItem("watched-folders") || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
})();

function saveWatchedFolders() {
  try {
    localStorage.setItem("watched-folders", JSON.stringify(watchedFolders));
  } catch { }
}

function renderWatchedFolders() {
  const sel = $("watched-folders-select");
  const remBtn = $("remove-watched-folder-btn");
  if (!sel) return;
  const prevIdx = sel.value;
  sel.innerHTML = "";
  if (!watchedFolders.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No watched folders added yet";
    sel.appendChild(opt);
    sel.disabled = true;
    if (remBtn) remBtn.disabled = true;
    return;
  }
  sel.disabled = false;
  if (remBtn) remBtn.disabled = false;
  watchedFolders.forEach((folder, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = folder;
    opt.title = folder;
    sel.appendChild(opt);
  });
  if (prevIdx !== "" && Number(prevIdx) < watchedFolders.length) {
    sel.value = prevIdx;
  }
}

$("remove-watched-folder-btn")?.addEventListener("click", () => {
  const sel = $("watched-folders-select");
  if (!sel || sel.value === "") return;
  const idx = Number(sel.value);
  if (!Number.isFinite(idx) || idx < 0 || idx >= watchedFolders.length) return;
  watchedFolders.splice(idx, 1);
  saveWatchedFolders();
  renderWatchedFolders();
});

async function scanWatchedFolders(silent = false) {
  if (!watchedFolders.length) return;
  const statusEl = $("watched-status");
  if (!silent && statusEl) statusEl.textContent = "Scanning watched folders...";
  let addedTotal = 0;
  for (const folder of watchedFolders) {
    try {
      const metas = await invoke("scan_folder", { folder });
      const existing = new Set(tracks.map((t) => t.path));
      const newOnes = metas.filter((t) => !existing.has(t.path));
      if (newOnes.length) {
        addedTotal += newOnes.length;
        mergeTracks(newOnes);
      }
    } catch { }
  }
  if (!silent && statusEl) {
    statusEl.textContent = addedTotal > 0 ? `Added ${addedTotal} new track(s).` : "Library up to date.";
  }
}

$("add-watched-folder-btn")?.addEventListener("click", async () => {
  const folder = await open({ directory: true, multiple: false, title: "Select watched music folder" });
  if (!folder || Array.isArray(folder)) return;
  if (!watchedFolders.includes(folder)) {
    watchedFolders.push(folder);
    saveWatchedFolders();
    renderWatchedFolders();
  }
  await scanWatchedFolders(false);
});
$("scan-watched-btn")?.addEventListener("click", () => scanWatchedFolders(false));

// Inline Metadata & Cover Art Editor + Online Lookup (ID3v2.3)
let editingMetaIndex = -1;
let editingCoverPath = null;
let editingCoverUrl = null;

function openMetaEditor(index) {
  const track = tracks[index];
  if (!track) return;
  editingMetaIndex = index;
  editingCoverPath = null;
  editingCoverUrl = null;
  $("meta-title-input").value = track.title || "";
  $("meta-artist-input").value = track.artist || "";
  $("meta-album-input").value = track.album || "";
  $("meta-genre-input").value = track.genre || "";
  $("meta-year-input").value = track.year ? String(track.year) : "";
  $("meta-editor-status").textContent = "";
  setArtElement($("meta-cover-preview"), track, "♫");
  $("meta-editor-dialog").showModal();
}

$("meta-pick-cover-btn")?.addEventListener("click", async () => {
  const file = await open({
    multiple: false,
    title: "Choose cover artwork",
    filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg", "webp"] }],
  });
  if (!file || Array.isArray(file)) return;
  editingCoverPath = file;
  editingCoverUrl = null;
  const preview = $("meta-cover-preview");
  preview.innerHTML = "";
  const img = document.createElement("img");
  img.src = convertFileSrc(file);
  preview.appendChild(img);
});

$("meta-lookup-online-btn")?.addEventListener("click", async () => {
  const title = $("meta-title-input").value.trim();
  if (!title) return;
  const btn = $("meta-lookup-online-btn");
  btn.disabled = true;
  $("meta-editor-status").textContent = "Searching online...";
  try {
    const source = $("online-source-select")?.value || "auto";
    const res = await invoke("lookup_online_metadata", {
      title,
      artist: $("meta-artist-input").value.trim() || null,
      album: $("meta-album-input").value.trim() || null,
      source,
    });
    if (res.title) $("meta-title-input").value = res.title;
    if (res.artist) $("meta-artist-input").value = res.artist;
    if (res.album) $("meta-album-input").value = res.album;
    if (res.genre) $("meta-genre-input").value = res.genre;
    if (res.year) $("meta-year-input").value = String(res.year);
    if (res.coverUrl) {
      editingCoverUrl = res.coverUrl;
      editingCoverPath = null;
      const preview = $("meta-cover-preview");
      preview.innerHTML = "";
      const img = document.createElement("img");
      img.src = res.coverUrl;
      preview.appendChild(img);
    }
    $("meta-editor-status").textContent = `Found via ${res.sourceUsed}. Click Save Tags.`;
  } catch (err) {
    $("meta-editor-status").textContent = String(err);
  } finally {
    btn.disabled = false;
  }
});

$("meta-close-btn")?.addEventListener("click", () => $("meta-editor-dialog").close());
$("meta-cancel-btn")?.addEventListener("click", () => $("meta-editor-dialog").close());
$("meta-editor-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const track = tracks[editingMetaIndex];
  if (!track) return;
  const saveBtn = $("meta-save-btn");
  saveBtn.disabled = true;
  $("meta-editor-status").textContent = "Saving ID3v2.3 tags...";
  try {
    const yearVal = Number($("meta-year-input").value);
    const updated = await invoke("update_track_metadata", {
      path: track.path,
      title: $("meta-title-input").value.trim() || track.title,
      artist: $("meta-artist-input").value.trim() || null,
      album: $("meta-album-input").value.trim() || null,
      genre: $("meta-genre-input").value.trim() || null,
      year: yearVal >= 1900 && yearVal <= 2099 ? yearVal : null,
      coverImagePath: editingCoverPath,
      coverImageUrl: editingCoverUrl,
    });
    tracks[editingMetaIndex] = updated;
    persistLibrary();
    renderAll();
    $("meta-editor-dialog").close();
  } catch (err) {
    $("meta-editor-status").textContent = String(err);
  } finally {
    saveBtn.disabled = false;
  }
});

// Batch Online Tag & Cover Lookup (Settings -> Settings)
let onlineScanAbort = false;
const savedOnlineSrc = (() => {
  try {
    return localStorage.getItem("online-meta-source") || "auto";
  } catch {
    return "auto";
  }
})();
if ($("online-source-select")) $("online-source-select").value = savedOnlineSrc;
$("online-source-select")?.addEventListener("change", (e) => {
  try {
    localStorage.setItem("online-meta-source", e.target.value);
  } catch { }
});

$("online-scan-stop-btn")?.addEventListener("click", () => {
  onlineScanAbort = true;
});

$("online-scan-missing-btn")?.addEventListener("click", async () => {
  const startBtn = $("online-scan-missing-btn");
  const stopBtn = $("online-scan-stop-btn");
  const statusEl = $("online-scan-status");
  const source = $("online-source-select")?.value || "auto";

  const targets = tracks
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => !t.artist || !t.album || !t.genre || !t.year || !t.coverPath);

  if (!targets.length) {
    statusEl.textContent = "All tracks already have Artist, Album, Genre, Year, and Cover Art.";
    return;
  }

  onlineScanAbort = false;
  startBtn.disabled = true;
  stopBtn.hidden = false;
  let updatedCount = 0;

  for (let n = 0; n < targets.length; n++) {
    if (onlineScanAbort) {
      statusEl.textContent = `Stopped (${updatedCount} updated).`;
      break;
    }
    const { t, i } = targets[n];
    statusEl.textContent = `Looking up ${n + 1} / ${targets.length}: ${trackTitle(t)}...`;
    try {
      const res = await invoke("lookup_online_metadata", {
        title: trackTitle(t),
        artist: t.artist || null,
        album: t.album || null,
        source,
      });
      const updated = await invoke("update_track_metadata", {
        path: t.path,
        title: t.title || res.title,
        artist: t.artist || res.artist || null,
        album: t.album || res.album || null,
        genre: t.genre || res.genre || null,
        year: t.year || res.year || null,
        coverImagePath: null,
        coverImageUrl: t.coverPath ? null : res.coverUrl || null,
      });
      tracks[i] = updated;
      updatedCount += 1;
    } catch { }
    if (source !== "itunes" && n < targets.length - 1 && !onlineScanAbort) {
      await new Promise((r) => setTimeout(r, 1100));
    }
  }

  startBtn.disabled = false;
  stopBtn.hidden = true;
  if (updatedCount > 0) {
    persistLibrary();
    renderAll();
  }
  if (!onlineScanAbort) {
    statusEl.textContent = `Finished: updated ${updatedCount} of ${targets.length} tracks (ID3v2.3).`;
  }
});

// Custom Windows Titlebar Controls
$("win-min").addEventListener("click", () => invoke("minimize_window").catch(() => { }));
$("win-max").addEventListener("click", () => invoke("toggle_maximize").catch(() => { }));
$("win-close").addEventListener("click", () => invoke("close_app").catch(() => { }));
$("titlebar-drag").addEventListener("mousedown", (e) => {
  if (e.button === 0 && e.detail === 1) {
    invoke("start_drag").catch(() => { });
  }
});
$("titlebar-drag").addEventListener("dblclick", () => {
  invoke("toggle_maximize").catch(() => { });
});

// 4-second Vinyl Splash Intro
const splash = $("splash-screen");
if (splash) {
  const hideSplash = () => {
    splash.classList.add("fade-out");
    setTimeout(() => splash.remove(), 500);
  };
  setTimeout(hideSplash, 4000);
  splash.addEventListener("click", hideSplash);
}

// Initialize sidebar, bottom bar, art size, theme, accent, audio device & library on startup
applySidebarWidth(sidebarWidth);
applyBottomBarHeight(bottomBarHeight);
applyArtSize(artSize);
setSidebarCollapsed(sidebarCollapsed);
applyTheme(currentTheme);
applyAccent(customAccent);
$("theme-pack-export")?.addEventListener("click", () => {
  const pack = {
    app: "AudioSnob",
    version: 1,
    theme: currentTheme,
    accent: customAccent,
    presets: customAccentPacks,
  };
  const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "audiosnob-theme-pack.json";
  a.click();
  URL.revokeObjectURL(url);
});

$("theme-pack-import")?.addEventListener("click", () => {
  $("theme-pack-file")?.click();
});

$("theme-pack-file")?.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || typeof data !== "object") throw new Error("Invalid JSON pack");
    if (Array.isArray(data.presets)) {
      const existingVals = new Set(getAllAccentPresets().map((p) => p.gradient || p.hex));
      const added = data.presets.filter(
        (p) => p && typeof p.name === "string" && typeof p.hex === "string" && !existingVals.has(p.gradient || p.hex)
      );
      if (added.length) {
        customAccentPacks = [...customAccentPacks, ...added];
        try {
          localStorage.setItem("custom-accent-packs", JSON.stringify(customAccentPacks));
        } catch { }
      }
    }
    if (typeof data.theme === "string" && THEMES.some((t) => t.id === data.theme)) {
      applyTheme(data.theme);
    }
    if (typeof data.accent === "string" || data.accent === null) {
      applyAccent(data.accent);
    } else {
      renderAccentPresets();
    }
    renderThemes();
  } catch (err) {
    alert(`Could not import theme pack:\n${err.message || err}`);
  }
});

// Up Next Queue Drawer
let queueDrawerOpen = false;
let queueDragIdx = -1;

function renderQueueDrawer() {
  const badge = $("queue-badge");
  const countLabel = $("queue-count-label");
  const listEl = $("queue-list");
  if (badge) {
    badge.textContent = String(upNextQueue.length);
    badge.hidden = upNextQueue.length === 0;
  }
  if (countLabel) {
    countLabel.textContent = `${upNextQueue.length} track${upNextQueue.length === 1 ? "" : "s"}`;
  }
  if (!listEl || !queueDrawerOpen) return;
  listEl.innerHTML = "";
  if (!upNextQueue.length) {
    const empty = document.createElement("div");
    empty.style.cssText = "font-size:12px;color:var(--text-muted);padding:8px 2px;";
    empty.textContent = "Queue is empty. Right-click any track, artist, or album to add songs to Up Next.";
    listEl.appendChild(empty);
    return;
  }
  upNextQueue.forEach((trackIdx, pos) => {
    const track = tracks[trackIdx];
    if (!track) return;
    const row = document.createElement("div");
    row.className = "queue-item";
    row.draggable = true;
    row.innerHTML = `
      <div class="queue-item-info">
        <span class="queue-item-num">${pos + 1}</span>
        <span class="queue-item-text">
          <strong>${trackTitle(track)}</strong>
          <span class="queue-item-artist">${trackArtist(track)}</span>
        </span>
      </div>
      <div class="queue-item-btns">
        <button class="queue-mini-btn" data-qact="up" title="Move up">↑</button>
        <button class="queue-mini-btn" data-qact="down" title="Move down">↓</button>
        <button class="queue-mini-btn" data-qact="play" title="Play now">▶</button>
        <button class="queue-mini-btn" data-qact="remove" title="Remove">✕</button>
      </div>
    `;
    row.addEventListener("dragstart", () => {
      queueDragIdx = pos;
      row.classList.add("dragging");
    });
    row.addEventListener("dragend", () => {
      queueDragIdx = -1;
      row.classList.remove("dragging");
    });
    row.addEventListener("dragover", (e) => e.preventDefault());
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      if (queueDragIdx < 0 || queueDragIdx === pos) return;
      const [moved] = upNextQueue.splice(queueDragIdx, 1);
      upNextQueue.splice(pos, 0, moved);
      renderQueueDrawer();
    });
    row.querySelector('[data-qact="up"]')?.addEventListener("click", () => {
      if (pos === 0) return;
      [upNextQueue[pos - 1], upNextQueue[pos]] = [upNextQueue[pos], upNextQueue[pos - 1]];
      renderQueueDrawer();
    });
    row.querySelector('[data-qact="down"]')?.addEventListener("click", () => {
      if (pos >= upNextQueue.length - 1) return;
      [upNextQueue[pos + 1], upNextQueue[pos]] = [upNextQueue[pos], upNextQueue[pos + 1]];
      renderQueueDrawer();
    });
    row.querySelector('[data-qact="play"]')?.addEventListener("click", () => {
      upNextQueue.splice(pos, 1);
      renderQueueDrawer();
      playTrack(trackIdx);
    });
    row.querySelector('[data-qact="remove"]')?.addEventListener("click", () => {
      upNextQueue.splice(pos, 1);
      renderQueueDrawer();
    });
    listEl.appendChild(row);
  });
}

function toggleQueueDrawer(forceState) {
  queueDrawerOpen = typeof forceState === "boolean" ? forceState : !queueDrawerOpen;
  const drawer = $("queue-drawer");
  const btn = $("queue-toggle");
  if (drawer) drawer.hidden = !queueDrawerOpen;
  if (btn) {
    btn.classList.toggle("active", queueDrawerOpen);
    btn.setAttribute("aria-pressed", String(queueDrawerOpen));
  }
  renderQueueDrawer();
}

$("queue-toggle")?.addEventListener("click", () => toggleQueueDrawer());
$("queue-close-btn")?.addEventListener("click", () => toggleQueueDrawer(false));
$("queue-clear-btn")?.addEventListener("click", () => {
  upNextQueue = [];
  renderQueueDrawer();
});
$("queue-save-playlist")?.addEventListener("click", () => {
  const paths = upNextQueue.map((i) => tracks[i]?.path).filter(Boolean);
  if (!paths.length) return;
  const name = `Queue (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`;
  playlists.push({ id: String(Date.now()), name, paths: [...new Set(paths)] });
  persistLibrary();
  renderPlaylistsNav();
});

$("eq-reload-plugins")?.addEventListener("click", () => loadCustomVisualizers());
$("eq-open-plugins-dir")?.addEventListener("click", () => {
  invoke("open_visualizers_folder").catch((err) => alert(`Could not open folder:\n${err}`));
});

// Multiple Libraries
let libraries = (() => {
  try {
    const arr = JSON.parse(localStorage.getItem("audiosnob-libraries") || "null");
    if (Array.isArray(arr) && arr.length) return arr;
  } catch { }
  return [{ id: "main", name: "Main Library" }];
})();
let activeLibraryId = (() => {
  try {
    return localStorage.getItem("audiosnob-active-library") || "main";
  } catch {
    return "main";
  }
})();
if (!libraries.some((l) => l.id === activeLibraryId)) activeLibraryId = "main";

function persistLibrariesMeta() {
  try {
    localStorage.setItem("audiosnob-libraries", JSON.stringify(libraries));
    localStorage.setItem("audiosnob-active-library", activeLibraryId);
  } catch { }
}

function renderLibrarySelectors() {
  for (const sel of [$("library-switcher"), $("library-manager-select")]) {
    if (!sel) continue;
    sel.innerHTML = "";
    libraries.forEach((lib) => {
      const opt = document.createElement("option");
      opt.value = lib.id;
      opt.textContent = lib.name;
      opt.selected = lib.id === activeLibraryId;
      sel.appendChild(opt);
    });
  }
}

async function switchLibrary(id) {
  if (!libraries.some((l) => l.id === id)) return;
  await invoke("stop_audio").catch(() => { });
  isPlaying = false;
  stopPolling();
  activeLibraryId = id;
  persistLibrariesMeta();
  await invoke("set_active_library", { id }).catch(() => { });
  tracks = [];
  ratings = {};
  playCounts = {};
  playlists = [];
  recentPaths = [];
  upNextQueue = [];
  currentIndex = -1;
  preQueuedIndex = -1;
  activeGroupFilter = null;
  currentView = "All songs";
  syncStereoButtonsVisibility();
  renderLibrarySelectors();
  await restoreLibrary();
  renderQueueDrawer();
  renderAll();
}

$("library-switcher")?.addEventListener("change", (e) => switchLibrary(e.target.value));
$("library-new-btn")?.addEventListener("click", () => {
  const name = prompt("New library name (e.g. Lossless, DJ Crates):");
  if (!name || !name.trim()) return;
  const id = name.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "_") + "_" + Date.now().toString().slice(-4);
  libraries.push({ id, name: name.trim() });
  persistLibrariesMeta();
  switchLibrary(id);
});
$("library-rename-btn")?.addEventListener("click", () => {
  const targetId = $("library-manager-select")?.value || activeLibraryId;
  const lib = libraries.find((l) => l.id === targetId);
  if (!lib) return;
  const name = prompt("Rename library:", lib.name);
  if (!name || !name.trim()) return;
  lib.name = name.trim();
  persistLibrariesMeta();
  syncStereoButtonsVisibility();
  renderLibrarySelectors();
});
$("library-delete-btn")?.addEventListener("click", async () => {
  const targetId = $("library-manager-select")?.value || activeLibraryId;
  if (targetId === "main") {
    alert("Cannot delete the Main Library.");
    return;
  }
  const lib = libraries.find((l) => l.id === targetId);
  if (!lib || !confirm(`Delete library "${lib.name}"?`)) return;
  await invoke("delete_library_file", { id: targetId }).catch(() => { });
  libraries = libraries.filter((l) => l.id !== targetId);
  persistLibrariesMeta();
  if (activeLibraryId === targetId) {
    await switchLibrary("main");
  } else {
    syncStereoButtonsVisibility();
    renderLibrarySelectors();
  }
});

// ListenBrainz & Discord Rich Presence
let listenBrainzEnabled = (() => {
  try {
    return localStorage.getItem("listenbrainz-enabled") === "true";
  } catch {
    return false;
  }
})();
let listenBrainzToken = (() => {
  try {
    return localStorage.getItem("listenbrainz-token") || "";
  } catch {
    return "";
  }
})();
let discordRpcEnabled = (() => {
  try {
    return localStorage.getItem("discord-rpc-enabled") === "true";
  } catch {
    return false;
  }
})();
let scrobbledCurrentTrack = false;

function syncDiscordPresence(track, playing) {
  invoke("update_discord_presence", {
    enabled: discordRpcEnabled,
    title: track ? trackTitle(track) : null,
    artist: track ? trackArtist(track) : null,
    album: track?.album || null,
    isPlaying: Boolean(playing),
  }).catch(() => { });
}

if ($("listenbrainz-toggle")) $("listenbrainz-toggle").checked = listenBrainzEnabled;
if ($("listenbrainz-token")) $("listenbrainz-token").value = listenBrainzToken;
if ($("discord-rpc-toggle")) $("discord-rpc-toggle").checked = discordRpcEnabled;

$("listenbrainz-toggle")?.addEventListener("change", (e) => {
  listenBrainzEnabled = Boolean(e.target.checked);
  try {
    localStorage.setItem("listenbrainz-enabled", String(listenBrainzEnabled));
  } catch { }
});
$("listenbrainz-token")?.addEventListener("input", (e) => {
  listenBrainzToken = e.target.value.trim();
  try {
    localStorage.setItem("listenbrainz-token", listenBrainzToken);
  } catch { }
});
$("discord-rpc-toggle")?.addEventListener("change", (e) => {
  discordRpcEnabled = Boolean(e.target.checked);
  try {
    localStorage.setItem("discord-rpc-enabled", String(discordRpcEnabled));
  } catch { }
  syncDiscordPresence(currentIndex >= 0 ? tracks[currentIndex] : null, isPlaying);
});

// Custom DSP Effect Chain (Stereo Width & Soft Limiter)
let dspStereoWidth = (() => {
  try {
    const raw = localStorage.getItem("dsp-stereo-width");
    if (raw === null) return 100;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 && n <= 200 ? n : 100;
  } catch {
    return 100;
  }
})();
let dspSoftLimiter = (() => {
  try {
    return localStorage.getItem("dsp-soft-limiter") === "true";
  } catch {
    return false;
  }
})();

function syncDspEffectsUI() {
  const w = $("dsp-stereo-width");
  const wVal = $("dsp-stereo-width-val");
  if (w && wVal) {
    w.value = String(dspStereoWidth);
    wVal.textContent = `${dspStereoWidth}%`;
    syncSliderVars(w);
  }
  const lim = $("dsp-soft-limiter");
  if (lim) lim.checked = dspSoftLimiter;
}

function applyDspEffects() {
  invoke("set_dsp_effects", {
    stereoWidth: dspStereoWidth / 100,
    softLimiter: dspSoftLimiter,
  }).catch(() => { });
}

$("dsp-stereo-width")?.addEventListener("input", (e) => {
  dspStereoWidth = Math.max(0, Math.min(200, Number(e.target.value) || 100));
  syncDspEffectsUI();
  applyDspEffects();
  try {
    localStorage.setItem("dsp-stereo-width", String(dspStereoWidth));
  } catch { }
});
$("dsp-soft-limiter")?.addEventListener("change", (e) => {
  dspSoftLimiter = Boolean(e.target.checked);
  applyDspEffects();
  try {
    localStorage.setItem("dsp-soft-limiter", String(dspSoftLimiter));
  } catch { }
});
$("dsp-effect-preset")?.addEventListener("change", (e) => {
  const preset = e.target.value;
  if (preset === "clean") {
    dspStereoWidth = 100;
    dspSoftLimiter = false;
  } else if (preset === "wide") {
    dspStereoWidth = 145;
    dspSoftLimiter = true;
  } else if (preset === "warm") {
    dspStereoWidth = 115;
    dspSoftLimiter = true;
  } else if (preset === "mono") {
    dspStereoWidth = 0;
    dspSoftLimiter = false;
  }
  syncDspEffectsUI();
  applyDspEffects();
  try {
    localStorage.setItem("dsp-stereo-width", String(dspStereoWidth));
    localStorage.setItem("dsp-soft-limiter", String(dspSoftLimiter));
  } catch { }
});

syncStereoButtonsVisibility();
renderLibrarySelectors();
syncDspEffectsUI();
applyDspEffects();
loadCustomVisualizers();
renderQueueDrawer();
applySystemVolumeSyncSetting(systemVolumeSync);
renderDspEqRack();
applyDspEq();
syncCrossfadeAndRgUI();
invoke("set_crossfade", { secs: crossfadeSecs }).catch(() => { });
invoke("set_replay_gain", { enabled: replayGainEnabled }).catch(() => { });
renderWatchedFolders();
const onLibraryReady = () => {
  renderAll();
  scanWatchedFolders(true);
};
try {
  const savedDev = localStorage.getItem("audio-device");
  if (savedDev) invoke("set_audio_device", { deviceName: savedDev }).catch(() => { });
  const savedBackupDir = localStorage.getItem("backup-dir");
  const initLib = () =>
    invoke("set_active_library", { id: activeLibraryId })
      .catch(() => { })
      .finally(() => restoreLibrary().then(onLibraryReady));
  if (savedBackupDir) {
    invoke("set_backup_dir", { path: savedBackupDir })
      .catch(() => { })
      .finally(initLib);
  } else {
    initLib();
  }
} catch {
  restoreLibrary().then(onLibraryReady);
}
