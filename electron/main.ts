import { app, BrowserWindow, protocol, net } from 'electron'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import { registerDocumentHandlers } from './ipc/documentHandlers'
import { registerImageHandlers } from './ipc/imageHandlers'
import { ensureImagesDir } from './db/database'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// vite-plugin-electron sets ELECTRON_RENDERER_URL when launching from Vite dev server
const devServerUrl = process.env.ELECTRON_RENDERER_URL

// app-image:// 프로토콜 — 렌더러에서 로컬 이미지를 안전하게 참조
protocol.registerSchemesAsPrivileged([
  { scheme: 'app-image', privileges: { secure: true, standard: true, supportFetchAPI: true } },
])

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  })

  if (devServerUrl) {
    win.loadURL(devServerUrl)
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  const imagesDir = ensureImagesDir()

  // 커스텀 프로토콜 핸들러: app-image://파일명 → userData/images/파일명
  protocol.handle('app-image', (request) => {
    const fileName = decodeURIComponent(request.url.slice('app-image://'.length))
    const filePath = path.join(imagesDir, fileName)
    return net.fetch(pathToFileURL(filePath).toString())
  })

  registerDocumentHandlers()
  registerImageHandlers()

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
