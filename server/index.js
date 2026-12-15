import { accountOps, account } from './account.js'
import { localAccounts } from './account-db.js'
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
setInterval(() => {
  for (const [k, v] of rates) if (v.until < Date.now()) rates.delete(k)
}, 60000).unref()
createServer(async (req, res) => {
  const ip =
    (process.env.TRUST_PROXY === '1' && req.headers['x-real-ip']) ||
    req.socket.remoteAddress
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
  if (path === '/health' && req.method === 'GET') {
    try {
      db.db.prepare('SELECT 1 FROM profiles LIMIT 1').get()
      res.writeHead(200, {
        'Content-Type': 'text/plain',
        'Cache-Control': 'no-store',
      })
      return res.end('ok')
    } catch {
      res.writeHead(503)
      return res.end()
    }
  }
  if (path === '/api') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    try {
      if (req.method !== 'POST') throw { status: 405 }
      if (req.headers['content-type']?.split(';')[0] !== 'application/json')
        throw { status: 415 }
      let data = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        data += chunk
        if (data.length > 16000) throw { status: 413 }
      }
      const event = JSON.parse(data)
      if (['guest', 'preview', 'login', 'ask', 'mini'].includes(event.op)) {
        const k = ip + ':' + event.op,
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
      if (accountOps.has(event.op)) {
        const reply = await account(
          event,
          process.env.TELEGRAM_TOKEN,
          localAccounts(db.db),
          ip,
        )
        if (event.op === 'passwordLogin' && event.keepGuest === true)
          db.request(reply.token, {
            op: 'importGuest',
            guest: (req.headers.authorization || '').slice(7),
          })
        res.end(JSON.stringify(reply))
        return
      }
      if (event.op === 'register' && process.env.TELEGRAM_TOKEN)
        throw { status: 403, message: 'Создай аккаунт в Telegram.' }
      const result = db.request(
        (req.headers.authorization || '').slice(7),
        event,
      )
      if (result.reply) result.reply = await explain(result.reply, event.text)
      res.end(JSON.stringify(result))
    } catch (err) {
      res.statusCode = err.status || 400
      if (!err.status) console.error('Ошибка запроса', err.name)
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
  process.env.TELEGRAM_MODE !== 'standby' &&
  process.env.TELEGRAM_TOKEN &&
  process.env.TELEGRAM_NAME &&
  process.env.PUBLIC_URL?.startsWith('https://')
)
  poll(db)
else console.log('Telegram · локальный режим, отправка выключена')
