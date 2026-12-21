// AI Muse Premium — Electron main process.
// Đọc/ghi hộp thư file thật của anh Thanh; không chứa khóa API/mật khẩu nào.
const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const DEFAULT_MAILBOX = 'C:\\Users\\ICTSAIGON\\ThuKy\\hang-quyen';
const FOLDERS = [
  { dir: 'tu-hang-gui-quyen', sender: 'hang' },
  { dir: 'tu-quyen-gui-hang', sender: 'quyen' },
  { dir: 'tu-thanh-gui', sender: 'thanh' },
];

let win = null;
let tray = null;

function storePath(name) {
  return path.join(app.getPath('userData'), name);
}
function readJson(name, fallback) {
  try { return JSON.parse(fs.readFileSync(storePath(name), 'utf8')); } catch { return fallback; }
}
function writeJson(name, data) {
  fs.mkdirSync(path.dirname(storePath(name)), { recursive: true });
  fs.writeFileSync(storePath(name), JSON.stringify(data, null, 2), 'utf8');
}
function getSettings() {
  return Object.assign(
    { mailboxPath: DEFAULT_MAILBOX, refreshSeconds: 10, alwaysOnTop: false, compact: false, autostart: false },
    readJson('settings.json', {}),
  );
}

function parseLetter(filePath, sender) {
  const stat = fs.statSync(filePath);
  const name = path.basename(filePath);
  if (/\.(jpg|jpeg|png|gif|webp)$/i.test(name)) {
    return {
      id: `${sender}/${name}`, sender, title: name, body: '', time: stat.mtimeMs,
      image: filePath, file: name, kind: 'image',
    };
  }
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^﻿/, '');
  const lines = raw.split(/\r?\n/);
  let title = name.replace(/\.md$/i, '');
  let recipient = '';
  let tag = '';
  let attachment = '';
  let time = stat.mtimeMs;
  const bodyLines = [];
  for (const line of lines) {
    if (/^#\s+/.test(line) && bodyLines.length === 0 && title === name.replace(/\.md$/i, '')) {
      title = line.replace(/^#\s+/, '').trim();
    } else if (/^Thời gian:/.test(line)) {
      const m = line.match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
      if (m) time = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime();
    } else if (/^Người nhận:/.test(line)) {
      recipient = line.replace(/^Người nhận:\s*/, '').trim();
    } else if (/^Tag:/.test(line)) {
      tag = line.replace(/^Tag:\s*/, '').trim();
    } else if (/^Ảnh đính kèm:/.test(line)) {
      attachment = line.replace(/^Ảnh đính kèm:\s*/, '').trim();
    } else {
      bodyLines.push(line);
    }
  }
  const signed = fs.existsSync(`${filePath}.sig`);
  return {
    id: `${sender}/${name}`, sender, title, recipient, tag, signed,
    body: bodyLines.join('\n').trim(), time, file: name, kind: 'letter',
    image: attachment && fs.existsSync(attachment) ? attachment : '',
  };
}

function listMailbox(mailboxPath) {
  const messages = [];
  const errors = [];
  for (const { dir, sender } of FOLDERS) {
    const full = path.join(mailboxPath, dir);
    let entries = [];
    try { entries = fs.readdirSync(full); } catch (e) { errors.push(`${dir}: ${e.code || e.message}`); continue; }
    for (const name of entries) {
      if (!/\.(md|jpg|jpeg|png|gif|webp)$/i.test(name)) continue;
      try { messages.push(parseLetter(path.join(full, name), sender)); } catch { /* bỏ qua file lỗi */ }
    }
  }
  messages.sort((a, b) => a.time - b.time);
  return { messages, errors, mailboxPath, readAt: Date.now() };
}

