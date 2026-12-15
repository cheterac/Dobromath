import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { practice, readNumber, square, route } from '../shared/catalog.js'
import {
  freshState,
  localDay,
  summary,
  apply,
  envelope,
  errors,
  tutor,
  streak,
  widget,
  current,
} from '../shared/study.js'
import { store } from '../server/store.js'
import { topics } from '../shared/topics.js'
import { ranges, initial, model, track } from '../shared/models.js'
import { tickets } from '../shared/tickets.js'
import { expire, ticket } from '../server/tickets.js'
import { raceAction } from '../shared/race.js'
import { draft, accept, parsePlan, reminder } from '../server/plan.js'
import { chat, formulaPNG } from '../server/telegram.js'
import { verifyLaunch } from '../server/launch.js'
const train = (s, id, op, value, now) =>
  apply(s, envelope(s, id, op, value, now))
test('Первые ответы, версии, варианты и правила всех 10 задач', () => {
  const keys = {
    sub: [5, -5],
    square: [4, -6],
    root: [-1, 2],
    review: [10, -8],
    cancel: [0, 0],
    motion: [9, 13.5],
    spring: [2, 3],
    chain: [12, 24],
    hospital: [1.5, 2],
    loop: [2.5, 5],
    integral: [3, 8],
  }
  assert.equal(Object.keys(topics).length, 8)
  assert.equal(Object.keys(keys).length - 1, 10)
  for (const [id, pair] of Object.entries(keys)) {
    const s = freshState()
    train(s, id, 'open')
    for (const n of pair) {
      const r = s.runs[id]
      let q = practice(id, r)
      assert.equal(q.answer, n, id)
      assert(
        q.tip && q.solution.length && q.source && q.version && q.steps.length,
      )
      while (current(r, id).step)
        train(s, id, 'attempt', current(r, id).step.correct)
      train(s, id, 'attempt', String(n))
    }
    assert(s.runs[id].finished, id)
    assert.equal(errors(s).length, 0)
    train(s, id, 'again')
    assert.equal(s.runs[id].round, 1)
  }
})
test('Эквивалентные числа, точные дроби и границы ввода', () => {
  for (const a of [' −6,00 ', '-6.0', '-12/2', '−2·(2+1)'])
    assert(readNumber(a).matches(-6))
  for (const a of ['', '−', '0/0', 'x+2', '2**4', '1.2.3', '√9', '1e9'])
    assert(readNumber(a).error)
  assert(!readNumber('4.000000000000000001').matches(4))
  assert.throws(() => square(0))
})
test('Верный и ошибочный маршрут, история, дубль и свежий пример', () => {
  const db = store(),
    { token } = db.request('', { op: 'guest' })
  let s = db.request(token, { op: 'get' }).state
  const doIt = (op, v) => {
    const e = envelope(s, 'square', op, v),
      result = db.request(token, e)
    s = result.state
    assert(db.request(token, e).duplicate)
    return result
  }
  doIt('open')
  doIt('attempt', '')
  assert.equal(s.attempts.length, 0)
  doIt('hint')
  doIt('attempt', 1)
  doIt('attempt', 1)
  assert.match(errors(s)[0].note, /−4x/)
  doIt('attempt', 0)
  doIt('attempt', 2)
  doIt('attempt', '5')
  assert.equal(errors(s).length, 2)
  doIt('attempt', '4')
  doIt('attempt', '−6')
  assert.equal(summary(s).n, 1)
  assert.equal(errors(s)[0].status, 'Получилось самостоятельно')
  assert.equal(summary(s).count, 1)
  const other = db.request('', { op: 'guest' })
  assert.equal(summary(other.state).n, 0)
  assert.throws(() => db.request('wrong', { op: 'get' }))
})
test('Пропуск, отмена, последний этап и устаревшие ответы', () => {
  const s = freshState()
  train(s, 'sub', 'open')
  train(s, 'sub', 'attempt', '5')
  const old = envelope(s, 'sub', 'attempt', '-5')
  train(s, 'sub', 'skip')
  assert.equal(summary(s).next, 'square')
  assert.equal(summary(s).n, 0)
  assert.equal(s.dates.length, 0)
  train(s, 'sub', 'undo')
  assert.equal(s.runs.sub.stage, 1)
  apply(s, old)
  assert.throws(() => apply(s, old))
  train(s, 'square', 'skip')
  train(s, 'root', 'skip')
  assert.equal(summary(s).next, 'review')
  train(s, 'review', 'skip')
  assert.equal(summary(s).next, 'exam')
  assert.throws(() => train(s, 'exam', 'skip'))
})
test('Локальные даты и серия 1 → 1 → 2, пропуск и поздняя синхронизация', () => {
  const s = freshState()
  const start = Date.parse('2026-01-01T20:59:59Z')
  for (const [id, a, b, time, count] of [
    ['sub', 5, -5, start, 1],
    ['square', 4, -6, start, 1],
    ['root', -1, 2, start + 1000, 2],
  ]) {
    train(s, id, 'open', null, time)
    train(s, id, 'attempt', String(a), time)
    train(s, id, 'attempt', String(b), time)
    assert.equal(summary(s, time).count, count)
  }
  assert.equal(localDay(start, 'Europe/Moscow'), '2026-01-01')
  assert.equal(summary(s, start + 3 * 86400000).count, 0)
  assert.deepEqual(streak([...s.dates, '2026-01-04'], '2026-01-04'), {
    count: 1,
    best: 2,
  })
  assert.equal(
    streak([...s.dates, '2026-01-04', '2026-01-03'], '2026-01-04').count,
    4,
  )
})
test('Контекст репетитора, новый самостоятельный вариант после помощи', () => {
  const s = freshState()
  train(s, 'root', 'open')
  const msg = tutor(s, 'root', 'Почему минус?', '')
  assert.match(msg.text, /оба знака/)
  assert.match(msg.source, /limits_problems/)
  train(s, 'root', 'attempt', '-1')
  train(s, 'root', 'ask')
  train(s, 'root', 'attempt', '2')
  assert(!s.done.root)
  const q = practice('root', s.runs.root)
  assert.notEqual(q.answer, 2)
  train(s, 'root', 'attempt', String(q.answer))
  assert(s.done.root)
})
test('План, отказ, согласие, конфликт, лимиты и тихие часы', () => {
  const s = freshState()
  const d = parsePlan(
    s,
    'До РК‑1 три дня. Сегодня есть 10 минут, завтра 20, потом 15',
  ).draft
  assert.deepEqual(
    d.days.map((r) => r.blocks.map((b) => b.min)),
    [
      [3, 7],
      [5, 10, 5],
      [10, 5],
    ],
  )
  accept(s, d)
  const rev = s.plan.version
  parsePlan(s, 'Завтра смогу только 5 минут')
  s.draft = null
  assert.equal(s.plan.days[1].limit, 20)
  const changed = parsePlan(s, 'Завтра смогу только 5 минут').draft
  accept(s, changed)
  assert.equal(s.plan.days[1].limit, 5)
  assert(s.plan.version > rev)
  assert.throws(() => accept(s, d))
  assert.throws(() => draft(s, { ...changed, budgets: [-1] }))
  assert.equal(widget(s).goal, '0/2')
  s.prefs.channel = 'telegram'
  s.prefs.time = '23:00'
  assert(!reminder(s, Date.parse('2026-01-01T20:00:00Z')))
})
test('Восемь кейсов и сохранение вычислений моделей', () => {
  for (const [id, c] of Object.entries(topics)) {
    const s = freshState()
    const choose = (step, value) =>
      apply(s, { ...envelope(s, id, 'case', value), step })
    assert(choose(0, (c.bad + 1) % 3).wrong)
    choose(0, c.bad)
    choose(1, c.bad % 2)
    choose(2, (c.bad + 1) % 2)
    assert.equal(s.runs[id].stage, 1)
    assert.deepEqual(errors(s)[0].params, initial(id))
    for (const [k, , lo, hi] of ranges[id])
      for (const x of [lo, hi]) {
        const p = { ...initial(id), [k]: x },
          g = model(id, p)
        for (let j = 0; j <= 20; j++) {
          const t = g.minX + ((g.maxX - g.minX) * j) / 20,
            values = g.values(t)
          assert(
            values.every((n) => n == null || Number.isFinite(n)),
            id,
          )
          values.forEach((v, i) => {
            if (v !== null) assert.equal(v, g.fn(t)[i])
          })
        }
      }
  }
  const m = (id) => model(id, initial(id))
  assert.deepEqual(m('square').values(2), [null, null])
  assert.deepEqual(
    m('square')
      .values(1.9)
      .map((v) => +v.toFixed(1)),
    [-0.1, 3.9],
  )
  assert.deepEqual(m('root').values(0), [null, null])
  assert.equal(m('root').fn(1e-14)[1], -1)
  assert.deepEqual(m('hospital').values(0), [1, 1.5, null])
  assert.deepEqual(m('chain').values(1), [9, 9, 9])
  assert.deepEqual(m('chain').values(2), [15, 21, 25])
  assert.deepEqual(m('motion').values(3), [18, 9])
  assert.deepEqual(m('integral').values(3), [5, 3])
  assert.match(m('spring').detail, /3,14159/)
  assert.throws(() => model('spring', { ...initial('spring'), m: 0 }))
})
test('Нет ложного прохождения петли', () => {
  for (const h of [0, 0.5, 1, 1.01, 2, 2.4, 2.49999, 2.5, 3, 4]) {
    const b = track(h, 1)
    assert.equal(b.complete, h >= 2.5)
    assert.equal(b.turn, h <= 1)
    assert.equal(b.at(b.end + 1), b.stop)
    if (h > 1 && h < 2.5)
      assert(Math.abs(2 * h - 2 + 3 * Math.cos(b.stop)) < 1e-9)
    if (h <= 1) assert(Math.abs(1 - Math.cos(b.stop) - h) < 1e-9)
  }
  assert.throws(() => track(2.5, 0))
})
test('Четыре билета, серверный дедлайн, итог и повторная сдача', () => {
  assert.equal(Object.keys(tickets).length, 4)
  const answers = {
    rk1a: [5, 14, 4, 2, 0.5],
    rk1b: [4, 0, 3, 5, 3],
    rk2a: [3, -2, 2.5],
    rk2b: [3, -8, 7],
  }
  for (const [key, expected] of Object.entries(answers)) {
    const s = freshState()
    ticket(s, { op: 'begin', key }, 1000)
    let r = s.tests[key]
    assert(!r.report && !r.questions[0].answer)
    ticket(
      s,
      { op: 'ticketAnswer', key, start: 1000, index: 0, value: '0' },
      2000,
    )
    expected.forEach((v, index) =>
      ticket(
        s,
        { op: 'ticketAnswer', key, start: 1000, index, value: String(v) },
        3000,
      ),
    )
    expire(s, r.end)
    assert.equal(
      r.report.reduce((n, r) => n + r.points, 0),
      16,
    )
    assert.equal(errors(s).length, 1)
    assert(!expire(s, r.end + 1))
    assert.equal(errors(s).length, 1)
  }
})
test('Мини-РК скрывает ключи, сохраняет первую и последнюю попытку', () => {
  const db = store(),
    { token } = db.request('', { op: 'guest' })
  let s = db.request(token, { ...envelope(freshState(), 'exam', 'open') }).state
  assert(!s.exam.keys)
  for (const [index, value] of [
    [0, '0'],
    [0, '3'],
    [1, '12'],
    [0, null],
  ]) {
    s = db.request(token, {
      ...envelope(s, 'exam', value ? 'examSave' : 'submit', value),
      index,
      task: s.exam.id,
    }).state
  }
  assert.equal(s.exam.report[0].first, false)
  assert(s.exam.passed)
  assert.equal(summary(s).n, 0)
})
test('Рекорды, приоритет точности, раздельные наборы', () => {
  const s = freshState()
  for (const subject of ['math', 'physics'])
    for (const level of [1, 2])
      for (const [score, duration] of [
        [5, 5000],
        [4, 2000],
        [5, 4500],
      ]) {
        raceAction(s, { op: 'raceStart', subject, level }, 1000)
        s.race.qs.forEach((q, index) =>
          raceAction(
            s,
            {
              op: 'raceAnswer',
              index,
              start: 1000,
              value: String(index < score ? q[2] : 0),
            },
            1000 + duration,
          ),
        )
        assert.deepEqual(s.records[subject + level], {
          score: 5,
          elapsed: Math.min(duration === 2000 ? 5000 : duration, 5000),
        })
      }
  assert.equal(Object.keys(s.records).length, 4)
  assert.equal(s.dates.length, 0)
})
test('Единый профиль, одноразовые коды, чат и Mini App', async () => {
  const db = store(),
    a = db.request('', { op: 'guest' }),
    b = db.request('', { op: 'guest' })
  const send = (e) => db.request(a.token, e)
  send({ op: 'register', name: 'Тест' })
  const code = send({ op: 'code' }).code
  send(envelope(a.state, 'square', 'open'))
  let s = send({ op: 'get' }).state
  send(envelope(s, 'square', 'attempt', '4'))
  assert.equal(db.request(b.token, { op: 'preview', code }).preview, 'Тест')
  const mobile = db.request(b.token, { op: 'login', code, confirm: 'Тест' })
  assert.throws(() => db.request(b.token, { op: 'get' }))
  db.request(mobile.token, envelope(mobile.state, 'square', 'attempt', '−6'))
  assert.equal(send({ op: 'get' }).widget.goal, '1/3')
  const token = send({ op: 'telegram' }).code,
    call = (t) => chat(db, 123, t)
  await call('/start ' + token)
  await call('link ' + token)
  await assert.rejects(call('link ' + token))
  for (const op of [
    '/today',
    '/errors',
    '/progress',
    '/settings',
    '/plan',
    '/ask',
  ])
    assert((await call(op)).text)
  const quiz = await call('quiz')
  assert(formulaPNG(quiz.tex).length > 300)
  const action = quiz.rows[0][2].callback_data
  await call(action)
  await call(action)
  assert.equal(send({ op: 'get' }).state.attempts.length, 3)
  await call('skip sub')
  assert(send({ op: 'get' }).state.skipped.includes('sub'))
  await call('undo sub')
  const p = new URLSearchParams({ auth_date: '100', user: '{"id":123}' })
  p.set(
    'hash',
    createHmac(
      'sha256',
      createHmac('sha256', 'WebAppData').update('test').digest(),
    )
      .update('auth_date=100\nuser={"id":123}')
      .digest('hex'),
  )
  assert.equal(verifyLaunch(p.toString(), 'test', 101000), '123')
  assert.throws(() => verifyLaunch(p.toString(), 'test', 501000))
  assert.throws(() => verifyLaunch(p.toString(), 'bad', 101000))
  await call('unlink')
  assert(!db.byChat(123))
})
