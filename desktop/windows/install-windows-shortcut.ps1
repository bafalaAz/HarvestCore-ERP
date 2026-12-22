$Root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$Target = Join-Path $PSScriptRoot "HarvestCore-ERP.vbs"
$Icon = Join-Path $Root "assets\icons\icon.ico"
$WshShell = New-Object -ComObject WScript.Shell

foreach ($Folder in @(
  [Environment]::GetFolderPath("Desktop"),
  (Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs")
)) {
  $Shortcut = $WshShell.CreateShortcut((Join-Path $Folder "HarvestCore ERP.lnk"))
  $Shortcut.TargetPath = "wscript.exe"
  $Shortcut.Arguments = "`"$Target`""
  $Shortcut.WorkingDirectory = $Root
  $Shortcut.IconLocation = $Icon
  $Shortcut.Description = "HarvestCore ERP — Food Manufacturing & Production Management"
  $Shortcut.Save()
}
Write-Host "HarvestCore ERP shortcuts installed on Desktop and Start Menu!" -ForegroundColor Green
