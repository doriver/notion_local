import { ipcMain, dialog, app } from 'electron'
import path from 'path'
import fs from 'fs'
import { nanoid } from 'nanoid'
import { ensureImagesDir } from '../db/database'

export function registerImageHandlers() {
  ipcMain.handle('image:import', async (event) => {
    const win = require('electron').BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win!, {
      title: '이미지 선택',
      filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'] }],
      properties: ['openFile'],
    })

    if (result.canceled || result.filePaths.length === 0) return null

    const srcPath = result.filePaths[0]
    const ext = path.extname(srcPath)
    const fileName = `${nanoid()}${ext}`
    const imagesDir = ensureImagesDir()
    const destPath = path.join(imagesDir, fileName)

    fs.copyFileSync(srcPath, destPath)

    return { fileName }
  })
}
