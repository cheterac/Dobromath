import { createHmac, timingSafeEqual } from 'node:crypto'
import { assert } from '../shared/study.js'
export function verifyLaunch(raw, token, now = Date.now()) {
  assert(token && typeof raw === 'string', 'Mini App не подключено.', 403)
  const data = new URLSearchParams(raw),
    signature = Buffer.from(data.get('hash') || '', 'hex')
  data.delete('hash')
  const pairs = Array.from(data, ([k, v]) => k + '=' + v)
    .sort()
    .join('\n')
  const key = createHmac('sha256', 'WebAppData').update(token).digest()
  const mac = createHmac('sha256', key).update(pairs).digest()
  const age = now / 1000 - Number(data.get('auth_date'))
  assert(
    signature.length === 32 &&
      timingSafeEqual(mac, signature) &&
      age >= -30 &&
      age <= 300,
    'Данные Telegram недействительны. Открой приложение заново.',
    403,
  )
  const id = JSON.parse(data.get('user') || '{}').id
  assert(Number.isSafeInteger(id))
  return String(id)
}
