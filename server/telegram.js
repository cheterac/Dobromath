import { botResponse } from './account.js'
import { names, route, square, signed } from '../shared/catalog.js'
import {
  summary,
  daysText,
  assert,
  errors,
  envelope,
  apply,
  recommend,
  tutor,
} from '../shared/study.js'
import { diff, reminder } from './plan.js'
import { explain } from './ai.js'
import { mathjax } from 'mathjax-full/js/mathjax.js'
import { TeX } from 'mathjax-full/js/input/tex.js'
import { SVG } from 'mathjax-full/js/output/svg.js'
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js'
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js'
import { Resvg } from '@resvg/resvg-js'
const adaptor = liteAdaptor()
RegisterHTMLHandler(adaptor)
const math = mathjax.document('', {
  InputJax: new TeX(),
  OutputJax: new SVG({ fontCache: 'none' }),
})
export function formulaPNG(tex) {
  const svg = adaptor
    .outerHTML(adaptor.firstChild(math.convert(tex)))
    .replace(/currentColor/g, '#191911')
    .replace(/width="[\d.]+ex" height="[\d.]+ex"/, '')
  return new Resvg(svg, {
    background: 'white',
    fitTo: { mode: 'width', value: 720 },
  })
    .render()
    .asPng()
}
const btn = (text, callback_data) => ({ text, callback_data })
const link = (text, path) => ({
  text,
  url: (process.env.PUBLIC_URL || 'http://127.0.0.1:3170') + path,
})
const msg = (text, ...rows) => ({ text, rows: rows.filter((r) => r.length) })
const menu = [
  [btn('Сегодня', '/today'), btn('План', '/plan')],
  [btn('Тетрадь', '/errors'), btn('Прогресс', '/progress')],
  [btn('Спросить', '/ask'), btn('Настройки', '/settings')],
]
const plain = (t) =>
  String(t)
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\^2/g, '²')
    .replace(/-/g, '−')