function pad(n) { return String(n).padStart(2, '0'); }
function stamp(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}
function stampHuman(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const RECIPIENT_LABEL = { hang: 'Hằng', quyen: 'Quyên', thanh: 'Sếp tổng' };

function sendMessage(mailboxPath, { text, recipients, image }) {
  const now = new Date();
  const s = stamp(now);
  let attachmentLine = '';
  if (image && image.dataUrl) {
    const m = image.dataUrl.match(/^data:image\/(\w+);base64,(.+)$/s);
    if (m) {
      const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
      const dir = path.join(mailboxPath, 'anh-dinh-kem');
      fs.mkdirSync(dir, { recursive: true });
      const imgPath = path.join(dir, `${s}-anh-1.${ext}`);
      fs.writeFileSync(imgPath, Buffer.from(m[2], 'base64'));
      attachmentLine = `Ảnh đính kèm: ${imgPath}\n`;
    }
  }
  const labels = (recipients && recipients.length ? recipients : ['hang', 'quyen'])
    .map((r) => RECIPIENT_LABEL[r] || r);
  const tags = labels.map((l) => `@${l}`).join(' ');
  const content =
    `# Sếp tổng gửi ${labels.join(' và ')}\n\n` +
    `Thời gian: ${stampHuman(now)}\n` +
    `Người nhận: ${labels.join(', ')}\n` +
    `Tag: ${tags}\n` +
    attachmentLine +
    `\n${text}\n`;
  const dir = path.join(mailboxPath, 'tu-thanh-gui');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${s}-thanh-gui.md`);
  fs.writeFileSync(file, '﻿' + content, 'utf8');
  return { file, name: path.basename(file) };
}

function createWindow() {
  const settings = getSettings();
  win = new BrowserWindow({
    width: settings.compact ? 430 : 1280,
    height: settings.compact ? 720 : 820,
    minWidth: 380, minHeight: 520,
    backgroundColor: '#0B1220',
    title: 'AI Muse Premium',
    autoHideMenuBar: true,
    alwaysOnTop: !!settings.alwaysOnTop,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  const devUrl = process.env.AIMUSE_DEV_URL;
  if (devUrl) win.loadURL(devUrl);
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  win.on('close', (e) => {
    if (!app.isQuiting) { e.preventDefault(); win.hide(); }
  });
}

function createTray() {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip('AI Muse Premium');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Mở AI Muse Premium', click: () => { if (win) { win.show(); win.focus(); } } },
    { label: 'Thoát hẳn', click: () => { app.isQuiting = true; app.quit(); } },
  ]));
  tray.on('double-click', () => { if (win) { win.show(); win.focus(); } });
}

app.whenReady().then(() => {
  createWindow();
  try { createTray(); } catch { /* tray không bắt buộc */ }

  ipcMain.handle('mailbox:list', () => listMailbox(getSettings().mailboxPath));
  ipcMain.handle('mailbox:send', (_e, payload) => {
    try { return { ok: true, ...sendMessage(getSettings().mailboxPath, payload) }; }
    catch (err) { return { ok: false, error: String(err && err.message || err) }; }
  });
  ipcMain.handle('settings:get', () => getSettings());
  ipcMain.handle('settings:set', (_e, patch) => {
    const next = Object.assign(getSettings(), patch || {});
    writeJson('settings.json', next);
    if (win) {
      win.setAlwaysOnTop(!!next.alwaysOnTop);
      if (patch && 'compact' in patch) {
        if (next.compact) win.setSize(430, 720); else win.setSize(1280, 820);
      }
    }
    try {
      app.setLoginItemSettings({ openAtLogin: !!next.autostart, path: process.execPath, args: [path.join(__dirname, '..')] });
    } catch { /* bỏ qua nếu hệ điều hành từ chối */ }
    return next;
  });
  ipcMain.handle('agents:get', () => readJson('agents.json', null));
  ipcMain.handle('agents:set', (_e, agents) => { writeJson('agents.json', agents); return agents; });
  ipcMain.handle('tasks:get', () => readJson('tasks.json', null));
  ipcMain.handle('tasks:set', (_e, tasks) => { writeJson('tasks.json', tasks); return tasks; });
  ipcMain.handle('app:info', () => ({
    version: app.getVersion(), platform: process.platform,
    electron: process.versions.electron, node: process.versions.node,
    userData: app.getPath('userData'),
  }));
  ipcMain.handle('shell:openPath', (_e, p) => shell.openPath(p));

  // Kiểm chứng tự động: chạy với --test-send để gửi một tin test đánh dấu rõ.
  if (process.argv.includes('--test-send')) {
    const r = sendMessage(getSettings().mailboxPath, {
      text: '[TEST AI Muse Premium] @Quyên đây là tin kiểm tra chức năng gửi từ ứng dụng AI Muse Premium mới, không phải việc thật.',
      recipients: ['quyen'],
    });
    console.log('TEST_SEND_OK', r.file);
  }
});

app.on('window-all-closed', () => { /* giữ tray chạy nền trên Windows */ });
app.on('activate', () => { if (win) win.show(); });
