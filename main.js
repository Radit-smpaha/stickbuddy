const { app, BrowserWindow, Tray, Menu, screen, globalShortcut, nativeImage, ipcMain } = require('electron');

if (!app.requestSingleInstanceLock()) app.quit();
if (process.platform === 'linux') app.disableHardwareAcceleration(); // needed for transparency on many distros

const { spawn } = require('child_process');
let win, tray, timer = null, topTimer = null, enabled = true, talk = true, react = true, fw = null, settingsOpen = false, hoverLast = false;

function makeIcon() {
  const s = 16, buf = Buffer.alloc(s * s * 4);
  const px = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= s || y >= s) return; const i = (y * s + x) * 4; buf[i] = 40; buf[i + 1] = 140; buf[i + 2] = 255; buf[i + 3] = 255; };
  const line = (x0, y0, x1, y1) => { for (let k = 0; k <= 24; k++) { const t = k / 24; px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); } };
  for (let a = 0; a < 28; a++) px(8 + Math.cos(a / 28 * 6.283) * 2.4, 3 + Math.sin(a / 28 * 6.283) * 2.4);
  line(8, 5.5, 8, 10); line(4, 7.5, 12, 7.5); line(8, 10, 5, 15); line(8, 10, 11, 15);
  return nativeImage.createFromBitmap(buf, { width: s, height: s });
}

const disp = () => screen.getPrimaryDisplay();

function sendConfig() {
  const d = disp();
  win.webContents.send('config', { floorY: d.workArea.y + d.workArea.height - d.bounds.y, talk });
}

function createWindow() {
  const b = disp().bounds;
  win = new BrowserWindow({
    x: b.x, y: b.y, width: b.width, height: b.height,
    transparent: true, frame: false, alwaysOnTop: true, skipTaskbar: true,
    focusable: false, hasShadow: false, resizable: false, movable: false,
    fullscreenable: false, show: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.setIgnoreMouseEvents(true); // clicks pass straight through to your apps
  win.loadFile('index.html');
  win.webContents.on('did-finish-load', () => { sendConfig(); if (enabled) enable(); });
}

// the window is click-through, except while the cursor is over the stickman (so you can grab him)
ipcMain.on('hover', (e, h) => { hoverLast = !!h; if (win && enabled && !settingsOpen) win.setIgnoreMouseEvents(!h); });

// while the settings panel is open the window must receive clicks so the panel is usable
ipcMain.on('settings', (e, open) => {
  settingsOpen = !!open;
  if (win) win.setIgnoreMouseEvents(settingsOpen ? false : !hoverLast);
});

// Watches which app is in front (Windows only) and tells the stickman. Reads only the app name + window title, nothing leaves your PC.
function startFocus() {
  if (process.platform !== 'win32' || fw || !react || !enabled) return;
  const ps = [
    '[Console]::OutputEncoding = [Text.Encoding]::UTF8',
    'Add-Type @"',
    'using System; using System.Text; using System.Runtime.InteropServices;',
    'public class FG {',
    '  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();',
    '  [DllImport("user32.dll")] public static extern int GetWindowThreadProcessId(IntPtr h, out int pid);',
    '  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);',
    '}',
    '"@',
    '$last = ""',
    'while ($true) {',
    '  try {',
    '    $h = [FG]::GetForegroundWindow(); $id = 0',
    '    [void][FG]::GetWindowThreadProcessId($h, [ref]$id)',
    '    $sb = New-Object System.Text.StringBuilder 256',
    '    [void][FG]::GetWindowText($h, $sb, 256)',
    '    $n = (Get-Process -Id $id -ErrorAction Stop).ProcessName; $t = $sb.ToString()',
    '    if ($n -eq "ApplicationFrameHost" -and $t) { $n = $t }',
    '    $cur = "$n|$t"',
    '    if ($cur -ne $last) { $last = $cur; Write-Output $cur }',
    '  } catch {}',
    '  Start-Sleep -Milliseconds 700',
    '}'
  ].join('\n');
  fw = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { windowsHide: true });
  let buf = '';
  fw.stdout.on('data', d => {
    buf += d.toString();
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      const j = line.indexOf('|');
      if (j > 0 && win && enabled) win.webContents.send('focus', { proc: line.slice(0, j), title: line.slice(j + 1) });
    }
  });
  fw.on('exit', () => { fw = null; });
  fw.on('error', () => { fw = null; });
}
function stopFocus() { if (fw) { fw.kill(); fw = null; } }

function enable() {
  enabled = true;
  win.showInactive();
  win.setAlwaysOnTop(true, 'screen-saver');
  win.webContents.send('welcome');
  const b = disp().bounds;
  timer = timer || setInterval(() => {
    const p = screen.getCursorScreenPoint();
    win.webContents.send('cursor', { x: p.x - b.x, y: p.y - b.y });
  }, 16);
  topTimer = topTimer || setInterval(() => { win.setAlwaysOnTop(true, 'screen-saver'); win.moveTop(); }, 3000);
  startFocus();
  rebuildMenu();
}

function disable() {
  enabled = false;
  clearInterval(timer); timer = null;
  clearInterval(topTimer); topTimer = null;
  stopFocus();
  win.setIgnoreMouseEvents(true);
  win.hide();
  rebuildMenu();
}

const toggle = () => (enabled ? disable() : enable());

function rebuildMenu() {
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Stickman enabled  (Ctrl+Alt+S)', type: 'checkbox', checked: enabled, click: toggle },
    { label: 'Let him talk', type: 'checkbox', checked: talk, click: i => { talk = i.checked; sendConfig(); } },
    { label: 'React to the apps I open', type: 'checkbox', checked: react, click: i => { react = i.checked; react ? startFocus() : stopFocus(); } },
    { label: 'Start with system', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin, click: i => app.setLoginItemSettings({ openAtLogin: i.checked }) },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ]));
}

app.whenReady().then(() => {
  if (process.platform === 'darwin') app.dock.hide();
  tray = new Tray(makeIcon());
  tray.setToolTip('StickBuddy v' + app.getVersion() + ' — click to toggle');
  tray.on('click', toggle);
  rebuildMenu();
  createWindow();
  globalShortcut.register('Control+Alt+S', toggle);
  screen.on('display-metrics-changed', () => { win.setBounds(disp().bounds); sendConfig(); });
});

app.on('window-all-closed', () => {});
app.on('will-quit', () => { stopFocus(); globalShortcut.unregisterAll(); });
