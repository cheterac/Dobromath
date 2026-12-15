import { verifyLaunch } from './launch.js'
import { ticket, expire } from './tickets.js'
import { raceAction } from '../shared/race.js'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomInt, createHash } from 'node:crypto'
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import {
  freshState,
  mathState,
  assert,
  apply,
  summary,
  widget,
  todayOf,
} from '../shared/study.js'
import { testAction } from './exam.js'
import { draft, accept, parsePlan, reminder } from './plan.js'
import { lessonReply, modelEnabled } from './ai.js'
const key = () => randomBytes(24).toString('hex')
const digest = (t) => createHash('sha256').update(t).digest('hex')
export function store(path = ':memory:') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec(readFileSync(new URL('001.sql', import.meta.url), 'utf8'))
  const run = (q, ...p) => db.prepare(q).run(...p),
    one = (q, ...p) => db.prepare(q).get(...p)
  const load = (uid) =>
    mathState(JSON.parse(one('SELECT body FROM profiles WHERE id=?', uid).body))
  function save(uid, s) {
    s.rev++
    run('UPDATE profiles SET body=? WHERE id=?', JSON.stringify(s), uid)
  }
  function session(uid) {
    const token = key()
    run(
      'INSERT INTO sessions VALUES(?,?,?)',
      digest(token),
      uid,
      Date.now() + 90 * 86400000,
    )
    return token
  }
  function issue(uid, kind) {
    run(
      'DELETE FROM codes WHERE expires<? OR (uid=? AND kind=?)',
      Date.now(),
      uid,
      kind,
    )
    const token =
      kind === 'login'
        ? String(randomInt(10000000, 100000000))
        : key().slice(0, 32)
    run(
      'INSERT INTO codes VALUES(?,?,?,?)',
      digest(token),
      kind,
      uid,
      Date.now() + 300000,
    )
    return token
  }
  function lookup(value, kind) {
    const uid = one(
      'SELECT uid FROM codes WHERE code=? AND kind=? AND expires>?',
      digest(String(value)),
      kind,
      Date.now(),
    )?.uid
    assert(uid, 'Код недействителен или уже использован.', 403)
    return uid
  }
  function link(value, chat, confirm) {
    const uid = lookup(value, 'bot'),
      s = load(uid)
    if (confirm) {
      assert(!byChat(chat) && !s.linked, 'Сначала отвяжи предыдущий профиль.')
      run('UPDATE profiles SET chat=? WHERE id=?', String(chat), uid)
      s.linked = true
      save(uid, s)
      run('DELETE FROM codes WHERE code=?', digest(value))
    }
    return s.name
  }
  const byChat = (chat) =>
    one('SELECT id FROM profiles WHERE chat=?', String(chat))?.id
  function out(s, extra = {}) {
    const { intent, botQuiz, exam, ...safe } = s
    let visible = null
    if (exam) {
      const { keys, ...rest } = exam
      visible = rest
    }
    return {
      now: Date.now(),
      publicUrl: process.env.PUBLIC_URL || '',
      state: { ...safe, exam: visible },
      widget: widget(s),
      ai: modelEnabled(),
      bot: !!process.env.TELEGRAM_TOKEN,
      telegramAuth: !!process.env.TELEGRAM_TOKEN,
      ...extra,
    }
  }
  function merge(a, b) {
    a.attempts = [...a.attempts, ...b.attempts].sort((x, y) => x.time - y.time)
    a.dates = [...new Set([...a.dates, ...b.dates])]
    for (const [id, dates] of Object.entries(b.done))
      a.done[id] = [...new Set([...(a.done[id] || []), ...dates])]
    for (const [id, r] of Object.entries(b.runs))
      if (
        !a.runs[id] ||
        (!a.runs[id].finished && (r.finished || r.stage > a.runs[id].stage))
      )
        a.runs[id] = r
    for (const [id, m] of Object.entries(b.mastered))
      if (!a.mastered[id] || a.mastered[id].time < m.time) a.mastered[id] = m
    a.skipped = [...new Set([...a.skipped, ...b.skipped])].filter(
      (id) => !a.done[id],
    )
    a.exam ??= b.exam
  }
  function handle(token, e, chatUid) {
    assert(e && typeof e.op === 'string')
    if (e.op === 'mini') {
      const uid = byChat(verifyLaunch(e.data, process.env.TELEGRAM_TOKEN))
      assert(uid, 'Сначала привяжи Telegram в профиле.', 403)
      return out(load(uid), { token: session(uid) })
    }
    if (e.op === 'guest') {
      const uid = key(),
        s = freshState()
      run('INSERT INTO profiles(id,body) VALUES(?,?)', uid, JSON.stringify(s))
      return out(s, { token: session(uid) })
    }
    const uid =
      chatUid ||
      one(
        'SELECT uid FROM sessions WHERE token=? AND expires>?',
        digest(token),
        Date.now(),
      )?.uid
    assert(uid, 'Сессия истекла. Войди снова по коду.', 401)
    const s = load(uid)
    if (expire(s)) save(uid, s)
    if (e.op === 'get') return out(s)
    if (e.op === 'importGuest') {
      const guest = one(
        'SELECT uid FROM sessions WHERE token=? AND expires>?',
        digest(e.guest),
        Date.now(),
      )
      assert(s.telegramAccount && guest, 'Нужен профиль гостя.', 403)
      const other = load(guest.uid)
      assert(other.demo, 'Можно перенести только гостевой прогресс.', 403)
      const eid = 'import.' + guest.uid
      if (!one('SELECT 1 FROM events WHERE uid=? AND eid=?', uid, eid)) {
        merge(s, other)
        s.plan ??= other.plan
        save(uid, s)
        run('INSERT INTO events VALUES(?,?)', uid, eid)
        run(
          'INSERT OR IGNORE INTO events SELECT ?,eid FROM events WHERE uid=?',
          uid,
          guest.uid,
        )
      }
      return out(s)
    }
    if (e.op === 'logout') {
      run('DELETE FROM sessions WHERE token=?', digest(token))
      return { logout: true }
    }
    if (e.op === 'reset') {
      assert(
        s.demo && e.confirm === true,
        'Сброс доступен только в демопрофиле.',
        403,
      )
      const clean = freshState()
      clean.rev = s.rev
      save(uid, clean)
      return out(clean)
    }
    if (e.op === 'code' || e.op === 'telegram') {
      assert(!s.telegramAccount, 'Войди через Telegram и пароль.', 403)
      assert(!s.demo, 'Сначала сохрани профиль.')
      const code = issue(uid, e.op === 'code' ? 'login' : 'bot')
      return out(s, {
        code,
        link: process.env.TELEGRAM_NAME
          ? 'https://t.me/' + process.env.TELEGRAM_NAME + '?start=' + code
          : null,
      })
    }
    if (e.op === 'preview' || e.op === 'login') {
      assert(s.demo, 'Сначала выйди из текущего профиля.')
      const target = lookup(e.code, 'login'),
        a = load(target)
      if (e.op === 'preview') return out(s, { preview: a.name })
      assert(e.confirm === a.name, 'Подтверди объединение профилей.')
      merge(a, s)
      save(target, a)
      run(
        'INSERT OR IGNORE INTO events SELECT ?,eid FROM events WHERE uid=?',
        target,
        uid,
      )
      run('DELETE FROM profiles WHERE id=?', uid)
      run('DELETE FROM codes WHERE code=?', digest(String(e.code)))
      return out(a, { token: session(target) })
    }
    let result = {}
    if (['begin', 'ticketAnswer', 'handin'].includes(e.op)) ticket(s, e)
    else if (['raceStart', 'raceStop', 'raceAnswer'].includes(e.op))
      raceAction(s, e)
    else if (e.op === 'register') {
      assert(
        s.demo &&
          typeof e.name === 'string' &&
          e.name.trim().length > 0 &&
          e.name.length <= 40,
      )
      s.name = e.name.trim()
      s.demo = false
    } else if (e.op === 'unlink') {
      assert(
        !s.telegramAccount,
        'Этот Telegram используется для входа. Можно отключить напоминания.',
        403,
      )
      run('UPDATE profiles SET chat=NULL WHERE id=?', uid)
      run("DELETE FROM codes WHERE uid=? AND kind='bot'", uid)
      s.linked = false
      if (s.prefs.channel === 'telegram') s.prefs.channel = 'off'
    } else if (e.op === 'settings') {
      const p = { ...s.prefs, ...e.prefs }
      assert(
        ['off', 'app', 'telegram'].includes(p.channel) &&
          ['time', 'quietFrom', 'quietTo'].every((k) =>
            /^([01]\d|2[0-3]):[0-5]\d$/.test(p[k]),
          ),
        'Проверь время.',
      )
      assert(
        p.channel !== 'telegram' || s.linked,
        'Привяжи Telegram в профиле.',
      )
      try {
        todayOf({ prefs: p })
      } catch {
        assert(false, 'Проверь часовой пояс.')
      }
      s.prefs = Object.fromEntries(
        Object.keys(freshState().prefs).map((k) => [k, p[k]]),
      )
    } else if (e.op === 'draft') {
      s.draft = draft(s, e)
    } else if (e.op === 'parse') {
      result = parsePlan(s, String(e.text))
    } else if (e.op === 'accept') {
      assert(
        s.draft && s.draft.id === e.draft && e.base === s.draft.base,
        'План изменился. Сравни черновик с текущим расписанием.',
        409,
      )
      accept(s, s.draft)
    } else if (e.op === 'reject') {
      assert(s.draft?.id === e.draft, 'Черновик изменился.', 409)
      s.draft = null
    } else if (e.op === 'notify') {
      const t = summary(s)
      assert(
        reminder(s) === 'app' && !t.all && t.ids.length,
        'Напоминание не требуется.',
        409,
      )
      result.send = !!run(
        'INSERT OR IGNORE INTO deliveries VALUES(?,?)',
        uid,
        t.day,
      ).changes
    } else {
      assert(typeof e.id === 'string' && e.id.length >= 8 && e.id.length <= 96)
      if (one('SELECT 1 FROM events WHERE uid=? AND eid=?', uid, e.id))
        return out(s, { duplicate: true })
      assert(
        Number.isSafeInteger(e.time) &&
          e.time <= Date.now() + 120000 &&
          e.time > Date.now() - 90 * 86400000,
        'Проверь часы на устройстве.',
      )
      const event = Object.fromEntries(
        [
          'id',
          'time',
          'op',
          'lesson',
          'step',
          'version',
          'task',
          'value',
          'index',
          'zone',
        ].map((k) => [k, e[k]]),
      )
      if (e.lesson === 'exam') result = testAction(s, event)
      else {
        assert(
          !Object.values(s.tests || {}).some((v) => !v.report),
          'Дождись сдачи билета.',
        )
        if (e.op === 'ask') {
          assert(typeof e.text === 'string' && e.text.length <= 1500)
          result.reply = lessonReply(
            s,
            e.lesson,
            e.text,
            String(e.input || '').slice(0, 256),
          )
        }
        Object.assign(result, apply(s, event))
      }
      run('INSERT INTO events VALUES(?,?)', uid, e.id)
    }
    save(uid, s)
    return out(s, result)
  }
  function atomic(f) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const v = f()
      db.exec('COMMIT')
      return v
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  return {
    sweep() {
      for (const { id, body } of db
        .prepare(
          "SELECT id,body FROM profiles WHERE json_extract(body,'$.tests') IS NOT NULL",
        )
        .all()) {
        const s = JSON.parse(body)
        if (expire(s)) save(id, s)
      }
    },
    db,
    save,
    load,
    byChat,
    link: (...args) => atomic(() => link(...args)),
    request: (...args) => atomic(() => handle(...args)),
    claim: (uid, day) =>
      !!run('INSERT OR IGNORE INTO deliveries VALUES(?,?)', uid, day).changes,
  }
}
