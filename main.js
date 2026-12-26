const { app, BrowserWindow, ipcMain, dialog, shell, safeStorage, net } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

let mainWindow = null;

function getDataDir() {
  const dir = path.join(app.getPath('userData'), 'data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function getDbPath() {
  return path.join(getDataDir(), 'studio-data.json');
}

function getSecretPath() {
  return path.join(getDataDir(), 'gemini-key.bin');
}

function readJsonFile(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, filePath);
}

function saveApiKey(key) {
  const trimmed = (key || '').trim();
  const secretPath = getSecretPath();
  if (!trimmed) {
    if (fs.existsSync(secretPath)) fs.unlinkSync(secretPath);
    return { saved: true, encrypted: false, hasKey: false };
  }
  if (safeStorage && safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(trimmed);
    fs.writeFileSync(secretPath, encrypted);
    return { saved: true, encrypted: true, hasKey: true };
  }
  const fallback = Buffer.from(trimmed, 'utf-8').toString('base64');
  fs.writeFileSync(secretPath, JSON.stringify({ encoding: 'base64', value: fallback }), 'utf-8');
  return { saved: true, encrypted: false, hasKey: true };
}

function loadApiKey() {
  const secretPath = getSecretPath();
  if (!fs.existsSync(secretPath)) return '';
  try {
    const raw = fs.readFileSync(secretPath);
    const asText = raw.toString('utf-8');
    if (asText.startsWith('{') && asText.includes('"encoding":"base64"')) {
      const parsed = JSON.parse(asText);
      return Buffer.from(parsed.value, 'base64').toString('utf-8');
    }
    if (safeStorage && safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(raw);
    }
    return '';
  } catch {
    return '';
  }
}

function sendUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:status', payload);
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    sendUpdateStatus({ state: 'checking', message: 'Suche nach Updates …' });
  });

  autoUpdater.on('update-available', (info) => {
    sendUpdateStatus({
      state: 'available',
      version: info.version,
      releaseNotes: typeof info.releaseNotes === 'string' ? info.releaseNotes : '',
      message: `Neue Version ${info.version} verfügbar.`
    });
  });

  autoUpdater.on('update-not-available', (info) => {
    sendUpdateStatus({
      state: 'up-to-date',
      version: info?.version || app.getVersion(),
      message: `Du nutzt die aktuelle Version (${app.getVersion()}).`
    });
  });

  autoUpdater.on('download-progress', (progress) => {
    sendUpdateStatus({
      state: 'downloading',
      percent: Math.round(progress.percent || 0),
      message: `Lade Update herunter: ${Math.round(progress.percent || 0)} %`
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus({
      state: 'downloaded',
      version: info.version,
      message: `Version ${info.version} heruntergeladen und bereit zur Installation.`
    });
  });

  autoUpdater.on('error', (err) => {
    const rawMsg = err && err.message ? err.message : String(err);
    const friendly = rawMsg.includes('ERR_INTERNET_DISCONNECTED') || rawMsg.includes('ENOTFOUND')
      ? 'Keine Internetverbindung — Updates können später online geprüft werden.'
      : rawMsg.includes('app-update.yml')
        ? 'Auto-Update ist erst im installierten Windows-Release aktiv.'
        : `Update-Prüfung nicht möglich: ${rawMsg}`;
    sendUpdateStatus({ state: 'error', message: friendly });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 880,
    minWidth: 1024,
    minHeight: 680,
    title: 'DeutschLehrer Studio',
    backgroundColor: '#F8F7F4',
    show: false,
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

async function callGemini({ prompt, systemInstruction, model, apiKeyOverride }) {
  const apiKey = (apiKeyOverride || loadApiKey()).trim();
  if (!apiKey) {
    throw new Error('Kein Gemini API-Key hinterlegt. Bitte trage deinen Key unter „Einstellungen“ ein.');
  }
  const chosenModel = (model || 'gemini-2.5-flash').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent`;

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7
    }
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const response = await net.fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify(body)
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg = json?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Gemini-Fehler: ${errMsg}`);
  }

  const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
  if (!text) {
    throw new Error('Gemini hat keine Antwort zurückgegeben. Bitte versuche es erneut.');
  }
  return { text, model: chosenModel };
}

function registerIpcHandlers() {
  ipcMain.handle('app:getInfo', () => ({
    version: app.getVersion(),
    isPackaged: app.isPackaged,
    platform: process.platform,
    dataDir: getDataDir()
  }));

  ipcMain.handle('store:load', () => {
    return readJsonFile(getDbPath(), null);
  });

  ipcMain.handle('store:save', (_event, data) => {
    writeJsonFile(getDbPath(), data);
    return { ok: true };
  });

  ipcMain.handle('secrets:getGeminiStatus', () => {
    const key = loadApiKey();
    return {
      hasKey: Boolean(key),
      masked: key ? `${key.slice(0, 4)}…${key.slice(-4)}` : '',
      encrypted: Boolean(safeStorage && safeStorage.isEncryptionAvailable())
    };
  });

  ipcMain.handle('secrets:setGeminiKey', (_event, key) => {
    return saveApiKey(key);
  });

  ipcMain.handle('gemini:generate', async (_event, payload) => {
    try {
      const result = await callGemini(payload);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  });

  ipcMain.handle('export:saveFile', async (_event, { defaultName, filters, content }) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: defaultName,
      filters: filters || [{ name: 'Alle Dateien', extensions: ['*'] }]
    });
    if (result.canceled || !result.filePath) {
      return { ok: false, canceled: true };
    }
    fs.writeFileSync(result.filePath, content, 'utf-8');
    return { ok: true, filePath: result.filePath };
  });

  ipcMain.handle('export:openBackupFile', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [{ name: 'JSON Backup', extensions: ['json'] }]
    });
    if (result.canceled || !result.filePaths.length) {
      return { ok: false, canceled: true };
    }
    const content = fs.readFileSync(result.filePaths[0], 'utf-8');
    return { ok: true, content, filePath: result.filePaths[0] };
  });

  ipcMain.handle('export:printPdf', async (_event, { html, defaultName }) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: defaultName || 'arbeitsblatt.pdf',
      filters: [{ name: 'PDF-Dokument', extensions: ['pdf'] }]
    });
    if (result.canceled || !result.filePath) {
      return { ok: false, canceled: true };
    }

    const printWin = new BrowserWindow({
      show: false,
      webPreferences: { sandbox: true, contextIsolation: true }
    });
    try {
      await printWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      const pdfBuffer = await printWin.webContents.printToPDF({
        printBackground: true,
        pageSize: 'A4',
        margins: { top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 }
      });
      fs.writeFileSync(result.filePath, pdfBuffer);
      return { ok: true, filePath: result.filePath };
    } finally {
      printWin.destroy();
    }
  });

  ipcMain.handle('shell:openExternal', (_event, url) => {
    if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
      shell.openExternal(url);
      return { ok: true };
    }
    return { ok: false };
  });

  ipcMain.handle('updater:check', async () => {
    if (!app.isPackaged) {
      sendUpdateStatus({
        state: 'dev',
        message: 'Entwicklungsmodus: Online-Auto-Updates sind im installierten Windows-Release aktiv.'
      });
      return { ok: false, dev: true };
    }
    try {
      const res = await autoUpdater.checkForUpdates();
      return { ok: true, version: res?.updateInfo?.version };
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  });

  ipcMain.handle('updater:download', async () => {
    if (!app.isPackaged) return { ok: false };
    try {
      await autoUpdater.downloadUpdate();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  });

  ipcMain.handle('updater:install', () => {
    if (!app.isPackaged) return { ok: false };
    autoUpdater.quitAndInstall(false, true);
    return { ok: true };
  });
}

app.whenReady().then(() => {
  registerIpcHandlers();
  setupAutoUpdater();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
