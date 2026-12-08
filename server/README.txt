KINETIC STRIKE - MULTIPLAYER SERVER (runs on the NUC)

1. Right-click install.ps1 > Run with PowerShell (or run SETUP.cmd as administrator).
   Installs Node.js if needed, the server packages, and makes the server start at sign-in.
   Test: open http://localhost:8790 on the NUC, press MULTIPLAYER.
2. Internet play: once spingrind.com is on Cloudflare, run tunnel.ps1 as administrator.
   Players then open https://play.spingrind.com (or the game on Netlify; it connects to
   wss://play.spingrind.com/ws by default).
Battles run in hidden Microsoft Edge tabs on the NUC. Log: server.log in this folder.
To update the game: replace public\index.html. The server picks it up for new battles.
