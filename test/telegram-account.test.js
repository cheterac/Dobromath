import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { store } from '../server/store.js'
import { chat } from '../server/telegram.js'
import { account, botResponse } from '../server/account.js'
import { localAccounts } from '../server/account-db.js'
import { envelope, solvedVariants } from '../shared/study.js'
const token = randomUUID()
const base = 'https://dobromath.online'
function signed(id, username) {
  const data = new URLSearchParams({
    auth_date: String(Math.floor(Date.now() / 1000)),
    query_id: randomUUID(),
    user: JSON.stringify({ id, username }),
  })
  const secret = createHmac('sha256', 'WebAppData').update(token).digest()
  data.set(
    'hash',
    createHmac('sha256', secret)
      .update(
        [...data]
          .map(([k, v]) => k + '=' + v)
          .sort()
          .join('\n'),
      )
      .digest('hex'),
  )
  return data.toString()
}
test('Профиль на VPS, сообщения бота и сброс по подписанному Telegram ID', async () => {
  const db = store(),
    profiles = localAccounts(db.db),
    password = randomUUID()
  const auth = (op, body) => account({ op, ...body }, token, profiles)
  const username = 'TestDobro'
  const start = (text) =>
    botResponse(
      { chat: { id: 123, type: 'private' }, from: { id: 123 }, text },
      base,
    ).reply_markup.inline_keyboard[0][0].web_app.url
  assert.equal(start('/start register'), base + '/telegram/register')
  assert.equal(start('/start reset'), base + '/telegram/reset')
  await auth('telegramRegister', { data: signed(123, username), password })
  const uid = db.byChat('123')
  assert.ok(uid)
  assert.equal(db.byChat('321'), undefined)
  assert.equal(db.load(uid).linked, true)
  assert.match((await chat(db, '123', '/start')).text, /@testdobro/)
  const { token: s } = await auth('passwordLogin', { username, password })
  const send = (op, value) =>
    db.request(
      s,
      envelope(db.request(s, { op: 'get' }).state, 'square', op, value),
    )
  send('variant', 0)
  send('attempt', '4')
  send('attempt', '-6')
  assert.match(
    (await chat(db, '123', '/progress')).text,
    /Разность квадратов · пройдено/,
  )
  const changed = randomUUID()
  await assert.rejects(
    auth('telegramReset', { data: signed(321, username), password: changed }),
  )
  assert.ok(db.request(s, { op: 'get' }).state.telegramAccount)
  await auth('telegramReset', {
    data: signed(123, 'ChangedNick'),
    password: changed,
  })
  assert.throws(() => db.request(s, { op: 'get' }))
  await assert.rejects(auth('passwordLogin', { username, password }))
  const { token: fresh } = await auth('passwordLogin', {
    username,
    password: changed,
  })
  assert.ok(
    solvedVariants(db.request(fresh, { op: 'get' }).state).square.has(0),
  )
  assert.equal(db.byChat('123'), uid)
  db.db.close()
})
