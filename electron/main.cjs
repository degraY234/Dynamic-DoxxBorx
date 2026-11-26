const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

// Allow immediate audio/video autoplay without requiring extra user gestures
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Zero-Disk-Usage Mode: Clean up any old residual cached files on startup
const audioCacheDir = path.join(__dirname, 'audio_cache');
function purgeAudioCacheDir() {
  try {
    if (fs.existsSync(audioCacheDir)) {
      for (const file of fs.readdirSync(audioCacheDir)) {
        try {
          fs.unlinkSync(path.join(audioCacheDir, file));
        } catch (e) {}
      }
    }
  } catch (e) {}
}
purgeAudioCacheDir();

const localYtDlp = path.join(__dirname, 'yt-dlp.exe');
const ytDlpBin = fs.existsSync(localYtDlp) ? localYtDlp : 'yt-dlp';

// In-Memory RAM Cache only (Stores stream URLs in RAM, 0 MB disk space used!)
const fullAudioCache = new Map();
const inFlightDownloads = new Map();

// Multi-source search handler (YouTube Music / YouTube Videos with forced UTF-8 encoding)
ipcMain.handle('search-multi-source', async (event, query) => {
  if (!query || typeof query !== 'string') return [];
  const q = query.trim();
  return new Promise((resolve) => {
    execFile(
      ytDlpBin,
      [
        '--no-update',
        '--no-warnings',
        '--encoding',
        'utf-8',
        '--flat-playlist',
        '--print',
        '%(id)s\t%(title)s\t%(uploader)s\t%(duration)s',
        `ytsearch6:${q}`,
      ],
      {
        timeout: 12000,
        windowsHide: true,
        encoding: 'utf8',
        env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
      },
      (err, stdout) => {
        if (err || !stdout) return resolve([]);
        const items = stdout
          .trim()
          .split(/\r?\n/)
          .map((line) => {
            const [id, title, uploader, durStr] = line.split('\t');
            if (!id || !title) return null;
            const durationSec = parseInt(durStr || '210', 10) || 210;
            return {
              id: `yt-${id}`,
              title: title.replace(/\uFFFD/g, '').trim(),
              artist: (uploader || 'YouTube Music').replace(/\uFFFD/g, '').trim(),
              source: 'stream',
              providerTag: 'YouTube',
              urlOrId: `https://www.youtube.com/watch?v=${id}`,
              art: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
              durationSec,
            };
          })
          .filter(Boolean);
        resolve(items);
      }
    );
  });
});

