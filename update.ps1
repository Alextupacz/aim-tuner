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
if (-not $env:AIM_TUNER_NO_OPEN) { Start-Process (Join-Path $here 'index.html') }
