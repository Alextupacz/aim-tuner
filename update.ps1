# Fetches the newest Aim Tuner, then opens it. Saved progress lives in the browser, so it is untouched.
# Only web files are replaced, never this script, so an update can't run anything outside the browser.
# With no internet, or if anything goes wrong, the copy already here simply opens.
$repo = 'tupaczalex04-bit/aim-tuner'
$here = $PSScriptRoot
$work = Join-Path ([IO.Path]::GetTempPath()) ('aim-tuner-' + [guid]::NewGuid())
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $versionFile = Join-Path $here 'version.txt'
    $local = 0
    if (Test-Path $versionFile) { $local = [int](Get-Content $versionFile -Raw).Trim() }
    $answer = (Invoke-WebRequest "https://raw.githubusercontent.com/$repo/main/version.txt" -UseBasicParsing -TimeoutSec 6).Content
    if ($answer -is [byte[]]) { $answer = [Text.Encoding]::ASCII.GetString($answer) }
    $latest = $answer.Trim()
    if ($latest -match '^\d+$' -and [int]$latest -gt $local) {
        New-Item -ItemType Directory $work | Out-Null
        $zip = Join-Path $work 'latest.zip'
        Invoke-WebRequest "https://github.com/$repo/archive/refs/heads/main.zip" -OutFile $zip -UseBasicParsing -TimeoutSec 30
        Expand-Archive $zip -DestinationPath $work
        $new = Get-ChildItem $work -Directory | Select-Object -First 1
        foreach ($needed in 'index.html', 'app.js', 'logic.js') {
            if (-not (Test-Path (Join-Path $new.FullName $needed))) { throw "update is missing $needed" }
        }
        foreach ($name in 'index.html', 'app.js', 'logic.js', 'icon.png', 'icon.ico', 'README.md') {
            Copy-Item (Join-Path $new.FullName $name) (Join-Path $here $name) -Force
        }
        Set-Content $versionFile $latest  # last, so an interrupted update simply tries again
    }
} catch {
    # Offline or GitHub unavailable: carry on with what's here.
} finally {
    Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}
# Open it like the original: its own Edge window with no tabs or address bar, and its own profile
# for saved progress. Without Edge, the normal browser opens it instead.
$page = [Uri]::new((Join-Path $here 'index.html')).AbsoluteUri + '?window=app'  # tells the page it is in its own window
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") |
    Where-Object { Test-Path $_ } | Select-Object -First 1
$saves = Join-Path $env:LOCALAPPDATA 'AimTuner'
$options = "--app=`"$page`" --user-data-dir=`"$saves`" --window-size=1280,800 --no-first-run --no-default-browser-check"

# The first time, a Desktop shortcut with the icon. It runs this launcher, so updates keep coming.
$desktop = if ($env:AIM_TUNER_DESKTOP) { $env:AIM_TUNER_DESKTOP } else { [Environment]::GetFolderPath('Desktop') }
$link = Join-Path $desktop 'Aim Tuner.lnk'
if (-not (Test-Path $link)) {
    try {
        $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
        $shortcut.TargetPath = Join-Path $PSHOME 'powershell.exe'
        $shortcut.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$PSCommandPath`""
        $shortcut.WorkingDirectory = $here
        $shortcut.IconLocation = (Join-Path $here 'icon.ico') + ',0'
        $shortcut.Description = 'Aim Tuner'
        $shortcut.Save()
    } catch {
        # No shortcut is fine; Start Aim Tuner still works.
    }
}

if ($env:AIM_TUNER_NO_OPEN) { "would open: $edge $options" }
elseif ($edge) { Start-Process $edge $options }
else { Start-Process (Join-Path $here 'index.html') }