ipcMain.handle('get-full-audio-url', async (event, queryOrUrl) => {
  if (!queryOrUrl || typeof queryOrUrl !== 'string') return null;
  const key = queryOrUrl.trim();
  const hash = crypto.createHash('md5').update(key.toLowerCase()).digest('hex');
  const outPath = path.join(audioCacheDir, `track_${hash}.m4a`);

  // Check in-memory URL stream cache first (valid for 2 hours)
  const memCached = fullAudioCache.get(key);
  if (memCached && Date.now() - memCached.timestamp < 1000 * 60 * 60 * 2) {
    return memCached.data;
  }

  // Or if already downloaded to local disk cache
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 800000) {
    return {
      audioUrl: pathToFileURL(outPath).href,
      duration: 0,
      title: key,
    };
  }

  // Deduplicate concurrent requests for the exact same song
  if (inFlightDownloads.has(hash)) {
    return inFlightDownloads.get(hash);
  }

  // Fast Direct Stream Extractor (Works for both 3-minute songs AND 133-minute / multi-hour mixes!)
  const extractDirectStream = (targetSource) =>
    new Promise((resolve) => {
      log(`[FullAudio] Resolving direct stream via ${ytDlpBin} for: ${targetSource}`);
      execFile(
        ytDlpBin,
        [
          '--no-update',
          '--no-warnings',
          '--encoding',
          'utf-8',
          '--no-playlist',
          '-f',
          'bestaudio[ext=m4a]/bestaudio',
          '--print',
          '%(url)s\t%(duration)s\t%(title)s\t%(uploader)s',
          targetSource,
        ],
        {
          timeout: 20000,
          windowsHide: true,
          encoding: 'utf8',
          env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        },
        (err, stdout) => {
          if (err || !stdout) return resolve(null);
          const firstLine = stdout.trim().split(/\r?\n/)[0] || '';
          const [streamUrl, durStr, rawTitle, rawUploader] = firstLine.split('\t');
          if (streamUrl && streamUrl.startsWith('http')) {
            const duration = parseInt(durStr || '0', 10) || 0;
            resolve({
              audioUrl: streamUrl.trim(),
              duration,
              title: (rawTitle || key).replace(/\uFFFD/g, '').trim(),
              artist: (rawUploader || '').replace(/\uFFFD/g, '').trim(),
            });
          } else {
            resolve(null);
          }
        }
      );
    });

  // Fallback local disk download (for SoundCloud HLS or short tracks)
  const runLocalDownload = (targetSource) =>
    new Promise((resolve) => {
      log(`[FullAudio] Downloading to cache via ${ytDlpBin} for: ${targetSource}`);
      execFile(
        ytDlpBin,
        [
          '--no-update',
          '--no-warnings',
          '--encoding',
          'utf-8',
          '--ignore-errors',
          '--match-filter',
          'duration > 45',
          '--max-downloads',
          '1',
          '-N',
          '8',
          '-f',
          'bestaudio[ext=m4a]/hls_aac_160k/hls_aac_96k/bestaudio',
          '--force-overwrites',
          '-o',
          outPath,
          targetSource,
        ],
        {
          timeout: 60000,
          windowsHide: true,
          encoding: 'utf8',
          env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        },
        (err) => {
          if (fs.existsSync(outPath) && fs.statSync(outPath).size >= 500000) {
            return resolve(true);
          }
          log(`[yt-dlp download failed for ${targetSource}] ${err ? err.message : 'file small'}`);
          resolve(false);
        }
      );
    });

  const downloadPromise = (async () => {
    try {
      const isDirectUrl = key.startsWith('http://') || key.startsWith('https://');
      let streamResult = null;

      if (isDirectUrl) {
        streamResult = await extractDirectStream(key);
      } else {
        // 1. Try instant direct stream from YouTube (handles 3-min songs AND 2-hour+ mixes without 15-min cutoff!)
        streamResult = await extractDirectStream(`ytsearch1:${key}`);
      }

      if (streamResult && streamResult.audioUrl) {
        // If it's a normal song (< 12 mins), also cache it in background or return direct stream immediately
        log(`[FullAudio] Direct Stream Ready (${streamResult.duration}s): ${streamResult.title}`);
        fullAudioCache.set(key, { timestamp: Date.now(), data: streamResult });
        inFlightDownloads.delete(hash);
        return streamResult;
      }

      // 2. Fallback to local file download (ONLY if direct stream URL wasn't available, and auto-clean previous files so max 1 temp file ever exists)
      purgeAudioCacheDir();
      if (!fs.existsSync(audioCacheDir)) {
        fs.mkdirSync(audioCacheDir, { recursive: true });
      }
      let ok = false;
      if (isDirectUrl) {
        ok = await runLocalDownload(key);
      } else {
        ok = await runLocalDownload(`ytsearch3:${key}`);
        if (!ok) {
          ok = await runLocalDownload(`scsearch5:${key}`);
        }
      }

      inFlightDownloads.delete(hash);
      if (ok && fs.existsSync(outPath)) {
        const fileUrl = pathToFileURL(outPath).href;
        log(`[FullAudio] Local File Ready: ${fileUrl} (${fs.statSync(outPath).size} bytes)`);
        const result = {
          audioUrl: fileUrl,
          duration: 0,
          title: key,
        };
        fullAudioCache.set(key, { timestamp: Date.now(), data: result });
        return result;
      }
      return null;
    } catch (e) {
      inFlightDownloads.delete(hash);
      return null;
    }
  })();

  inFlightDownloads.set(hash, downloadPromise);
  return downloadPromise;
});

const logFile = path.join(__dirname, 'electron.log');
function log(msg) {
  try {
    fs.appendFileSync(logFile, `[${new Date().toISOString()}] ${msg}\n`);
  } catch (e) {}
}

