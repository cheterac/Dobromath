import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { extname } from 'node:path'
import { store } from './store.js'
import { explain } from './ai.js'
import { poll } from './telegram.js'
const db = store(process.env.DB_FILE || 'data/study.db')
setInterval(() => db.sweep(), 15000).unref()
const port = Number(process.env.PORT || 3170)
const allowed = new Set([
  'null',
  'https://dobromath.local',
  'dobromath-app://local',
])
const types = {
  '.png': 'image/png',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
}
const rates = new Map()
createServer(async (req, res) => {
  const origin = req.headers.origin
  if (allowed.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Private-Network', 'true')
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    return res.end()
  }
  const path = req.url.split('?')[0]
  if (path === '/api') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    try {
      if (req.method !== 'POST') throw { status: 405 }
      let data = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        data += chunk
        if (data.length > 16000) throw { status: 413 }
      }
      const event = JSON.parse(data)
      if (['guest', 'preview', 'login', 'ask', 'mini'].includes(event.op)) {
        const k = req.socket.remoteAddress + event.op,
          now = Date.now(),
          entry = rates.get(k)
        if (!entry || entry.until < now)
          rates.set(k, { until: now + 60000, n: 1 })
        else if (++entry.n > 25)
          throw {
            status: 429,
            message: 'Слишком много запросов. Подожди минуту.',
          }
      }
      const result = db.request(
        (req.headers.authorization || '').slice(7),
        event,
      )
      if (result.reply) result.reply = await explain(result.reply, event.text)
      res.end(JSON.stringify(result))
    } catch (err) {
      res.statusCode = err.status || 400
      if (!err.status) console.error(err.message)
      res.end(
        JSON.stringify({
          error: (err.status && err.message) || 'Не удалось выполнить запрос.',
        }),
      )
    }
    return
  }
  const file =
    path === '/' ||
    !path.includes('.') ||
    /^\/(lesson\/\w+|today|plan|profile)$/.test(path)
      ? 'index.html'
      : path.slice(1)
  if (
    !/^[\w.-]+$/.test(file) ||
    !types[extname(file)] ||
    !existsSync('dist/' + file)
  ) {
    res.writeHead(404)
    return res.end()
  }
  res.setHeader('Content-Type', types[extname(file)])
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self' https://telegram.org; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org; base-uri 'none'",
  )
  res.end(readFileSync('dist/' + file))
}).listen(port, process.env.HOST || '127.0.0.1', () =>
  console.log('Dobromath http://127.0.0.1:' + port),
)
if (
  process.env.TELEGRAM_TOKEN &&
  process.env.TELEGRAM_NAME &&
  process.env.PUBLIC_URL?.startsWith('https://')
)
  poll(db)
else console.log('Telegram · локальный режим, отправка выключена')
