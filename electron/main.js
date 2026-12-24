const { app, BrowserWindow, ipcMain, dialog, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const zlib = require('zlib');
const { execFile } = require('child_process');

let mainWindow = null;
let isDocDirty = false;
let forceClosing = false;
let rendererReady = false;

const OPENABLE_FILE_EXTS = new Set(['.ppp', '.cdr', '.pdf', '.svg', '.json', '.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif']);

function extractOpenFileFromArgv(argv = []) {
  for (let i = 1; i < argv.length; i++) {
    const raw = String(argv[i] || '').trim();
    if (!raw || raw.startsWith('-')) continue;
    try {
      const resolved = path.resolve(raw);
      if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
        if (OPENABLE_FILE_EXTS.has(path.extname(resolved).toLowerCase())) {
          return resolved;
        }
      }
    } catch (_) { /* ignore invalid paths */ }
  }
  return null;
}

let pendingOpenFilePath = extractOpenFileFromArgv(process.argv);

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
}

function createWindow() {
  Menu.setApplicationMenu(null);
  mainWindow = new BrowserWindow({
    width: 1460,
    height: 910,
    minWidth: 820,
    minHeight: 620,
    frame: false,
    transparent: true,
    hasShadow: false,
    title: 'Perfection Per Pixel',
    icon: path.join(__dirname, '..', 'assets', 'ppp-icon.png'),
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  rendererReady = false;
  mainWindow.webContents.on('did-start-loading', () => { rendererReady = false; });

  mainWindow.on('maximize', () => {
    mainWindow?.webContents.send('window:maximized-changed', true);
  });
  mainWindow.on('unmaximize', () => {
    mainWindow?.webContents.send('window:maximized-changed', false);
  });

  mainWindow.on('close', (e) => {
    if (isDocDirty && !forceClosing) {
      e.preventDefault();
      mainWindow.webContents.send('app:confirm-close');
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

if (gotSingleInstanceLock) {
  app.on('second-instance', (_event, commandLine) => {
    const incomingPath = extractOpenFileFromArgv(commandLine);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
    if (incomingPath) {
      if (rendererReady && mainWindow && !mainWindow.isDestroyed()) {
        try {
          const buf = fs.readFileSync(incomingPath);
          classifyVectorFileOrBuffer(buf, incomingPath, path.basename(incomingPath)).then((payload) => {
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('app:open-file-payload', payload);
            }
          }).catch((err) => {
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('app:open-file-payload', { error: err.message });
            }
          });
        } catch (err) {
          mainWindow.webContents.send('app:open-file-payload', { error: err.message });
        }
      } else {
        pendingOpenFilePath = incomingPath;
      }
    }
  });

  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Scan Windows system fonts (.ttf / .otf) + user-imported fonts (.ttf / .otf / .woff / .woff2)
function getImportedFontsDir() {
  const dir = path.join(app.getPath('userData'), 'imported-fonts');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function getWebFontCacheDir() {
  const dir = path.join(app.getPath('userData'), 'web-font-cache');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function parseFontMetadata(fullPath, opentype) {
  const ext = path.extname(fullPath).toLowerCase();
  let family = path.basename(fullPath, ext).replace(/[-_](Regular|Bold|Italic|Medium|Light|SemiBold|ExtraBold|Black|Thin)$/i, '');
  let style = 'Regular';
  if (opentype && (ext === '.ttf' || ext === '.otf' || ext === '.woff')) {
    try {
      const buf = fs.readFileSync(fullPath);
      const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
      if (font?.names?.fontFamily) {
        family = font.names.fontFamily.en || Object.values(font.names.fontFamily)[0] || family;
      }
      if (font?.names?.fontSubfamily) {
        style = font.names.fontSubfamily.en || Object.values(font.names.fontSubfamily)[0] || style;
      }
    } catch (_) {}
  }
  return { family: String(family).trim(), style: String(style).trim(), ext };
}

function scanSystemFonts() {
  const dirs = [
    { dir: getImportedFontsDir(), imported: true },
    { dir: path.join(process.env.WINDIR || 'C:\\Windows', 'Fonts'), imported: false },
    process.env.LOCALAPPDATA
      ? { dir: path.join(process.env.LOCALAPPDATA, 'Microsoft', 'Windows', 'Fonts'), imported: false }
      : null
  ].filter(Boolean);

  const fontMap = new Map();
  let opentype = null;
  try {
    opentype = require('opentype.js');
  } catch (_) {}

  for (const { dir, imported } of dirs) {
    if (!fs.existsSync(dir)) continue;
    let files = [];
    try {
      files = fs.readdirSync(dir);
    } catch (_) {
      continue;
    }
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      const allowed = imported ? ['.ttf', '.otf', '.woff', '.woff2'] : ['.ttf', '.otf'];
      if (!allowed.includes(ext)) continue;
      const fullPath = path.join(dir, file);
      const { family, style } = parseFontMetadata(fullPath, opentype);
      if (!family) continue;
      if (!fontMap.has(family)) {
        fontMap.set(family, { family, imported, styles: [{ style, path: fullPath, ext }] });
      } else {
        const cur = fontMap.get(family);
        if (imported) cur.imported = true;
        cur.styles.push({ style, path: fullPath, ext });
      }
    }
  }
  const styleRank = (s) => {
    const low = String(s || '').toLowerCase();
    if (low === 'regular' || low === 'normal' || low === 'book') return 0;
    if (low === 'medium') return 1;
    if (low === 'bold') return 2;
    if (low === 'italic' || low === 'oblique') return 3;
    return 4;
  };
  return Array.from(fontMap.values())
    .map((entry) => ({
      ...entry,
      styles: entry.styles.sort((a, b) => styleRank(a.style) - styleRank(b.style))
    }))
    .sort((a, b) => a.family.localeCompare(b.family));
}

let cachedFonts = null;
ipcMain.handle('fonts:list', async () => {
  if (!cachedFonts) {
    cachedFonts = scanSystemFonts();
  }
  return cachedFonts;
});

ipcMain.handle('fonts:read', async (_event, filePath) => {
  if (!filePath || !fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
});

ipcMain.handle('fonts:read-base64', async (_event, filePath) => {
  if (!filePath || !fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath).toString('base64');
});

function importFontFilesSync(filePaths) {
  let opentype = null;
  try { opentype = require('opentype.js'); } catch (_) {}
  const destDir = getImportedFontsDir();
  const imported = [];
  const skipped = [];

  for (const srcPath of filePaths || []) {
    try {
      if (!srcPath || !fs.existsSync(srcPath)) continue;
      const ext = path.extname(srcPath).toLowerCase();
      if (!['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) {
        skipped.push(path.basename(srcPath));
        continue;
      }
      const baseName = path.basename(srcPath);
      const destPath = path.join(destDir, baseName);
      fs.copyFileSync(srcPath, destPath);
      const meta = parseFontMetadata(destPath, opentype);
      const dataBase64 = fs.readFileSync(destPath).toString('base64');
      imported.push({
        family: meta.family,
        style: meta.style,
        ext: ext.replace('.', ''),
        path: destPath,
        dataBase64
      });
    } catch (_) {
      skipped.push(path.basename(srcPath || 'font'));
    }
  }
  cachedFonts = null;
  return { imported, skipped };
}

ipcMain.handle('fonts:import', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Import Font Files (Figma / Adobe / Corel / Local)',
    filters: [
      { name: 'Font Files (*.ttf, *.otf, *.woff, *.woff2)', extensions: ['ttf', 'otf', 'woff', 'woff2'] }
    ],
    properties: ['openFile', 'multiSelections']
  });
  if (res.canceled || !res.filePaths.length) return null;
  return importFontFilesSync(res.filePaths);
});

ipcMain.handle('fonts:import-paths', async (_event, filePaths) => {
  return importFontFilesSync(filePaths);
});

function fetchUrlBuffer(url, headers = {}) {
  const https = require('https');
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchUrlBuffer(res.headers.location, headers).then(resolve, reject);
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.setTimeout(12000, () => { req.destroy(new Error('Timeout')); });
    req.on('error', reject);
  });
}

ipcMain.handle('fonts:fetch-web-ttf', async (_event, family, weight = 'normal') => {
  const clean = String(family || '').replace(/[^a-zA-Z0-9 _-]/g, '').trim();
  if (!clean) return null;
  const wantBold = String(weight || '').toLowerCase() === 'bold' || Number(weight) >= 600;
  const cacheFile = path.join(getWebFontCacheDir(), `${clean.replace(/\s+/g, '_')}_${wantBold ? '700' : '400'}.ttf`);
  const ua = {
    'User-Agent': 'Mozilla/5.0 (Linux; U; Android 2.2; en-us) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1'
  };
  try {
    if (fs.existsSync(cacheFile)) {
      const buf = fs.readFileSync(cacheFile);
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    }
    const encoded = encodeURIComponent(clean).replace(/%20/g, '+');
    let cssBuf = null;
    try {
      cssBuf = await fetchUrlBuffer(`https://fonts.googleapis.com/css2?family=${encoded}:wght@400;700`, ua);
    } catch (_) {
      cssBuf = await fetchUrlBuffer(`https://fonts.googleapis.com/css2?family=${encoded}`, ua);
    }
    const cssText = cssBuf.toString('utf8');
    const blocks = [...cssText.matchAll(/@font-face\s*\{([\s\S]*?)\}/gi)].map((m) => m[1]);
    const targetWeight = wantBold ? '700' : '400';
    let ttfUrl = null;
    for (const blk of blocks) {
      const wMatch = blk.match(/font-weight:\s*(\d+)/i);
      const uMatch = blk.match(/url\((https:\/\/[^)]+\.ttf)\)/i);
      if (uMatch && wMatch && wMatch[1] === targetWeight) {
        ttfUrl = uMatch[1];
        break;
      }
    }
    if (!ttfUrl) {
      const fallbackMatch = cssText.match(/url\((https:\/\/[^)]+\.ttf)\)/i);
      if (fallbackMatch) ttfUrl = fallbackMatch[1];
    }
    if (!ttfUrl) return null;
    const ttfBuf = await fetchUrlBuffer(ttfUrl);
    fs.writeFileSync(cacheFile, ttfBuf);
    return ttfBuf.buffer.slice(ttfBuf.byteOffset, ttfBuf.byteOffset + ttfBuf.byteLength);
  } catch (_) {
    return null;
  }
});
