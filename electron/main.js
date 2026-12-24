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

function parseZipEntries(buf) {
  const entries = [];
  if (!buf || buf.length < 30) return entries;
  // Find End of Central Directory (0x06054b50) for accurate sizes even when data descriptors are used
  let eocdOff = -1;
  const minOff = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minOff; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOff = i;
      break;
    }
  }
  if (eocdOff >= 0) {
    const cdCount = buf.readUInt16LE(eocdOff + 10);
    let cdOff = buf.readUInt32LE(eocdOff + 16);
    for (let idx = 0; idx < cdCount && cdOff + 46 <= buf.length; idx++) {
      if (buf.readUInt32LE(cdOff) !== 0x02014b50) break;
      const method = buf.readUInt16LE(cdOff + 10);
      const compSize = buf.readUInt32LE(cdOff + 20);
      const nameLen = buf.readUInt16LE(cdOff + 28);
      const extraLen = buf.readUInt16LE(cdOff + 30);
      const commentLen = buf.readUInt16LE(cdOff + 32);
      const localOff = buf.readUInt32LE(cdOff + 42);
      const name = buf.slice(cdOff + 46, cdOff + 46 + nameLen).toString('utf8');
      cdOff += 46 + nameLen + extraLen + commentLen;
      if (localOff + 30 > buf.length || buf.readUInt32LE(localOff) !== 0x04034b50) continue;
      const lNameLen = buf.readUInt16LE(localOff + 26);
      const lExtraLen = buf.readUInt16LE(localOff + 28);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      if (dataStart + compSize > buf.length || compSize === 0) continue;
      const raw = buf.slice(dataStart, dataStart + compSize);
      try {
        const data = method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null;
        if (data) entries.push({ name, data });
      } catch (_) {}
    }
  }
  return entries;
}

function dibToBmpDataUrl(dib) {
  if (!dib || dib.length < 40) return null;
  const headerSize = dib.readUInt32LE(0);
  if (headerSize < 12 || headerSize > 124) return null;
  const bpp = dib.readUInt16LE(14);
  const colorsUsed = dib.readUInt32LE(32);
  const paletteEntries = bpp <= 8 ? (colorsUsed || (1 << bpp)) : 0;
  const pixelOffset = 14 + headerSize + paletteEntries * 4;
  const fileHeader = Buffer.alloc(14);
  fileHeader.write('BM', 0, 'ascii');
  fileHeader.writeUInt32LE(14 + dib.length, 2);
  fileHeader.writeUInt32LE(pixelOffset, 10);
  return `data:image/bmp;base64,${Buffer.concat([fileHeader, dib]).toString('base64')}`;
}

function extractFromRiffCdr(buf) {
  const images = [];
  const texts = [];
  const walk = (start, end) => {
    let pos = start;
    while (pos + 8 <= end) {
      const id = buf.slice(pos, pos + 4).toString('ascii');
      const size = buf.readUInt32LE(pos + 4);
      const dataStart = pos + 8;
      const dataEnd = Math.min(end, dataStart + size);
      if (id === 'RIFF' || id === 'LIST') {
        if (dataStart + 4 <= dataEnd) walk(dataStart + 4, dataEnd);
      } else if (id === 'DISP' && dataEnd - dataStart > 44) {
        const cfType = buf.readUInt32LE(dataStart);
        if (cfType === 8) {
          const url = dibToBmpDataUrl(buf.slice(dataStart + 4, dataEnd));
          if (url) images.push({ name: 'CDR Preview.bmp', dataUrl: url });
        }
      } else if (id === 'bmp ' || id === 'dib ') {
        const chunk = buf.slice(dataStart, dataEnd);
        if (chunk.slice(0, 2).toString('ascii') === 'BM') {
          images.push({ name: 'CDR Bitmap.bmp', dataUrl: `data:image/bmp;base64,${chunk.toString('base64')}` });
        } else {
          const url = dibToBmpDataUrl(chunk);
          if (url) images.push({ name: 'CDR Bitmap.bmp', dataUrl: url });
        }
      }
      pos = dataStart + size + (size % 2);
      if (pos <= start) break;
    }
  };
  if (buf.length >= 12 && buf.slice(0, 4).toString('ascii') === 'RIFF') {
    walk(0, buf.length);
  }
  // Scan for embedded PNG/JPEG streams inside binary CDR chunks as fallback
  if (!images.length) {
    const pngSig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
    const iend = Buffer.from('IEND');
    let idx = buf.indexOf(pngSig);
    while (idx >= 0 && images.length < 8) {
      const endIdx = buf.indexOf(iend, idx + 8);
      if (endIdx > idx) {
        const pngBuf = buf.slice(idx, Math.min(buf.length, endIdx + 8));
        images.push({ name: `Embedded Image ${images.length + 1}.png`, dataUrl: `data:image/png;base64,${pngBuf.toString('base64')}` });
        idx = buf.indexOf(pngSig, endIdx + 8);
      } else break;
    }
  }
  return { images, texts };
}

