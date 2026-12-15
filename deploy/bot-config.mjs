import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
const { TELEGRAM_NAME, TELEGRAM_TOKEN } = parseEnv(readFileSync('.env', 'utf8'))
if (
  TELEGRAM_NAME !== 'dobromath_bot' ||
  !/^\d+:[\w-]{25,}$/.test(TELEGRAM_TOKEN)
)
  throw Error('Нет настройки Dobromath в .env')
const site = 'https://dobromath.online'
if (process.stdout.isTTY)
  throw Error('Конфигурация предназначена для защищённого канала')
process.stdout.write(
  [
    'PUBLIC_URL=' + site,
    'TELEGRAM_MODE=standby',
    'TELEGRAM_NAME=' + TELEGRAM_NAME,
    'TELEGRAM_TOKEN=' + TELEGRAM_TOKEN,
    '',
  ].join('\n'),
)
