# Puts the server on the internet at https://play.spingrind.com through a Cloudflare Tunnel.
# Needs: spingrind.com added to a (free) Cloudflare account, with GoDaddy's nameservers
# switched to the two Cloudflare gives you. No router ports are opened.
$ErrorActionPreference = 'Stop'
$host_ = 'play.spingrind.com'; $tn = 'kinetic-strike'
if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
  winget install -e --id Cloudflare.cloudflared --accept-source-agreements --accept-package-agreements
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
}
$cf = Join-Path $env:USERPROFILE '.cloudflared'
if (-not (Test-Path (Join-Path $cf 'cert.pem'))) { Write-Host 'A browser window opens: sign in to Cloudflare and pick spingrind.com'; cloudflared tunnel login }
$list = cloudflared tunnel list --output json | ConvertFrom-Json
$t = $list | Where-Object name -eq $tn
if (-not $t) { cloudflared tunnel create $tn | Out-Host; $t = (cloudflared tunnel list --output json | ConvertFrom-Json) | Where-Object name -eq $tn }
cloudflared tunnel route dns --overwrite-dns $tn $host_ | Out-Host
$cfg = @"
tunnel: $($t.id)
credentials-file: $cf\$($t.id).json
ingress:
  - hostname: $host_
    service: http://localhost:8790
  - service: http_status:404
"@
Set-Content -Path (Join-Path $cf 'config.yml') -Value $cfg -Encoding ascii
Write-Host 'Installing the tunnel as a Windows service (needs administrator)...'
$sys = 'C:\Windows\System32\config\systemprofile\.cloudflared'
New-Item -ItemType Directory -Force $sys | Out-Null
Copy-Item (Join-Path $cf 'config.yml'), (Join-Path $cf "$($t.id).json") $sys -Force
(Get-Content (Join-Path $sys 'config.yml')) -replace [regex]::Escape($cf), $sys | Set-Content (Join-Path $sys 'config.yml') -Encoding ascii
cloudflared service install 2>$null; Start-Service cloudflared -ErrorAction SilentlyContinue
Start-Sleep 8
try { Invoke-RestMethod "https://$host_/health" | Out-Host; Write-Host "Online at https://$host_" -ForegroundColor Green } catch { Write-Host 'Not reachable yet - DNS can take a few minutes after the nameserver change.' -ForegroundColor Yellow }
