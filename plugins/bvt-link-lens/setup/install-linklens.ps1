<#
  BVT Link Lens 1.9 - one-click setup for Windows 10/11 (PowerShell 5.1 or 7).

  What it does, in order (nothing runs in the background afterwards):
    1. uv (Astral, MIT/Apache-2.0) and ffmpeg (Gyan build) through winget, if they are missing.
    2. A private Python 3.13 with exactly the package versions in mcpb\uv.lock, under %LOCALAPPDATA%\BVT\LinkLens.
    3. The Link Lens scripts, and a "linklens" command in that folder.
    4. With -Translate: the official llama.cpp b12900 build (CPU, or Vulkan with -Gpu for AMD cards such as the RX 580),
       checked by SHA-256 before it is unpacked, for on-device translation and rich frame descriptions.
  It never asks for passwords or keys, and changes no system settings beyond adding the install folder to your user PATH.

  Run from this folder:   powershell -ExecutionPolicy Bypass -File .\install-linklens.ps1 [-Translate] [-Gpu]
#>
param([switch]$Translate, [switch]$Gpu)
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$plugin = Split-Path -Parent $here
$dest = Join-Path $env:LOCALAPPDATA "BVT\LinkLens"
$llamaTag = "b12900"
$llamaZips = @{
  "cpu"    = @{ file = "llama-b12900-bin-win-cpu-x64.zip";    sha = "a42bf47b04636cc41a7bde6f3c8da2ce42435d8d8f5403123dc172aaf64316cc" }
  "vulkan" = @{ file = "llama-b12900-bin-win-vulkan-x64.zip"; sha = "7434b12aca65439475cf5c91d7cc48d08c3e4ee13ca804aaab0dc21aae9e4585" }
}

function Say($text) { Write-Host "  $text" }
function Have($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
}

Write-Host "BVT Link Lens setup -> $dest"

# 1. uv and ffmpeg
if (-not (Have "winget")) { throw "winget is missing: install 'App Installer' from the Microsoft Store, then run this again." }
if (-not (Have "uv")) {
  Say "installing uv (Astral) with winget ..."
  winget install --id astral-sh.uv -e --accept-source-agreements --accept-package-agreements | Out-Null
  Refresh-Path
}
if (-not (Have "ffmpeg")) {
  Say "installing ffmpeg (Gyan build) with winget ..."
  winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements | Out-Null
  Refresh-Path
}
if (-not (Have "uv")) { throw "uv is still not on the PATH: open a new PowerShell window and run this again." }

# 2. Python and the locked packages
New-Item -ItemType Directory -Force -Path $dest | Out-Null
Copy-Item (Join-Path $plugin "mcpb\pyproject.toml") $dest -Force
Copy-Item (Join-Path $plugin "mcpb\uv.lock") $dest -Force
Say "installing Python 3.13 and the pinned packages (first time: a few minutes) ..."
uv sync --frozen --python 3.13 --directory $dest
if ($LASTEXITCODE -ne 0) { throw "uv sync failed (see above)." }

# 3. Scripts and the linklens command
$src = Join-Path $dest "src"
New-Item -ItemType Directory -Force -Path $src | Out-Null
Copy-Item (Join-Path $plugin "skills\bvt-link-lens\scripts\*.py") $src -Force
$launcher = Join-Path $dest "linklens.cmd"
Set-Content -Path $launcher -Encoding ASCII -Value "@echo off`r`nuv run --frozen --directory `"%~dp0.`" python `"%~dp0src\lens.py`" %*"
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not ($userPath -split ";" | Where-Object { $_ -eq $dest })) {
  [Environment]::SetEnvironmentVariable("Path", ($userPath.TrimEnd(";") + ";" + $dest), "User")
  Say "added $dest to your user PATH (new windows will find 'linklens')"
}

# 4. Optional: llama.cpp for translation and rich descriptions
if ($Translate) {
  $kind = if ($Gpu) { "vulkan" } else { "cpu" }
  $z = $llamaZips[$kind]
  $zip = Join-Path $env:TEMP $z.file
  Say "downloading llama.cpp $llamaTag ($kind) ..."
  Invoke-WebRequest -UseBasicParsing -Uri "https://github.com/ggml-org/llama.cpp/releases/download/$llamaTag/$($z.file)" -OutFile $zip
  $got = (Get-FileHash -Algorithm SHA256 -Path $zip).Hash.ToLower()
  if ($got -ne $z.sha) { Remove-Item $zip -Force; throw "llama.cpp download does not match its SHA-256 ($got): not installed." }
  $ll = Join-Path $dest "llama"
  if (Test-Path $ll) { Remove-Item $ll -Recurse -Force }
  Expand-Archive -Path $zip -DestinationPath $ll -Force
  Remove-Item $zip -Force
  $server = Get-ChildItem -Path $ll -Recurse -Filter "llama-server.exe" | Select-Object -First 1
  if (-not $server) { throw "llama-server.exe not found in the download." }
  [Environment]::SetEnvironmentVariable("LENS_LLAMA_SERVER", $server.FullName, "User")
  $env:LENS_LLAMA_SERVER = $server.FullName
  if ($Gpu) { [Environment]::SetEnvironmentVariable("LENS_LLAMA_GPU", "1", "User"); $env:LENS_LLAMA_GPU = "1" }
  Say "llama.cpp ready: $($server.FullName)"
}

Write-Host ""
Write-Host "Done. Check what works on this PC:"
& $launcher doctor
Write-Host ""
Write-Host "Use it from any new window, for example:  linklens add lens-work C:\path\to\video.mp4   then   linklens study lens-work"
