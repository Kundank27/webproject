# Installs everything the tools need on a Windows PC. Safe to run again: it skips what is already there.
#   powershell -ExecutionPolicy Bypass -File tools\setup.ps1            everything (about 7 GB)
#   powershell -ExecutionPolicy Bypass -File tools\setup.ps1 -NoImageAI  only the cut-out tool, the site checker and the 3D model finder
param([switch]$NoImageAI)
$ErrorActionPreference = 'Stop'
$tools = $PSScriptRoot
$studio = if ($env:AI_STUDIO) { $env:AI_STUDIO } else { Join-Path (Split-Path (Split-Path $tools)) 'ai-studio' }
function Test-Tool($name) { $c = Get-Command $name -ErrorAction SilentlyContinue; return ($c -and $c.Source -notlike '*WindowsApps*') }
function Install-Tool($name, $id) {
  if (Test-Tool $name) { "ok       $name"; return }
  "install  $name"
  winget install --id $id -e --accept-source-agreements --accept-package-agreements
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
  if (-not (Test-Tool $name)) { throw "$name was installed but is not found yet. Open a new terminal and run this again." }
}
function Get-Model($file, $url, $bytes) {
  $to = Join-Path $studio $file
  if ((Test-Path $to) -and ($bytes -eq 0 -or (Get-Item $to).Length -eq $bytes)) { "ok       $file"; return }
  "download $file"
  curl.exe -L --fail --retry 5 -C - -o $to $url
  if ($LASTEXITCODE -ne 0) { throw "Download failed: $url" }
  if ($bytes -ne 0 -and (Get-Item $to).Length -ne $bytes) { throw "$file has the wrong size. Delete it and run this again." }
}
Install-Tool python Python.Python.3.13
Install-Tool node OpenJS.NodeJS.LTS

$py = Join-Path $tools '.venv\Scripts\python.exe'
if (-not (Test-Path $py)) { python -m venv (Join-Path $tools '.venv'); if ($LASTEXITCODE -ne 0) { throw 'Could not make the Python environment' } }
& $py -m pip install --quiet --disable-pip-version-check -r (Join-Path $tools 'requirements.txt'); if ($LASTEXITCODE -ne 0) { throw 'pip failed' }
"ok       python packages"
Push-Location (Join-Path $tools 'check'); npm.cmd install --silent --no-audit --no-fund; $npm = $LASTEXITCODE; Pop-Location; if ($npm -ne 0) { throw 'npm failed' }
"ok       site checker"
Push-Location (Join-Path $tools '3d'); npm.cmd install --silent --no-audit --no-fund; $npm = $LASTEXITCODE; Pop-Location; if ($npm -ne 0) { throw 'npm failed' }
"ok       3D model finder"
Push-Location (Join-Path $tools 'build'); npm.cmd install --silent --no-audit --no-fund; $npm = $LASTEXITCODE; Pop-Location; if ($npm -ne 0) { throw 'npm failed' }
"ok       page builder"

New-Item -ItemType Directory -Force (Join-Path $studio 'models') | Out-Null
$hf = 'https://huggingface.co'
Get-Model 'models\isnet.onnx' "$hf/tomjackson2023/rembg/resolve/main/isnet-general-use.onnx" 178648008
Get-Model 'models\depth-anything-v2-small.onnx' "$hf/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx" 99060839
if (Test-Path (Join-Path $studio 'realesrgan\realesrgan-ncnn-vulkan.exe')) { "ok       picture sharpener" } else {
  Get-Model 'realesrgan.zip' 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip' 0
  Expand-Archive (Join-Path $studio 'realesrgan.zip') (Join-Path $studio 'realesrgan') -Force; "ok       picture sharpener"
}
if (-not $NoImageAI) {
  Get-Model 'models\ae.safetensors' "$hf/Comfy-Org/Lumina_Image_2.0_Repackaged/resolve/main/split_files/vae/ae.safetensors" 335304388
  Get-Model 'models\qwen.gguf' "$hf/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf" 2497281120
  Get-Model 'models\z-q4.gguf' "$hf/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q4_0.gguf" 3683370944
  if (Test-Path (Join-Path $studio 'sd\sd-cli.exe')) { "ok       image engine" } else {
    Get-Model 'sd.zip' 'https://github.com/leejet/stable-diffusion.cpp/releases/download/master-1300-43c763e/sd-master-43c763e-bin-win-vulkan-x64.zip' 32961382
    Expand-Archive (Join-Path $studio 'sd.zip') (Join-Path $studio 'sd') -Force; "ok       image engine"
  }
}
"Done. Models are in $studio"