function today(s, undo) {
  const t = summary(s),
    id = t.next
  return msg(
    (undo ? 'Урок пропущен · Отменить\n' : '') +
      (t.all ? 'На сегодня всё. ' : '') +
      'Цель ' +
      t.n +
      '/' +
      t.total +
      ' · ' +
      daysText(t.count) +
      '\n' +
      (names[id] || 'Маршрут завершён'),
    [
      link('Продолжить', id ? '/lesson/' + id : '/today'),
      ...(!['exam', undefined].includes(id)
        ? [btn('Я знаю!', 'skip ' + id)]
        : []),
    ],
    undo ? [btn('Отменить', 'undo ' + undo)] : [],
    [btn('Короткая задача', 'quiz'), link('Повторить', '/lesson/review')],
  )
}
export async function chat(db, chatId, text) {
  const [op, v, k] = text.trim().split(/\s+/)
  const uid = db.byChat(chatId)
  if ((op === '/start' && v) || op === 'link') {
    const name = db.link(v, chatId, op === 'link')
    return op === 'link'
      ? msg('Профиль ' + name + ' подключён.', ...menu)
      : msg('Связать Telegram с профилем «' + name + '»?', [
          btn('Подтвердить', 'link ' + v),
          btn('Отмена', '/start'),
        ])
  }
  if (!uid)
    return msg(
      'Сохрани профиль в Dobromath и открой одноразовую ссылку из раздела «Профиль».',
      [link('Открыть профиль', '/profile')],
    )
  const s = db.load(uid),
    t = summary(s),
    call = (e) => db.request('', e, uid)
  if (op === '/start')
    return msg('Привет, ' + s.name + '! Чем займёмся?', ...menu)
  if (op === '/today') return today(s)
  if (op === 'skip' || op === 'undo') {
    assert(
      op !== 'skip' || v === t.next,
      'Рекомендация уже изменилась. Открой /today.',
    )
    return today(call(envelope(s, v, op)).state, op === 'skip' ? v : null)
  }
  if (op === 'loginCode')
    return msg(
      'Код для входа в профиль «' +
        s.name +
        '» на пять минут — ' +
        call({ op: 'code' }).code +
        '. Никому его не сообщай.',
    )
  if (op === '/settings')
    return msg(
      'Напоминания · ' +
        { off: 'выключены', app: 'приложение', telegram: 'Telegram' }[
          s.prefs.channel
        ] +
        ' · ' +
        s.prefs.zone +
        ' · ' +
        s.prefs.time +
        '\nТихие часы ' +
        s.prefs.quietFrom +
        '–' +
        s.prefs.quietTo,
      [link('Настроить время и канал', '/profile')],
      s.telegramAccount ? [] : [btn('Код входа', 'loginCode')],
      s.telegramAccount
        ? [btn('Выключить напоминания', 'off')]
        : [btn('Выключить', 'off'), btn('Отвязать Telegram', 'unlink')],
    )
  if (op === 'off' || op === 'unlink') {
    call(op === 'off' ? { op: 'settings', prefs: { channel: 'off' } } : { op })
    return msg(op === 'off' ? 'Напоминания выключены.' : 'Telegram отвязан.')
  }
  if (op === '/progress')
    return msg(
      'Серия · ' +
        daysText(t.count) +
        '\nРекорд · ' +
        daysText(t.best) +
        '\n' +
        route
          .map(
            (id) =>
              names[id] +
              ' · ' +
              (t.passed(id)
                ? 'пройдено'
                : s.skipped.includes(id)
                  ? 'пропущено'
                  : 'доступно'),
          )
          .join('\n'),
      [link('К маршруту', '/')],
    )
  if (op === '/errors')
    return msg(
      errors(s)
        .slice(0, 5)
        .map(
          (a) =>
            names[a.skill] +
            ' · ' +
            plain(a.answer) +
            ' · ' +
            a.status +
            '\n' +
            a.note,
        )
        .join('\n') || 'Пока ошибок нет.',
      [link('Повторение', '/lesson/review')],
    )
  if (op === 'quiz') {
    assert(
      !Object.values(s.tests || {}).some((x) => !x.report),
      'Сначала сдай билет.',
    )
    const q = square(2),
      id = crypto.randomUUID().slice(0, 8)
    s.botQuiz = { id }
    db.save(uid, s)
    return {
      ...msg(
        'При x → 2 дана дробь (x² − 4)/(x − 2). Какой множитель останется после сокращения?',
        [
          ...q.steps[2].options.map((x, i) =>
            btn(plain(x), 'choice ' + id + ' ' + i),
          ),
        ],
      ),
      tex: q.tex,
    }
  }
  if (op === 'choice') {
    if (!s.botQuiz || s.botQuiz.id !== v || s.botQuiz.sent)
      return msg('Ответ уже учтён. Новая задача — /today.')
    const q = square(2),
      answer = q.steps[2].options[k]
    assert(answer && ['0', '1', '2'].includes(k))
    const note = [
      'Сокращается как раз x−2. Какой множитель остаётся?',
      'Единица получилась бы при одинаковых числителе и знаменателе. Проверь вторую скобку.',
      'Верно! При x ≠ 2 сокращаем x−2 и получаем x+2.',
    ][k]
    s.botQuiz.sent = true
    s.attempts.push({
      id: v,
      version: 1,
      task: 'bot.' + v,
      time: Date.now(),
      day: t.day,
      zone: s.prefs.zone,
      lesson: 'square',
      skill: 'square',
      step: 'reduce',
      answer,
      tex: q.tex,
      source: q.source,
      help: false,
      note,
      rule: q.tip,
      solution: q.solution,
      ok: k === '2',
    })
    db.save(uid, s)
    return msg(note, [link('Полный урок', '/lesson/square')])
  }
  if (op === 'accept' || op === 'reject') {
    call({ op, draft: v, base: Number(k) })
    return msg(
      op === 'accept'
        ? 'План сохранён.'
        : 'Черновик отменён. План не изменился.',
      ...menu,
    )
  }
  if (op === 'edit')
    return msg(
      'Напиши, например, «Завтра смогу только 5 минут» или задай новый бюджет по дням.',
    )
  if (op === '/plan' && !v && !s.draft)
    return msg(
      (s.plan ? diff({}, s.plan) + '\n\n' : '') +
        'Укажи цель, дату и минуты. Например, «До РК-1 три дня. Сегодня есть 10 минут, завтра 20, потом 15».',
      [link('Составить вручную', '/plan')],
    )
  if (
    op !== '/ask' &&
    (op === '/plan' || s.intent || /завтра|минут|до рк|план/i.test(text))
  ) {
    const result =
      op === '/plan' && !v ? { draft: s.draft } : call({ op: 'parse', text })
    if (result.question) return msg(result.question)
    const d = result.draft
    return msg(
      'Черновик · ' +
        d.target +
        ' · ' +
        d.deadline +
        ' · ' +
        d.zone +
        '\n' +
        diff(s, d) +
        '\n' +
        d.why +
        (d.missing.length ? '\nНе помещается — ' + d.missing.join(', ') : ''),
      [
        btn('Принять', 'accept ' + d.id + ' ' + d.base),
        btn('Изменить', 'edit'),
        btn('Отмена', 'reject ' + d.id),
      ],
    )
  }
  if (op === '/ask' && !v) return msg('Напиши вопрос о текущем шаге.')
  if (op === '/ask') text = text.trim().slice(4).trim()
  if (text.length > 1500) return msg('Сократи вопрос до 1500 символов.')
  const id = s.selected
  if (Object.values(s.tests || {}).some((x) => !x.report))
    return msg('Разбор доступен после сдачи билета.')
  if (id === 'exam' && !s.exam?.report)
    return msg('Разбор будет доступен после сдачи мини-РК.')
  if (!s.runs[id] || s.runs[id].finished) {
    const reply = await explain(
      {
        text: recommend(s).why,
        context: {
          topic: names[id],
          goal: s.plan?.target || 'РК-1',
        },
        source: 'Курс Dobromath',
      },
      text,
    )
    return msg(reply.mode + '\n' + reply.text, [
      link('Открыть упражнение', '/today'),
    ])
  }
  const answer = call({ ...envelope(s, id, 'ask'), text }).reply
  const reply = await explain(answer, text)
  return {
    ...msg(
      reply.mode +
        '\n' +
        reply.text +
        (reply.lines.length ? '\n' + reply.lines.map(plain).join('\n') : '') +
        '\n' +
        reply.source,
      [link('К задаче', '/lesson/' + id)],
    ),
    tex: answer.context.formula,
  }
}
export async function poll(db) {
  const base = 'https://api.telegram.org/bot' + process.env.TELEGRAM_TOKEN + '/'
  async function api(method, body) {
    const json = !(body instanceof FormData)
    const r = await fetch(base + method, {
      method: 'POST',
      headers: json ? { 'Content-Type': 'application/json' } : {},
      body: json ? JSON.stringify(body) : body,
      signal: AbortSignal.timeout(40000),
    })
    const result = await r.json()
    if (!result.ok) throw Error('Telegram ' + method)
    return result.result
  }
  async function send(chat_id, m) {
    const dest = m.rows.flat().find((b) => b.url)?.url || process.env.PUBLIC_URL
    m.rows.push([{ text: 'Открыть в Telegram', web_app: { url: dest } }])
    if (m.tex)
      try {
        const form = new FormData()
        form.append('chat_id', String(chat_id))
        form.append(
          'photo',
          new Blob([formulaPNG(m.tex)], { type: 'image/png' }),
          'formula.png',
        )
        await api('sendPhoto', form)
      } catch {}
    await api('sendMessage', {
      chat_id,
      text: m.text.slice(0, 4096),
      reply_markup: { inline_keyboard: m.rows },
    })
  }
  setInterval(async () => {
    for (const { id, chat: cid } of db.db
      .prepare('SELECT id,chat FROM profiles WHERE chat IS NOT NULL')
      .all()) {
      const s = db.load(id),
        t = summary(s)
      if (
        t.ids.length &&
        !t.all &&
        reminder(s) === 'telegram' &&
        db.claim(id, t.day)
      )
        await send(cid, today(s)).catch(() =>
          console.warn('Напоминание не доставлено'),
        )
    }
  }, 30000).unref()
  await api('setChatMenuButton', {
    menu_button: {
      type: 'web_app',
      text: 'Аккаунт',
      web_app: { url: process.env.PUBLIC_URL + '/telegram' },
    },
  }).catch(() => console.warn('Меню не установлено'))
  let offset = 0,
    connected = false
  for (;;)
    try {
      const updates = await api('getUpdates', {
        offset,
        timeout: connected ? 25 : 0,
        allowed_updates: ['message', 'callback_query'],
      })
      if (!connected) console.log('Telegram · получение обновлений работает')
      connected = true
      for (const u of updates) {
        offset = u.update_id + 1
        const cb = u.callback_query,
          m = cb?.message || u.message
        if (m?.chat?.type !== 'private' || !(cb?.data || m.text)) continue
        const replyAuth =
          !cb &&
          !(m.text.trim() === '/start' && db.byChat(String(m.chat.id))) &&
          botResponse(m, process.env.PUBLIC_URL)
        if (replyAuth && !/^\/start [a-f0-9]{32}$/.test(m.text)) {
          const { method, ...body } = replyAuth
          await api(method, body)
          continue
        }
        if (cb)
          await api('answerCallbackQuery', { callback_query_id: cb.id }).catch(
            () => {},
          )
        const reply = await chat(
          db,
          String(m.chat.id),
          cb?.data || m.text,
        ).catch((e) => msg(e.status ? e.message : 'Попробуй ещё раз.'))
        await send(m.chat.id, reply)
      }
    } catch {
      connected = false
      console.warn('Telegram временно недоступен')
      await new Promise((r) => setTimeout(r, 5000))
    }
}
