# Kinetic Strike server - one-time setup on this PC.
# Installs Node.js if missing, installs the server's packages, and makes the server start
# by itself whenever you sign in to Windows (runs hidden, restarts if it stops).
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $here
function Have($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }

if (-not (Have node)) {
  Write-Host 'Installing Node.js LTS...'
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
}
Write-Host ('Node ' + (node -v))
Write-Host 'Installing server packages...'
npm install --omit=dev --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }

# Allow other devices on the home network to reach port 8790 (optional, for LAN play)
try { New-NetFirewallRule -DisplayName 'Kinetic Strike server' -Direction Inbound -Protocol TCP -LocalPort 8790 -Action Allow -ErrorAction Stop | Out-Null } catch { Write-Host '(firewall rule skipped - run as administrator to add it)' }

# Start automatically at sign-in, hidden
$name = 'KineticStrikeServer'
$cmd = Join-Path $here 'run.cmd'
$act = New-ScheduledTaskAction -Execute 'cmd.exe' -Argument "/c `"$cmd`"" -WorkingDirectory $here
$trg = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$set = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -Hidden
Unregister-ScheduledTask -TaskName $name -Confirm:$false -ErrorAction SilentlyContinue
Register-ScheduledTask -TaskName $name -Action $act -Trigger $trg -Settings $set -Description 'Kinetic Strike multiplayer server' | Out-Null
Start-ScheduledTask -TaskName $name
Start-Sleep 6
try { $h = Invoke-RestMethod http://localhost:8790/health; Write-Host "Server is running: $($h | ConvertTo-Json -Compress)" -ForegroundColor Green }
catch { Write-Host 'Server did not answer yet - check server.log in this folder' -ForegroundColor Yellow }
Write-Host 'Open http://localhost:8790 on this PC to play.'
