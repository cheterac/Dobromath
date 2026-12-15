import { assert, freshState } from '../shared/study.js'
const encoder = new TextEncoder()
const bytes = (s) => encoder.encode(s)
const hex = (data) =>
  Array.from(new Uint8Array(data), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  )
const random = () => hex(crypto.getRandomValues(new Uint8Array(24)))
const sha = async (value) =>
  hex(await crypto.subtle.digest('SHA-256', bytes(value)))
const loginOf = (u) =>
  String(u || '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase()
const loginValid = (login) => /^[a-z][a-z0-9_]{3,31}$/.test(login)
const loginError = 'Проверь имя пользователя Telegram и пароль.'
const launchError = 'Открой форму заново через кнопку «Аккаунт» в Telegram.'
const unavailable = 'Telegram временно недоступен.'
const conflict =
  'Этот Telegram уже зарегистрирован. Войди или восстанови пароль.'
const throttled = 'Много попыток. Попробуй через пять минут.'
const timeout = 300000
export const accountOps = new Set([
  'passwordLogin',
  'telegramRegister',
  'telegramReset',
])

async function hmacKey(key) {
  return crypto.subtle.importKey(
    'raw',
    key,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}
export async function identity(raw, token, now = Date.now()) {
  assert(token, unavailable, 503)
  assert(typeof raw === 'string' && raw.length <= 8192, launchError, 403)
  const data = new URLSearchParams(raw)
  const hash = data.get('hash')
  assert(
    /^[a-f0-9]{64}$/.test(hash) &&
      new Set(data.keys()).size === [...data].length,
    launchError,
    403,
  )
  data.delete('hash')
  const payload = [...data]
    .map(([k, v]) => k + '=' + v)
    .sort()
    .join('\n')
  const secret = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(bytes('WebAppData')),
    bytes(token),
  )
  const valid = await crypto.subtle.verify(
    'HMAC',
    await hmacKey(secret),
    Uint8Array.from(hash.match(/../g), (v) => parseInt(v, 16)),
    bytes(payload),
  )
  const signedAt = Number(data.get('auth_date')) * 1000
  assert(
    valid &&
      Number.isSafeInteger(signedAt) &&
      now - signedAt >= -30000 &&
      now - signedAt <= timeout,
    launchError,
    403,
  )
  let user
  try {
    user = JSON.parse(data.get('user'))
  } catch {}
  assert(
    Number.isSafeInteger(user?.id) && user.id > 0 && !user.is_bot,
    launchError,
    403,
  )
  // Never identify a recovery target by a username, query parameter or client-supplied ID.
  return {
    tg: await sha('dobromath:tg:' + user.id),
    chatId: String(user.id),
    login: loginOf(user.username),
    signedAt,
    proof: await sha(hash),
  }
}
async function derive(password, salt) {
  // Workers limits each individual PBKDF2 invocation to 100,000 iterations.
  let material = bytes(password)
  for (let i = 0; i < 6; i++) {
    const key = await crypto.subtle.importKey(
      'raw',
      material,
      'PBKDF2',
      false,
      ['deriveBits'],
    )
    material = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: bytes(salt + ':' + i),
        iterations: 100000,
        hash: 'SHA-256',
      },
      key,
      256,
    )
  }
  return hex(material)
}
const equal = (a, b) => {
  let diff = a.length ^ b.length
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
export async function account(e, token, repo, ip = '') {
  const now = Date.now()
  if (e.op === 'passwordLogin') {
    const login = loginOf(e.username)
    assert(
      loginValid(login) &&
        typeof e.password === 'string' &&
        e.password.length <= 128,
      loginError,
      403,
    )
    if (ip)
      assert(await repo.limit(await sha('ip:' + ip), now, 40), throttled, 429)
    const bucket = await sha('login:' + login)
    assert(await repo.limit(bucket, now, 8), throttled, 429)
    const row = await repo.byLogin(login)
    const check = await derive(e.password, row?.salt || random())
    assert(row && equal(check, row.verifier), loginError, 403)
    const session = random()
    await repo.enter(row, await sha(session), now + 90 * 86400000, bucket)
    return { token: repo.format(row.uid, session) }
  }
  assert(e.op === 'telegramRegister' || e.op === 'telegramReset')
  const verified = await identity(e.data, token, now)
  const { tg, login, signedAt, proof } = verified
  const old = await repo.byId(tg)
  const reset = e.op === 'telegramReset'
  assert(
    !old || (old.proof !== proof && old.signed_at <= signedAt),
    launchError,
    403,
  )
  if (reset)
    assert(
      old,
      'Для этого аккаунта Telegram ещё нет профиля. Выбери регистрацию.',
      404,
    )
  else {
    assert(!old, conflict, 409)
    assert(
      loginValid(login),
      'Укажи имя пользователя в настройках Telegram и открой форму заново.',
    )
    assert(
      !(await repo.byLogin(login)),
      'Этот логин занят. Смена ника в Telegram не переносит профиль.',
      409,
    )
  }
  assert(
    typeof e.password === 'string' &&
      e.password.trim().length >= 12 &&
      e.password.length <= 128,
    'Пароль должен содержать от 12 до 128 символов.',
  )
  const salt = random(),
    verifier = await derive(e.password, salt)
  const record = { tg, proof, signedAt, salt, verifier }
  try {
    if (reset) await repo.reset(old, record)
    else
      await repo.create(
        { ...record, uid: random(), login, chatId: verified.chatId },
        {
          ...freshState(),
          name: '@' + login,
          demo: false,
          telegramAccount: true,
        },
      )
  } catch (err) {
    if (err.status) throw err
    if (/unique|constraint/i.test(err.message)) assert(false, launchError, 409)
    throw err
  }
  return { username: old?.login || login }
}

export function botResponse(msg, base) {
  if (
    msg?.chat?.type !== 'private' ||
    !Number.isSafeInteger(msg.from?.id) ||
    msg.from.id !== msg.chat.id ||
    msg.from.is_bot
  )
    return
  const cmd = msg.text?.trim().split(/\s+/) || []
  if (!['/start', '/register', '/reset', '/help'].includes(cmd[0])) return
  const reset = cmd[0] === '/reset' || cmd[1] === 'reset'
  const create = {
    text: 'Создать аккаунт',
    web_app: { url: base + '/telegram/register' },
  }
  const recover = {
    text: 'Сменить пароль',
    web_app: { url: base + '/telegram/reset' },
  }
  return {
    method: 'sendMessage',
    chat_id: msg.from.id,
    text: reset
      ? 'Сменить пароль можно только для аккаунта, привязанного к этому Telegram. Прогресс сохранится.'
      : 'Добро пожаловать в Dobromath! Задай пароль в форме ниже. На сайте войди по имени пользователя Telegram и паролю. Не отправляй пароль в чат.',
    reply_markup: {
      inline_keyboard: [
        [reset ? recover : create],
        [reset ? create : recover],
        [{ text: 'Открыть Dobromath', url: base + '/login' }],
      ],
    },
  }
}

// D1 and Node's SQLite use the same schema for Telegram identities. User data
// stays in the existing profiles table and is never copied into credentials.
export function accountRepo(db, hosted) {
  const q = (sql, ...params) => db.prepare(sql).bind(...params)
  const one = (sql, ...params) => q(sql, ...params).first()
  const proof = (r) => [
    q('DELETE FROM used_launches WHERE until<?', Date.now()),
    q(
      'INSERT INTO used_launches(proof,until) VALUES(?,?)',
      r.proof,
      r.signedAt + timeout,
    ),
  ]
  return {
    byLogin: (login) => one('SELECT * FROM accounts WHERE login=?', login),
    byId: (tg) => one('SELECT * FROM accounts WHERE tg=?', tg),
    async limit(bucket, now, max) {
      const [, r] = await db.batch([
        q('DELETE FROM login_limits WHERE until<?', now),
        q(
          'INSERT INTO login_limits(bucket,until,attempts) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<?',
          bucket,
          now + timeout,
          max,
        ),
      ])
      return r.meta.changes === 1
    },
    async create(r, state) {
      const insert = hosted
        ? q(
            'INSERT INTO profiles(id,owner,version,body) VALUES(?,?,?,?)',
            r.uid,
            'telegram',
            random(),
            JSON.stringify({ state, sessions: [], events: [], notified: [] }),
          )
        : q(
            'INSERT INTO profiles(id,body,chat) VALUES(?,?,?)',
            r.uid,
            JSON.stringify({ ...state, linked: true }),
            r.chatId,
          )
      await db.batch([
        ...proof(r),
        insert,
        q(
          'INSERT INTO accounts(tg,uid,login,salt,verifier,proof,signed_at) VALUES(?,?,?,?,?,?,?)',
          r.tg,
          r.uid,
          r.login,
          r.salt,
          r.verifier,
          r.proof,
          r.signedAt,
        ),
      ])
    },
    async reset(old, r) {
      const args = [old.uid, r.tg, r.proof]
      const onlyUpdated =
        ' AND EXISTS (SELECT 1 FROM accounts WHERE tg=? AND proof=?)'
      const revoke = hosted
        ? [
            q(
              "UPDATE profiles SET version=?,body=json_set(body,'$.sessions',json('[]')),code=NULL,until=NULL WHERE id=? AND owner='telegram'" +
                onlyUpdated,
              random(),
              ...args,
            ),
          ]
        : [
            q('DELETE FROM sessions WHERE uid=?' + onlyUpdated, ...args),
            q('DELETE FROM codes WHERE uid=?' + onlyUpdated, ...args),
          ]
      const result = await db.batch([
        ...proof(r),
        q(
          'UPDATE accounts SET verifier=?,salt=?,proof=?,signed_at=? WHERE tg=? AND verifier=? AND uid=?',
          r.verifier,
          r.salt,
          r.proof,
          r.signedAt,
          r.tg,
          old.verifier,
          old.uid,
        ),
        ...revoke,
        q(
          'DELETE FROM login_limits WHERE bucket=?',
          await sha('login:' + old.login),
        ),
      ])
      assert(result[2].meta.changes === 1, launchError, 409)
    },
    async enter(row, hash, end, bucket) {
      const session = JSON.stringify({ hash, end })
      const guard = 'SELECT uid FROM accounts WHERE uid=? AND verifier=?'
      const insert = hosted
        ? q(
            "UPDATE profiles SET version=?,body=json_insert(CASE WHEN json_array_length(body,'$.sessions')>=32 THEN json_remove(body,'$.sessions[0]') ELSE body END,'$.sessions[#]',json(?)) WHERE owner='telegram' AND id=(" +
              guard +
              ')',
            random(),
            session,
            row.uid,
            row.verifier,
          )
        : q(
            'INSERT INTO sessions(token,uid,expires) SELECT ?,uid,? FROM (' +
              guard +
              ')',
            hash,
            end,
            row.uid,
            row.verifier,
          )
      const [result] = await db.batch([
        insert,
        q('DELETE FROM login_limits WHERE bucket=?', bucket),
      ])
      assert(result.meta.changes === 1, loginError, 403)
    },
    format: (id, secret) => (hosted ? 'tg.' + id + '.' + secret : secret),
  }
}
