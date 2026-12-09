KINETIC STRIKE - MULTIPLAYER SERVER (runs on the NUC)

1. Double-click SETUP.cmd
   Installs Node.js if needed, the server packages, and makes the server start every
   time you sign in to Windows. Test: open http://localhost:8790 on the NUC.

2. Double-click ONLINE.cmd
   Installs Tailscale and turns on Funnel. Sign in when the browser opens (free).
   It prints the server's fixed internet address, e.g. https://nuc.tail1234.ts.net,
   and saves it in SERVER-ADDRESS.txt. No domain and no router settings needed.
   Funnel keeps running in the background and survives restarts.

3. Players open that address in their browser and press MULTIPLAYER,
   or type the address in the Server box of the game on Netlify.

Battles run in hidden Microsoft Edge windows on the NUC. Log: server.log in this folder.
To update the game: replace public\index.html (new battles use it).
