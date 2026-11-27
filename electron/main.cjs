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

// In-Memory RAM Caches (0 MB disk space used)
const fullAudioCache = new Map();
const inFlightDownloads = new Map();
const mixPlaylistCache = new Map();

// Track active foreground extraction process so rapid skips abort stale yt-dlp calls immediately
let activeForegroundChild = null;
let activeForegroundKey = null;

function extractYouTubeVideoId(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];
  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];
  return null;
}

function sanitizeText(str) {
  return (str || '')
    .replace(/\uFFFD/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanDisplayArtist(uploader, channel, rawTitle) {
  const up = sanitizeText(uploader);
  const ch = sanitizeText(channel);
  let candidate = up && up !== 'NA' && up !== 'None' ? up : ch && ch !== 'NA' && ch !== 'None' ? ch : '';
  candidate = candidate.replace(/\s*-\s*Topic$/i, '').trim();

  // If title is formatted as "Artist - Song Title" and uploader looks like a record label, prefer title's artist prefix
  if (rawTitle && rawTitle.includes(' - ')) {
    const prefix = sanitizeText(rawTitle.split(' - ')[0]);
    if (
      prefix &&
      prefix.length <= 42 &&
      (!candidate || /records|entertainment|music|official|vevo|label|ramen|channel/i.test(candidate))
    ) {
      return prefix;
    }
  }
  return candidate || 'YouTube Music';
}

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
        '%(id)s\t%(title)s\t%(uploader)s\t%(channel)s\t%(duration)s',
        `ytsearch8:${q}`,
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
            const [id, title, uploader, channel, durStr] = line.split('\t');
            if (!id || !title || id.length !== 11) return null;
            const cleanTitle = sanitizeText(title);
            const cleanArtist = cleanDisplayArtist(uploader, channel, cleanTitle);
            const durationSec = parseInt(durStr || '210', 10) || 210;
            return {
              id: `yt-${id}`,
              videoId: id,
              title: cleanTitle,
              artist: cleanArtist,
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

// Authentic YouTube Radio Mix (`RD<videoId>` / `RDAMVM<videoId>`) handler
ipcMain.handle('get-youtube-mix', async (event, payload) => {
  if (!payload || typeof payload !== 'object') return [];
  let vid = extractYouTubeVideoId(payload.videoId || payload.url || '');
  const seedTitle = sanitizeText(payload.title || '');
  const seedArtist = sanitizeText(payload.artist || '');

  // Resolve videoId first if caller only had artist + title
  if (!vid && (seedTitle || seedArtist)) {
    const searchQ = `${seedArtist} ${seedTitle}`.trim();
    vid = await new Promise((resolve) => {
      execFile(
        ytDlpBin,
        [
          '--no-update',
          '--no-warnings',
          '--encoding',
          'utf-8',
          '--flat-playlist',
          '--print',
          '%(id)s',
          `ytsearch1:${searchQ}`,
        ],
        {
          timeout: 10000,
          windowsHide: true,
          encoding: 'utf8',
          env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        },
        (err, stdout) => {
          if (err || !stdout) return resolve(null);
          const firstId = (stdout.trim().split(/\r?\n/)[0] || '').trim();
          resolve(/^[a-zA-Z0-9_-]{11}$/.test(firstId) ? firstId : null);
        }
      );
    });
  }

  if (!vid) return [];

  const cachedMix = mixPlaylistCache.get(vid);
  if (cachedMix && Date.now() - cachedMix.timestamp < 1000 * 60 * 45) {
    return cachedMix.items;
  }

  const fetchMixFromUrl = (mixUrl) =>
    new Promise((resolve) => {
      log(`[YouTubeMix] Fetching radio mix for ${vid}: ${mixUrl}`);
      execFile(
        ytDlpBin,
        [
          '--no-update',
          '--no-warnings',
          '--encoding',
          'utf-8',
          '--flat-playlist',
          '--playlist-start',
          '2',
          '--playlist-end',
          '38',
          '--print',
          '%(id)s\t%(title)s\t%(uploader)s\t%(channel)s\t%(duration)s',
          mixUrl,
        ],
        {
          timeout: 15000,
          windowsHide: true,
          encoding: 'utf8',
          env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        },
        (err, stdout) => {
          if (err || !stdout) return resolve([]);
          const parsed = stdout
            .trim()
            .split(/\r?\n/)
            .map((line) => {
              const [id, title, uploader, channel, durStr] = line.split('\t');
              if (!id || !title || !/^[a-zA-Z0-9_-]{11}$/.test(id) || id === vid) return null;
              const durationSec = parseInt(durStr || '210', 10) || 210;
              // Skip ultra-short clips (<45s) or multi-hour compilations (>20m) inside automatic song radio mix
              if (durationSec < 45 || durationSec > 1200) return null;
              const cleanTitle = sanitizeText(title);
              const cleanArtist = cleanDisplayArtist(uploader, channel, cleanTitle);
              return {
                id: `yt-${id}`,
                videoId: id,
                title: cleanTitle,
                artist: cleanArtist,
                url: `https://www.youtube.com/watch?v=${id}`,
                art: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
                duration: durationSec,
              };
            })
            .filter(Boolean);
          resolve(parsed);
        }
      );
    });

  let items = await fetchMixFromUrl(`https://www.youtube.com/watch?v=${vid}&list=RD${vid}`);
  if (items.length < 5) {
    const ytMusicItems = await fetchMixFromUrl(
      `https://music.youtube.com/watch?v=${vid}&list=RDAMVM${vid}`
    );
    if (ytMusicItems.length > items.length) {
      items = ytMusicItems;
    }
  }

  if (items.length > 0) {
    log(`[YouTubeMix] Loaded ${items.length} radio tracks for seed ${vid}`);
    mixPlaylistCache.set(vid, { timestamp: Date.now(), items });
  }
  return items;
});

async function resolveAudioStreamInternal(queryOrUrl, isForeground) {
  if (!queryOrUrl || typeof queryOrUrl !== 'string') return null;
  const key = queryOrUrl.trim();
  const hash = crypto.createHash('md5').update(key.toLowerCase()).digest('hex');
  const outPath = path.join(audioCacheDir, `track_${hash}.m4a`);

  // Check in-memory URL stream cache first (valid for 2 hours)
  const memCached = fullAudioCache.get(key);
  if (memCached && Date.now() - memCached.timestamp < 1000 * 60 * 60 * 2) {
    return memCached.data;
  }

  // If foreground user skip/play switched to a NEW song, abort previous foreground yt-dlp process immediately
  if (isForeground && activeForegroundChild && activeForegroundKey !== key) {
    try {
      activeForegroundChild.kill('SIGTERM');
    } catch (e) {}
    activeForegroundChild = null;
    activeForegroundKey = null;
  }

  // Deduplicate concurrent requests for the exact same song
  if (inFlightDownloads.has(hash)) {
    return inFlightDownloads.get(hash);
  }

  const extractDirectStream = (targetSource) =>
    new Promise((resolve) => {
      log(`[FullAudio] Resolving direct stream (${isForeground ? 'fg' : 'prefetch'}) for: ${targetSource}`);
      const child = execFile(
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
          '%(url)s\t%(duration)s\t%(title)s\t%(uploader)s\t%(channel)s\t%(id)s',
          targetSource,
        ],
        {
          timeout: 20000,
          windowsHide: true,
          encoding: 'utf8',
          env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        },
        (err, stdout) => {
          if (isForeground && activeForegroundChild === child) {
            activeForegroundChild = null;
            activeForegroundKey = null;
          }
          if (err || !stdout) return resolve(null);
          const firstLine = stdout.trim().split(/\r?\n/)[0] || '';
          const [streamUrl, durStr, rawTitle, rawUploader, rawChannel, rawId] = firstLine.split('\t');
          if (streamUrl && streamUrl.startsWith('http')) {
            const duration = parseInt(durStr || '0', 10) || 0;
            const cleanTitle = sanitizeText(rawTitle || key);
            const cleanArtist = cleanDisplayArtist(rawUploader, rawChannel, cleanTitle);
            const videoId = rawId && /^[a-zA-Z0-9_-]{11}$/.test(rawId.trim()) ? rawId.trim() : extractYouTubeVideoId(key);
            resolve({
              audioUrl: streamUrl.trim(),
              duration,
              title: cleanTitle,
              artist: cleanArtist,
              videoId: videoId || undefined,
            });
          } else {
            resolve(null);
          }
        }
      );

      if (isForeground) {
        activeForegroundChild = child;
        activeForegroundKey = key;
      }
    });

  // Fallback local disk download (only for foreground requests when direct stream URL isn't available)
  const runLocalDownload = (targetSource) =>
    new Promise((resolve) => {
      log(`[FullAudio] Downloading fallback cache for: ${targetSource}`);
      const child = execFile(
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
          timeout: 45000,
          windowsHide: true,
          encoding: 'utf8',
          env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        },
        (err) => {
          if (isForeground && activeForegroundChild === child) {
            activeForegroundChild = null;
            activeForegroundKey = null;
          }
          if (fs.existsSync(outPath) && fs.statSync(outPath).size >= 500000) {
            return resolve(true);
          }
          log(`[yt-dlp fallback failed for ${targetSource}] ${err ? err.message : 'file small'}`);
          resolve(false);
        }
      );

      if (isForeground) {
        activeForegroundChild = child;
        activeForegroundKey = key;
      }
    });

  const downloadPromise = (async () => {
    try {
      const isDirectUrl = key.startsWith('http://') || key.startsWith('https://');
      const target = isDirectUrl ? key : `ytsearch1:${key}`;
      const streamResult = await extractDirectStream(target);

      if (streamResult && streamResult.audioUrl) {
        log(`[FullAudio] Direct Stream Ready (${streamResult.duration}s): ${streamResult.title}`);
        fullAudioCache.set(key, { timestamp: Date.now(), data: streamResult });
        if (streamResult.videoId) {
          fullAudioCache.set(`https://www.youtube.com/watch?v=${streamResult.videoId}`, {
            timestamp: Date.now(),
            data: streamResult,
          });
        }
        inFlightDownloads.delete(hash);
        return streamResult;
      }

      if (!isForeground) {
        inFlightDownloads.delete(hash);
        return null;
      }

      // If aborted because user already skipped to a newer song, stop immediately
      if (activeForegroundKey && activeForegroundKey !== key) {
        inFlightDownloads.delete(hash);
        return null;
      }

      purgeAudioCacheDir();
      if (!fs.existsSync(audioCacheDir)) {
        fs.mkdirSync(audioCacheDir, { recursive: true });
      }
      let ok = false;
      if (isDirectUrl) {
        ok = await runLocalDownload(key);
      } else {
        ok = await runLocalDownload(`ytsearch2:${key}`);
      }

      inFlightDownloads.delete(hash);
      if (ok && fs.existsSync(outPath)) {
        const fileUrl = pathToFileURL(outPath).href;
        const result = {
          audioUrl: fileUrl,
          duration: 0,
          title: key,
          videoId: extractYouTubeVideoId(key) || undefined,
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
}

ipcMain.handle('get-full-audio-url', async (event, queryOrUrl) => {
  return resolveAudioStreamInternal(queryOrUrl, true);
});

ipcMain.handle('prefetch-audio-url', async (event, queryOrUrl) => {
  return resolveAudioStreamInternal(queryOrUrl, false);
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

  mainWindow.webContents.on('console-message', (event, level, message) => {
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

  // Handle dynamic size adjustment without redundant DWM transparent window flicker
  ipcMain.on('island-size-change', (event, { width, height }) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const display = screen.getPrimaryDisplay();
    const sWidth = display.bounds.width;
    const workHeight = display.workAreaSize.height;

    const targetW = Math.min(sWidth - 16, Math.max(420, Math.ceil(width + 76)));
    const maxAllowedH = Math.max(380, workHeight - 10);
    const targetH = Math.min(maxAllowedH, Math.max(85, Math.ceil(height + 52)));
    const newX = Math.round((sWidth - targetW) / 2);

    const cur = mainWindow.getBounds();
    if (cur.x === newX && cur.y === 0 && cur.width === targetW && cur.height === targetH) {
      return;
    }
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
