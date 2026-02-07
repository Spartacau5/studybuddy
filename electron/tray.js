const { Tray, Menu, nativeImage, app } = require('electron');

let tray = null;

function createTray(mainWindow) {
  // 16x16 blue square icon (placeholder until real icon is added)
  const iconDataURL =
    'data:image/png;base64,' +
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMklEQVQ4T2NkYPj/' +
    'n4EBCBgZGRkZsIozMjIyMGBTQ5IMGDUAZgijBgwag8FhGOAkBADVKQgR5T5IIQAAAABJRU5ErkJggg==';

  const icon = nativeImage.createFromDataURL(iconDataURL);

  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show',
      click: () => mainWindow.show(),
    },
    {
      label: 'Hide',
      click: () => mainWindow.hide(),
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setToolTip('Focus Buddy');
  tray.setContextMenu(contextMenu);

  return tray;
}

module.exports = { createTray };