let mainWindow = null;
let tray = null;
let isAlwaysOnTop = true;

const WIN_WIDTH = 560;
const WIN_HEIGHT = 480;

function getAppIcon() {
  const iconPath = path.join(__dirname, 'island_icon.png');
  if (fs.existsSync(iconPath)) {
    return nativeImage.createFromPath(iconPath);
  }
  return nativeImage.createEmpty();
}

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const screenWidth = primaryDisplay.bounds.width;
  const posX = Math.round((screenWidth - WIN_WIDTH) / 2);

  mainWindow = new BrowserWindow({
    width: WIN_WIDTH,
    height: WIN_HEIGHT,
    x: posX,
    y: 0,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: false,
    hasShadow: false,
    show: true,
    backgroundColor: '#00000000',
    title: 'Dynamic Island Pro',
    icon: getAppIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false,
    },
  });

  mainWindow.setAlwaysOnTop(true);

  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    log(`[Renderer Console] ${message}`);
  });
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    log(`[Failed Load] ${errorCode}: ${errorDescription}`);
  });

  const distHtml = path.join(__dirname, '../dist/index.html');
  if (fs.existsSync(distHtml)) {
    mainWindow.loadFile(distHtml).catch((e) => log(`loadFile error: ${e}`));
  } else {
    mainWindow.loadURL('http://localhost:5173');
  }

  // Handle dynamic size adjustment
  ipcMain.on('island-size-change', (event, { width, height }) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const display = screen.getPrimaryDisplay();
    const sWidth = display.bounds.width;

    const targetW = Math.max(420, Math.ceil(width + 70));
    const targetH = Math.max(85, Math.ceil(height + 45));
    const newX = Math.round((sWidth - targetW) / 2);

    mainWindow.setBounds({ x: newX, y: 0, width: targetW, height: targetH });
  });

  ipcMain.on('window-recenter', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const display = screen.getPrimaryDisplay();
    const curBounds = mainWindow.getBounds();
    const newX = Math.round((display.bounds.width - curBounds.width) / 2);
    mainWindow.setPosition(newX, 0);
  });

  ipcMain.on('window-close', () => {
    app.quit();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  createTray();
}

function createTray() {
  if (tray) return;

  try {
    const icon = getAppIcon();
    tray = new Tray(icon);
    tray.setToolTip('Dynamic Island Pro');

    const sendMode = (mode) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('trigger-mode', mode);
        mainWindow.show();
        mainWindow.focus();
      }
    };

    const contextMenu = Menu.buildFromTemplate([
      { label: '⚡ Dynamic Island Pro', enabled: false },
      { type: 'separator' },
      { label: '🎵 Mode Musik', click: () => sendMode('music') },
      { label: '⏱️ Mode Timer', click: () => sendMode('timer') },
      { label: '💤 Mode Kecil (Idle Pill)', click: () => sendMode('idle') },
      { type: 'separator' },
      {
        label: '📌 Posisikan Ulang Tengah',
        click: () => {
          if (!mainWindow || mainWindow.isDestroyed()) return;
          const display = screen.getPrimaryDisplay();
          const bounds = mainWindow.getBounds();
          const newX = Math.round((display.bounds.width - bounds.width) / 2);
          mainWindow.setPosition(newX, 0);
          mainWindow.setAlwaysOnTop(isAlwaysOnTop);
        },
      },
      {
        label: '🔝 Selalu di Atas (Always on Top)',
        type: 'checkbox',
        checked: true,
        click: (item) => {
          isAlwaysOnTop = item.checked;
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.setAlwaysOnTop(isAlwaysOnTop);
          }
        },
      },
      { type: 'separator' },
      { label: '❌ Tutup Dynamic Island', click: () => app.quit() },
    ]);

    tray.setContextMenu(contextMenu);
    tray.on('click', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.show();
        mainWindow.focus();
      }
    });
  } catch (err) {
    log(`createTray error: ${err.stack || err}`);
  }
}

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);

  app.on('window-all-closed', () => {
    purgeAudioCacheDir();
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
