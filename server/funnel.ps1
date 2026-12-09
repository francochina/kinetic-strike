# Puts the Kinetic Strike server on the internet with Tailscale Funnel:
# a fixed https address like https://nuc.tail1234.ts.net with a real certificate.
# Free, no domain, no router changes. Run after SETUP.cmd.
$ErrorActionPreference = 'Continue'
function Ts { & "$env:ProgramFiles\Tailscale\tailscale.exe" @args }
if (-not (Test-Path "$env:ProgramFiles\Tailscale\tailscale.exe")) {
  Write-Host 'Installing Tailscale...'
  winget install -e --id Tailscale.Tailscale --accept-source-agreements --accept-package-agreements
  Start-Sleep 5
}
$st = Ts status --json 2>$null | ConvertFrom-Json
if (-not $st -or $st.BackendState -ne 'Running') {
  Write-Host 'A browser window opens: sign in to Tailscale (a free Google, Microsoft or GitHub login is fine).' -ForegroundColor Yellow
  Ts up
}
Write-Host 'Turning on Funnel for port 8790...'
Write-Host '(The first time, Tailscale may print a link to enable HTTPS and Funnel for your account: open it, approve, then run this again.)' -ForegroundColor Yellow
Ts funnel --bg 8790
Start-Sleep 3
$st = Ts status --json | ConvertFrom-Json
$name = $st.Self.DNSName.TrimEnd('.')
if ($name) {
  $url = "https://$name"
  Set-Content -Path (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'SERVER-ADDRESS.txt') -Value $url
  try { Invoke-RestMethod "$url/health" | Out-Host; Write-Host "`nOnline at $url" -ForegroundColor Green } catch { Write-Host "`nAddress: $url (can take a minute to come up)" -ForegroundColor Yellow }
  Write-Host 'Players can open that address to play, or type it in the Server box under MULTIPLAYER.'
}
