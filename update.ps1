# AIM_TUNER_LAUNCHER - an update only replaces this file if its copy carries this line.
# Fetches the newest Aim Tuner, including this launcher, then opens it. Saved progress lives in the
# browser profile, so it is untouched. With no internet, or if anything goes wrong, the copy here opens.
# Anyone who can push to the repo can change what this runs, so only the owner should have push access.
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
        # Every file in the update, so new parts of the app arrive too, with two exceptions:
        # Start Aim Tuner.cmd is still running while this runs, and Windows reads it line by line, so it is
        # never replaced. This launcher is only replaced by one that parses and carries the marker line,
        # because a broken launcher could never fetch the fix. PowerShell has already read this file, so
        # replacing it now is safe; the new one runs next time.
        $launcher = Join-Path $new.FullName 'update.ps1'
        $problems = $null
        [System.Management.Automation.Language.Parser]::ParseFile($launcher, [ref]$null, [ref]$problems) | Out-Null
        $launcherOk = (Test-Path $launcher) -and -not $problems -and (Select-String -Path $launcher -Pattern '^# AIM_TUNER_LAUNCHER' -Quiet)
        Get-ChildItem $new.FullName -Recurse -File | ForEach-Object {
            $relative = $_.FullName.Substring($new.FullName.Length + 1)
            if ($relative -in 'Start Aim Tuner.cmd', 'version.txt') { return }
            if ($relative -eq 'update.ps1' -and -not $launcherOk) { return }
            $target = Join-Path $here $relative
            New-Item -ItemType Directory -Force (Split-Path $target) | Out-Null
            Copy-Item $_.FullName $target -Force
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
