const { app, BrowserWindow, protocol, session } = require('electron')
const { readFile } = require('node:fs/promises')
const path = require('node:path')
const { homepage } = app.isPackaged ? require('./package.json') : require('../package.json')

const start = 'tienvua://game/'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'tienvua',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
])

async function serve(request) {
  const url = new URL(request.url)
  if (!url.href.startsWith(start)) return new Response(null, { status: 403 })
  if (url.pathname === '/api/pvp') {
    if (request.method !== 'POST' || request.headers.get('content-type') !== 'application/json')
      return new Response(null, { status: 405 })
    const body = await request.arrayBuffer()
    if (body.byteLength > 2048) return new Response(null, { status: 413 })
    try {
      const response = await fetch(new URL('/api/pvp', homepage), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      })
      return new Response(await response.arrayBuffer(), {
        status: response.status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      })
    } catch {
      return new Response(null, { status: 503 })
    }
  }
  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
  const mime = types[path.extname(file)]
  if (request.method !== 'GET' || !mime || !/^(assets\/)?[\w.-]+$/.test(file))
    return new Response(null, { status: 404 })
  try {
    return new Response(await readFile(path.join(__dirname, 'web', file)), {
      headers: {
        'Content-Type': mime,
        'Content-Security-Policy':
          "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-src 'none'",
      },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}

app.setAppUserModelId('com.phuvinhai.tienvua')
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(() => {
    protocol.handle('tienvua', serve)
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, done) =>
      done(false),
    )
    const win = new BrowserWindow({
      title: 'Tiễn Vua',
      width: 1280,
      height: 800,
      minWidth: 360,
      minHeight: 480,
      backgroundColor: '#09172d',
      icon: path.join(__dirname, 'web', 'crown-512.png'),
      autoHideMenuBar: true,
      webPreferences: {
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        devTools: !app.isPackaged,
      },
    })
    win.removeMenu()
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    win.webContents.on('will-navigate', (event, url) => {
      if (!url.startsWith(start)) event.preventDefault()
    })
    win.webContents.on('before-input-event', (event, input) => {
      if (input.type === 'keyDown' && !input.isAutoRepeat && input.key === 'F11') {
        event.preventDefault()
        win.setFullScreen(!win.isFullScreen())
      }
    })
    app.on('second-instance', () => {
      if (win.isMinimized()) win.restore()
      win.focus()
    })
    win.loadURL(start)
  })
}
