$WshShell = New-Object -ComObject WScript.Shell

$desktop = [System.Environment]::GetFolderPath([System.Environment+SpecialFolder]::Desktop)
$studioDir = $PSScriptRoot
if (-not $studioDir -or -not (Test-Path "$studioDir\launch_studio.bat")) {
    $studioDir = "$desktop\Urdu_3D_Post_Studio"
}

$targetBat = "$studioDir\launch_studio.bat"
$iconFile = "$studioDir\assets\icons\studio.ico"

# 1. Create / Update Shortcut on Standard Desktop
$shortcutPath = "$desktop\Urdu 3D Post Studio.lnk"
$shortcut = $WshShell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $targetBat
$shortcut.WorkingDirectory = $studioDir
$shortcut.IconLocation = "$iconFile,0"
$shortcut.Description = "Urdu 3D Post Studio - 4K Ultra-HD Poetry & Quote Studio"
$shortcut.Save()

Write-Host "Updated Desktop shortcut: $shortcutPath"

# 2. Also update OneDrive Desktop if different
$oneDriveDesktop = "$env:USERPROFILE\OneDrive\Desktop"
if ((Test-Path $oneDriveDesktop) -and ($oneDriveDesktop -ne $desktop)) {
    $odShortcutPath = "$oneDriveDesktop\Urdu 3D Post Studio.lnk"
    $odShortcut = $WshShell.CreateShortcut($odShortcutPath)
    $odShortcut.TargetPath = $targetBat
    $odShortcut.WorkingDirectory = $studioDir
    $odShortcut.IconLocation = "$iconFile,0"
    $odShortcut.Description = "Urdu 3D Post Studio - 4K Ultra-HD Poetry & Quote Studio"
    $odShortcut.Save()
    Write-Host "Updated OneDrive Desktop shortcut: $odShortcutPath"
}

# 3. Touch the file timestamp so Windows Explorer detects the icon update
(Get-Item $shortcutPath).LastWriteTime = (Get-Date)
if (Test-Path "$oneDriveDesktop\Urdu 3D Post Studio.lnk") {
    (Get-Item "$oneDriveDesktop\Urdu 3D Post Studio.lnk").LastWriteTime = (Get-Date)
}

# 4. Notify Windows Shell of Icon Change
try {
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($WshShell) | Out-Null
} catch {}

# Optional: Refresh Shell Icons via ie4uinit
try {
    Start-Process -FilePath "ie4uinit.exe" -ArgumentList "-show" -Wait -WindowStyle Hidden
} catch {}

Write-Host "Desktop icon successfully updated."