const COREL_MISSING_MSG = 'Native .cdr open/export of proprietary CorelDRAW binaries requires CorelDRAW to be installed on this Windows PC (no CorelDRAW COM installation was detected).\n\nExport as SVG, PDF, or EPS instead — CorelDRAW imports all of those with editable vector paths and text.';

function runPowerShellScript(scriptText, timeoutMs = 45000) {
  return new Promise((resolve, reject) => {
    if (process.platform !== 'win32') {
      return reject(new Error('CorelDRAW COM automation is only supported on Windows.'));
    }
    const encoded = Buffer.from(scriptText, 'utf16le').toString('base64');
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
      { timeout: timeoutMs, windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          const msg = (stderr || stdout || err.message || 'PowerShell error').trim();
          return reject(new Error(msg));
        }
        resolve((stdout || '').trim());
      }
    );
  });
}

async function findCorelDrawProgId() {
  if (process.platform !== 'win32') return null;
  try {
    const script = `
if (Test-Path 'Registry::HKEY_CLASSES_ROOT\\CorelDRAW.Application') {
  Write-Output 'CorelDRAW.Application'
  exit 0
}
for ($v = 30; $v -ge 12; $v--) {
  if (Test-Path "Registry::HKEY_CLASSES_ROOT\\CorelDRAW.Application.$v") {
    Write-Output "CorelDRAW.Application.$v"
    exit 0
  }
}`;
    const out = await runPowerShellScript(script, 8000);
    return out ? out.split(/\r?\n/)[0].trim() : null;
  } catch (_) {
    return null;
  }
}

function psQuote(str) {
  return `'${String(str).replace(/'/g, "''")}'`;
}

