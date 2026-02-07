const { app, BrowserWindow, ipcMain, screen, powerMonitor } = require('electron');
const path = require('path');
const fs = require('fs');
const { createTray } = require('./tray');

// Simple JSON file persistence for session history
function getSessionsPath() {
  return path.join(app.getPath('userData'), 'sessions.json');
}

function readSessions() {
  try {
    return JSON.parse(fs.readFileSync(getSessionsPath(), 'utf-8'));
  } catch {
    return [];
  }
}

function saveSession(session) {
  const sessions = readSessions();
  sessions.push(session);
  fs.writeFileSync(getSessionsPath(), JSON.stringify(sessions, null, 2));
}

let mainWindow;

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    transparent: true,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });

  // Click-through by default; forward mouse events so renderer can detect hover
  mainWindow.setIgnoreMouseEvents(true, { forward: true });

  // Keep overlay above everything on all platforms
  mainWindow.setAlwaysOnTop(true, 'screen-saver');

  if (process.platform === 'darwin') {
    mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  }

  // Re-assert always-on-top when focus is lost (e.g. after screenshot tools)
  mainWindow.on('always-on-top-changed', (_event, isOnTop) => {
    if (!isOnTop && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(true, 'screen-saver');
    }
  });

  // Also re-assert on window show (covers minimize/restore edge cases)
  mainWindow.on('show', () => {
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
  });

  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  return mainWindow;
}

app.whenReady().then(() => {
  const win = createWindow();
  createTray(win);

  // Toggle click-through from the renderer
  ipcMain.on('set-ignore-mouse-events', (_event, ignore, options) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setIgnoreMouseEvents(ignore, options || {});
    }
  });

  // Idle detection via powerMonitor
  ipcMain.handle('get-idle-time', () => {
    return powerMonitor.getSystemIdleTime();
  });

  // Session persistence
  ipcMain.on('save-session', (_event, session) => {
    saveSession(session);
  });

  ipcMain.handle('get-sessions', () => {
    return readSessions();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
