!macro NSIS_HOOK_PREINSTALL
  ; Gracefully close AudioSnob if it is currently running so upgrades succeed without file locks
  nsExec::ExecToStack 'taskkill /IM "${MAINBINARYNAME}.exe" /T'
  Pop $0
  Pop $1
  nsExec::ExecToStack 'taskkill /F /IM "temporary-music-player.exe" /T'
  Pop $0
  Pop $1
  Sleep 400
  nsExec::ExecToStack 'taskkill /F /IM "${MAINBINARYNAME}.exe" /T'
  Pop $0
  Pop $1
!macroend

!macro NSIS_HOOK_POSTINSTALL
  ; Refresh Windows Explorer icon cache after install/upgrade
  nsExec::ExecToStack 'ie4uinit.exe -show'
  Pop $0
  Pop $1
!macroend