async function importNativeCdrViaCom(progId, buf, filePath) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ppp-cdr-in-'));
  const tmpCdr = filePath && fs.existsSync(filePath) ? filePath : path.join(tmpDir, 'input.cdr');
  const tmpPdf = path.join(tmpDir, 'converted.pdf');
  try {
    if (tmpCdr !== filePath) fs.writeFileSync(tmpCdr, buf);
    const script = `
$ErrorActionPreference = 'Stop'
$wasRunning = $false
$app = $null
$doc = $null
try {
  try {
    $app = [System.Runtime.InteropServices.Marshal]::GetActiveObject(${psQuote(progId)})
    $wasRunning = $true
  } catch {
    $app = New-Object -ComObject ${psQuote(progId)}
  }
  $app.Visible = $false
  $doc = $app.OpenDocument(${psQuote(tmpCdr)})
  $doc.PublishToPDF(${psQuote(tmpPdf)})
} finally {
  if ($doc) { try { $doc.Close() } catch {} }
  if ($app -and -not $wasRunning) { try { $app.Quit() } catch {} }
  if ($app) { try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) } catch {} }
}`;
    await runPowerShellScript(script, 90000);
    if (!fs.existsSync(tmpPdf)) throw new Error('CorelDRAW did not produce PDF output.');
    return fs.readFileSync(tmpPdf);
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

async function exportSvgToNativeCdrViaCom(svgData, targetPath, widthIn, heightIn) {
  const progId = await findCorelDrawProgId();
  if (!progId) {
    throw new Error(COREL_MISSING_MSG);
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ppp-cdr-out-'));
  const tmpSvg = path.join(tmpDir, 'export.svg');
  const wIn = Math.max(0.1, Number(widthIn) || 8.27);
  const hIn = Math.max(0.1, Number(heightIn) || 11.69);
  try {
    fs.writeFileSync(tmpSvg, svgData, 'utf8');
    if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
    const script = `
$ErrorActionPreference = 'Stop'
$wasRunning = $false
$app = $null
$doc = $null
try {
  try {
    $app = [System.Runtime.InteropServices.Marshal]::GetActiveObject(${psQuote(progId)})
    $wasRunning = $true
  } catch {
    $app = New-Object -ComObject ${psQuote(progId)}
  }
  $app.Visible = $false
  $doc = $app.CreateDocument()
  $doc.Unit = 2
  $doc.ActivePage.SetSize(${wIn}, ${hIn})
  $null = $doc.ActiveLayer.Import(${psQuote(tmpSvg)})
  try {
    if ($doc.ActivePage.Shapes.Count -gt 0) {
      $doc.ActivePage.Shapes.All().AlignToPageCenter(3)
    }
  } catch {}
  $doc.SaveAs(${psQuote(targetPath)})
} finally {
  if ($doc) { try { $doc.Close() } catch {} }
  if ($app -and -not $wasRunning) { try { $app.Quit() } catch {} }
  if ($app) { try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) } catch {} }
}`;
    await runPowerShellScript(script, 90000);
    if (!fs.existsSync(targetPath)) throw new Error('CorelDRAW did not save the .cdr file.');
    return { filePath: targetPath, name: path.basename(targetPath) };
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

async function classifyVectorFileOrBuffer(buf, filePath = null, fileName = 'Document') {
  const base = classifyVectorBuffer(buf, filePath, fileName);
  const ext = path.extname(fileName || filePath || '').toLowerCase();
  if (ext === '.cdr' && (base.error || base.kind === 'cdr-extracted')) {
    const progId = await findCorelDrawProgId();
    if (progId) {
      try {
        const pdfBuf = await importNativeCdrViaCom(progId, buf, filePath);
        return { kind: 'pdf', filePath, name: fileName, dataBase64: pdfBuf.toString('base64') };
      } catch (err) {
        if (base.error) return { error: `CorelDRAW failed to convert "${fileName}": ${err.message}` };
      }
    }
  }
  return base;
}

function classifyVectorBuffer(buf, filePath = null, fileName = 'Document') {
  if (!buf || !buf.length) return { error: 'File is empty.' };
  const ext = path.extname(fileName || filePath || '').toLowerCase();
  const headAscii = buf.slice(0, Math.min(1024, buf.length)).toString('ascii');

  // 1. PDF stream (both .pdf and PDF-backed .cdr files like CorelDRAW hybrid PDF/CDR)
  const pdfIdx = headAscii.indexOf('%PDF-');
  if (pdfIdx >= 0) {
    const pdfBuf = pdfIdx === 0 ? buf : buf.slice(pdfIdx);
    return { kind: 'pdf', filePath, name: fileName, dataBase64: pdfBuf.toString('base64') };
  }

  // 2. Raster image magic bytes
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
    return { kind: 'image', filePath, name: fileName, dataUrl: `data:image/png;base64,${buf.toString('base64')}` };
  }
  if (buf.length >= 3 && buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) {
    return { kind: 'image', filePath, name: fileName, dataUrl: `data:image/jpeg;base64,${buf.toString('base64')}` };
  }
  if (buf.length >= 12 && headAscii.startsWith('RIFF') && buf.slice(8, 12).toString('ascii') === 'WEBP') {
    return { kind: 'image', filePath, name: fileName, dataUrl: `data:image/webp;base64,${buf.toString('base64')}` };
  }
  if (buf.length >= 6 && (headAscii.startsWith('GIF87a') || headAscii.startsWith('GIF89a'))) {
    return { kind: 'image', filePath, name: fileName, dataUrl: `data:image/gif;base64,${buf.toString('base64')}` };
  }
  if (buf.length >= 2 && buf[0] === 0x42 && buf[1] === 0x4D) {
    return { kind: 'image', filePath, name: fileName, dataUrl: `data:image/bmp;base64,${buf.toString('base64')}` };
  }

  // 3. ZIP-based CorelDRAW X4–2024+ .cdr container (PK\x03\x04)
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4B && buf[2] === 0x03 && buf[3] === 0x04) {
    const entries = parseZipEntries(buf);
    for (const ent of entries) {
      if (ent.data.slice(0, 5).toString('ascii') === '%PDF-') {
        return { kind: 'pdf', filePath, name: fileName, dataBase64: ent.data.toString('base64') };
      }
      if (/\.svg$/i.test(ent.name) || ent.data.slice(0, 512).toString('utf8').toLowerCase().includes('<svg')) {
        return { kind: 'svg', filePath, name: fileName, content: ent.data.toString('utf8') };
      }
    }
    const images = [];
    const texts = [];
    const mimeFor = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.bmp': 'image/bmp', '.gif': 'image/gif' };
    // Prefer full content images/data over tiny thumbnails
    const sorted = entries.slice().sort((a, b) => {
      const aThumb = /thumb|preview/i.test(a.name) ? 1 : 0;
      const bThumb = /thumb|preview/i.test(b.name) ? 1 : 0;
      return aThumb - bThumb || b.data.length - a.data.length;
    });
    for (const ent of sorted) {
      const entExt = path.extname(ent.name).toLowerCase();
      if (mimeFor[entExt]) {
        images.push({ name: path.basename(ent.name), dataUrl: `data:${mimeFor[entExt]};base64,${ent.data.toString('base64')}`, isPreview: /thumb|preview/i.test(ent.name) });
      } else if (/riffdata\.cdr$/i.test(ent.name) || /\.cdr$/i.test(ent.name)) {
        const riffRes = extractFromRiffCdr(ent.data);
        images.push(...riffRes.images);
        texts.push(...riffRes.texts);
      }
    }
    if (images.length || texts.length) {
      return { kind: 'cdr-extracted', filePath, name: fileName, images, texts };
    }
    return {
      error: `This CorelDRAW (.cdr) archive uses proprietary binary RIFF curves without an embedded PDF, SVG, or preview image.\n\nIn CorelDRAW, save/export as PDF, SVG, or PDF-compatible CDR to open and edit every vector path here.`
    };
  }

  // 4. Legacy binary RIFF CorelDRAW .cdr
  if (buf.length >= 12 && headAscii.startsWith('RIFF')) {
    const riffRes = extractFromRiffCdr(buf);
    if (riffRes.images.length || riffRes.texts.length) {
      return { kind: 'cdr-extracted', filePath, name: fileName, images: riffRes.images, texts: riffRes.texts };
    }
    return {
      error: `This CorelDRAW (.cdr) file uses legacy binary RIFF curves without an embedded PDF, SVG, or preview bitmap.\n\nIn CorelDRAW, save/export as PDF, SVG, or PDF-compatible CDR to edit every vector path here.`
    };
  }

  // 5. Text formats: SVG or PPP/JSON
  const text = buf.toString('utf8');
  const trimmed = text.trimStart();
  if (trimmed.startsWith('<svg') || (trimmed.startsWith('<?xml') && text.toLowerCase().includes('<svg')) || (ext === '.svg' && text.toLowerCase().includes('<svg'))) {
    return { kind: 'svg', filePath, name: fileName, content: text };
  }
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return { kind: 'project', filePath, name: fileName, content: text };
  }

  return { error: `Unsupported or unrecognized file format for "${fileName}".` };
}

ipcMain.handle('file:inspect-buffer', async (_event, { data, name, filePath }) => {
  try {
    return await classifyVectorFileOrBuffer(Buffer.from(data), filePath || null, name || 'Document');
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('dialog:open-project', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Open Project or Import Artwork',
    filters: [
      { name: 'All Supported Files', extensions: ['ppp', 'cdr', 'pdf', 'json', 'svg', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] },
      { name: 'Perfection Per Pixel, CDR & Vector Files', extensions: ['ppp', 'cdr', 'pdf', 'json', 'svg'] },
      { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] }
    ],
    properties: ['openFile']
  });
  if (res.canceled || !res.filePaths.length) return null;
  const filePath = res.filePaths[0];
  try {
    const buf = fs.readFileSync(filePath);
    return await classifyVectorFileOrBuffer(buf, filePath, path.basename(filePath));
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('dialog:import-file', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Import Artwork into Document',
    filters: [
      { name: 'Supported Artwork', extensions: ['cdr', 'pdf', 'svg', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] },
      { name: 'CorelDRAW, PDF & SVG Vector', extensions: ['cdr', 'pdf', 'svg'] },
      { name: 'Raster Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] }
    ],
    properties: ['openFile', 'multiSelections']
  });
  if (res.canceled || !res.filePaths.length) return null;
  const items = [];
  for (const filePath of res.filePaths) {
    try {
      const buf = fs.readFileSync(filePath);
      items.push(await classifyVectorFileOrBuffer(buf, filePath, path.basename(filePath)));
    } catch (err) {
      items.push({ error: err.message, name: path.basename(filePath) });
    }
  }
  return items;
});

function buildBmpBuffer(pngDataUrl) {
  const ni = nativeImage.createFromDataURL(pngDataUrl);
  const { width, height } = ni.getSize();
  const bgra = ni.toBitmap();
  const header = Buffer.alloc(54);
  header.write('BM', 0, 'ascii');
  header.writeUInt32LE(54 + bgra.length, 2);
  header.writeUInt32LE(54, 10);
  header.writeUInt32LE(40, 14);
  header.writeInt32LE(width, 18);
  header.writeInt32LE(-height, 22); // negative = top-down BGRA matching nativeImage.toBitmap()
  header.writeUInt16LE(1, 26);
  header.writeUInt16LE(32, 28);
  header.writeUInt32LE(0, 30);
  header.writeUInt32LE(bgra.length, 34);
  header.writeInt32LE(2835, 38);
  header.writeInt32LE(2835, 42);
  return Buffer.concat([header, bgra]);
}

function buildIcoBuffer(pngDataUrl) {
  const ni = nativeImage.createFromDataURL(pngDataUrl);
  const sizes = [256, 128, 64, 48, 32, 16];
  const pngs = sizes.map((sz) => ({
    sz,
    buf: ni.resize({ width: sz, height: sz, quality: 'best' }).toPNG()
  }));
  const dirHeader = Buffer.alloc(6);
  dirHeader.writeUInt16LE(0, 0); // reserved
  dirHeader.writeUInt16LE(1, 2); // 1 = ICO
  dirHeader.writeUInt16LE(pngs.length, 4);

  let offset = 6 + pngs.length * 16;
  const entries = pngs.map(({ sz, buf }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(sz === 256 ? 0 : sz, 0);
    entry.writeUInt8(sz === 256 ? 0 : sz, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buf.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += buf.length;
    return entry;
  });
  return Buffer.concat([dirHeader, ...entries, ...pngs.map((p) => p.buf)]);
}

async function renderSvgToPdfBuffer(svgData, widthIn, heightIn) {
  const printWin = new BrowserWindow({
    show: false,
    width: Math.max(100, Math.round((widthIn || 8.27) * 96)),
    height: Math.max(100, Math.round((heightIn || 11.69) * 96)),
    webPreferences: { offscreen: true }
  });
  try {
    const html = `<!DOCTYPE html><html><head><style>
      @page { margin: 0; size: ${widthIn || 8.27}in ${heightIn || 11.69}in; }
      html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
      svg { width: 100%; height: 100%; display: block; }
    </style></head><body>${svgData}</body></html>`;
    await printWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    return await printWin.webContents.printToPDF({
      printBackground: true,
      margins: { marginType: 'none' },
      pageSize: { width: widthIn || 8.27, height: heightIn || 11.69 }
    });
  } finally {
    if (!printWin.isDestroyed()) printWin.destroy();
  }
}

async function writeExportToPath(targetPath, format, data, widthIn, heightIn) {
  const fmt = format.toLowerCase();
  if (fmt === 'svg' || fmt === 'eps' || fmt === 'html') {
    fs.writeFileSync(targetPath, data, 'utf8');
    return { filePath: targetPath, name: path.basename(targetPath) };
  }
  if (fmt === 'png' || fmt === 'jpg' || fmt === 'jpeg' || fmt === 'webp') {
    const base64 = data.replace(/^data:image\/[\w+.-]+;base64,/, '');
    fs.writeFileSync(targetPath, Buffer.from(base64, 'base64'));
    return { filePath: targetPath, name: path.basename(targetPath) };
  }
  if (fmt === 'bmp') {
    fs.writeFileSync(targetPath, buildBmpBuffer(data));
    return { filePath: targetPath, name: path.basename(targetPath) };
  }
  if (fmt === 'ico') {
    fs.writeFileSync(targetPath, buildIcoBuffer(data));
    return { filePath: targetPath, name: path.basename(targetPath) };
  }
  if (fmt === 'pdf') {
    const outBuf = await renderSvgToPdfBuffer(data, widthIn, heightIn);
    fs.writeFileSync(targetPath, outBuf);
    return { filePath: targetPath, name: path.basename(targetPath) };
  }
  if (fmt === 'cdr') {
    return await exportSvgToNativeCdrViaCom(data, targetPath, widthIn, heightIn);
  }
  throw new Error(`Unsupported export format: ${format}`);
}

ipcMain.handle('file:save-project', async (_event, { content, filePath, suggestedName }) => {
  let targetPath = filePath;
  if (!targetPath) {
    const res = await dialog.showSaveDialog(mainWindow, {
      title: 'Save / Save As',
      defaultPath: suggestedName || 'Untitled-1.ppp',
      filters: [
        { name: 'Perfection Per Pixel Project (*.ppp)', extensions: ['ppp'] },
        { name: 'Native CorelDRAW (*.cdr, requires CorelDRAW)', extensions: ['cdr'] },
        { name: 'PNG Image (*.png)', extensions: ['png'] },
        { name: 'JPEG Image (*.jpg; *.jpeg)', extensions: ['jpg', 'jpeg'] },
        { name: 'WebP Image (*.webp)', extensions: ['webp'] },
        { name: 'Scalable Vector Graphics (*.svg)', extensions: ['svg'] },
        { name: 'Adobe PDF Document (*.pdf)', extensions: ['pdf'] },
        { name: 'Encapsulated PostScript (*.eps)', extensions: ['eps'] },
        { name: 'Windows Bitmap (*.bmp)', extensions: ['bmp'] },
        { name: 'Windows Icon (*.ico)', extensions: ['ico'] },
        { name: 'Standalone HTML Vector (*.html)', extensions: ['html'] },
        { name: 'Vector Project JSON (*.json)', extensions: ['json'] }
      ]
    });
    if (res.canceled || !res.filePath) return null;
    targetPath = res.filePath;
  }
  const ext = path.extname(targetPath).toLowerCase().replace('.', '');
  if (['png', 'jpg', 'jpeg', 'webp', 'svg', 'pdf', 'cdr', 'eps', 'bmp', 'ico', 'html'].includes(ext)) {
    return { exportAsFormat: ext, targetPath, name: path.basename(targetPath) };
  }
  try {
    fs.writeFileSync(targetPath, content, 'utf8');
    isDocDirty = false;
    return { filePath: targetPath, name: path.basename(targetPath) };
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('file:export', async (_event, { format, data, suggestedName, widthIn, heightIn, targetPathOverride }) => {
  const fmt = (format || 'png').toLowerCase();
  if (fmt === 'cdr' && !(await findCorelDrawProgId())) {
    return { error: COREL_MISSING_MSG };
  }
  let targetPath = targetPathOverride;
  if (!targetPath) {
    const extMap = {
      png: { name: 'PNG Image (*.png)', extensions: ['png'] },
      jpg: { name: 'JPG Image (*.jpg)', extensions: ['jpg'] },
      jpeg: { name: 'JPEG Image (*.jpeg)', extensions: ['jpeg'] },
      webp: { name: 'WebP Image (*.webp)', extensions: ['webp'] },
      svg: { name: 'Scalable Vector Graphics (*.svg)', extensions: ['svg'] },
      pdf: { name: 'Adobe PDF Document (*.pdf)', extensions: ['pdf'] },
      cdr: { name: 'Native CorelDRAW (*.cdr)', extensions: ['cdr'] },
      eps: { name: 'Encapsulated PostScript (*.eps)', extensions: ['eps'] },
      bmp: { name: 'Windows Bitmap (*.bmp)', extensions: ['bmp'] },
      ico: { name: 'Windows Icon (*.ico)', extensions: ['ico'] },
      html: { name: 'Standalone HTML Vector (*.html)', extensions: ['html'] }
    };
    const filter = extMap[fmt] || { name: 'All Files', extensions: ['*'] };
    const res = await dialog.showSaveDialog(mainWindow, {
      title: `Export as ${fmt.toUpperCase()}`,
      defaultPath: suggestedName || `design.${fmt}`,
      filters: [filter]
    });
    if (res.canceled || !res.filePath) return null;
    targetPath = res.filePath;
  }
  try {
    return await writeExportToPath(targetPath, fmt, data, widthIn, heightIn);
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('app:consume-pending-file', async () => {
  rendererReady = true;
  if (!pendingOpenFilePath) return null;
  const target = pendingOpenFilePath;
  pendingOpenFilePath = null;
  try {
    const buf = fs.readFileSync(target);
    return await classifyVectorFileOrBuffer(buf, target, path.basename(target));
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('window:set-title', (_event, title) => {
  if (mainWindow) mainWindow.setTitle(title);
});

ipcMain.handle('doc:set-dirty', (_event, dirty) => {
  isDocDirty = !!dirty;
});

ipcMain.handle('app:force-close', () => {
  forceClosing = true;
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('window:minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('window:toggle-maximize', () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    return false;
  }
  mainWindow.maximize();
  return true;
});

ipcMain.handle('window:close', () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('window:is-maximized', () => {
  return mainWindow ? mainWindow.isMaximized() : false;
});
