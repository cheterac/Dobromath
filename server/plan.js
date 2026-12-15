import { assert, addDays, todayOf, recommend } from '../shared/study.js'
import { extraNames } from '../shared/topics.js'
import { names, route, controls, minutes } from '../shared/catalog.js'
export function draft(
  s,
  { target = 'РК-1', deadline, budgets, topic },
  now = Date.now(),
) {
  const start = todayOf(s, now)
  assert(Object.hasOwn(controls, target), 'Для этой цели пока нет тренировок.')
  assert(
    Array.isArray(budgets) &&
      budgets.length > 0 &&
      budgets.length <= 31 &&
      budgets.every((n) => Number.isInteger(n) && n >= 0 && n <= 240) &&
      budgets.some(Boolean),
    'Укажи от 1 до 31 дня и хотя бы одну свободную минуту.',
  )
  assert(
    /^\d{4}-\d\d-\d\d$/.test(deadline) &&
      Number.isFinite(Date.parse(deadline)) &&
      addDays(deadline, 0) === deadline &&
      deadline >= addDays(start, budgets.length),
    'Все занятия должны быть до даты контроля.',
  )
  const recommendation = recommend(s)
  let jobs = [
    ['sub', 3, 'Диагностика подстановки', 'Решить второй пример'],
    ['square', 7, 'Разложение и сокращение', 'Найти предел без помощи'],
    [
      'review',
      5,
      'Повторение · ' + names[recommendation.skill],
      'Исправить ошибку на новом примере',
    ],
    ['root', 10, 'Сопряжённое выражение', 'Упростить числитель'],
    ['root', 5, 'Самостоятельная проверка', 'Решить второй пример'],
    ['exam', 10, 'Мини-РК', 'Сдать две задачи'],
    ['exam', 5, 'Разбор контроля', 'Сверить переходы с решением'],
  ].filter(([id]) => !s.skipped.includes(id) && !s.done[id]?.length)
  if (target === 'РК-2' || target === 'Техника дифференцирования')
    jobs = controls[target].lessons
      .filter((id) => !s.skipped.includes(id))
      .map((id) => [id, minutes[id], names[id], 'Решить пример без подсказок'])
  if (!jobs.length && !s.skipped.includes('review'))
    jobs = [
      [
        'review',
        5,
        'Повторение · ' + names[recommendation.skill],
        'Проверить приём без помощи',
      ],
    ]
  if (topic) {
    assert(Object.hasOwn(extraNames, topic) || route.includes(topic))
    jobs = [
      [topic, 6, names[topic], 'Решить самостоятельный пример'],
      ...jobs.filter(([id]) => id !== topic),
    ]
  }
  const days = budgets.map((limit, i) => {
    const date = addDays(start, i)
    const blocks = (
      s.plan?.days.find((x) => x.date === date)?.blocks || []
    ).filter((b) => s.done[b.id]?.includes(date))
    let left = limit - blocks.reduce((n, b) => n + b.min, 0)
    assert(
      left >= 0,
      'В этот день уже выполнено больше минут. Сохрани их в бюджете.',
    )
    while (jobs.length && left >= jobs[0][1]) {
      const [id, min, title, criterion] = jobs.shift()
      blocks.push({ id, min, title, criterion, date })
      left -= min
    }
    return { date, limit, blocks }
  })
  return {
    topic,
    id: crypto.randomUUID(),
    base: s.plan?.version || 0,
    zone: s.prefs.zone,
    target,
    deadline,
    days,
    why: recommendation.why,
    missing: jobs.map((j) => j[2]),
    budgets,
  }
}
export function accept(s, d, now = Date.now()) {
  assert(
    d &&
      s.draft?.id === d.id &&
      d.base === (s.plan?.version || 0) &&
      d.zone === s.prefs.zone,
    'План изменился. Сравни версии и создай новый черновик.',
    409,
  )
  const check = draft(s, d, now)
  assert(
    JSON.stringify(check.days) === JSON.stringify(d.days),
    'Изменился день или прогресс. Пересобери план.',
    409,
  )
  s.plan = {
    ...d,
    version: d.base + 1,
    days: [
      ...(s.plan?.days || []).filter((r) => r.date < todayOf(s, now)),
      ...d.days,
    ],
  }
  s.draft = null
}
export function parsePlan(s, text, now = Date.now()) {
  const today = todayOf(s, now),
    v = text.toLowerCase().replaceAll('ё', 'е')
  const target = /экзам/.test(v)
    ? 'Экзамен'
    : /дз/.test(v)
      ? 'ДЗ'
      : /рк.?2/.test(v)
        ? 'РК-2'
        : /дифференц/.test(v)
          ? 'Техника дифференцирования'
          : /рк.?1/.test(v)
            ? 'РК-1'
            : s.plan?.target || s.intent?.target
  const date = v.match(/\d{4}-\d\d-\d\d/)?.[0]
  const count = v.match(/(один|два|три|четыре|пять|\d+) (?:дн|ден)/)?.[1]
  const n =
    { один: 1, два: 2, три: 3, четыре: 4, пять: 5 }[count] || Number(count)
  let deadline =
    date ||
    (n > 0 && n <= 365
      ? addDays(today, n)
      : s.plan?.deadline || s.intent?.deadline)
  let budgets = (
    v.replace(/\d{4}-\d\d-\d\d|рк.?[12]|\d+ (?:дн|ден)/g, '').match(/\d+/g) ||
    []
  ).map(Number)
  if (s.plan && budgets.length === 1 && /(завтра|сегодня)/.test(v)) {
    const remaining = s.plan.days
      .filter((d) => d.date >= today)
      .map((d) => d.limit)
    const ix = v.includes('завтра') ? 1 : 0
    if (remaining.length > ix) {
      remaining[ix] = budgets[0]
      budgets = remaining
    }
  }
  if (!budgets.length) budgets = s.intent?.budgets || []
  if (!deadline || !target || !budgets.length) {
    s.intent = { target, deadline, budgets }
    return {
      question: !target
        ? 'К чему готовишься — РК-1, РК-2, ДЗ или экзамен?'
        : !deadline
          ? 'Когда контроль? Укажи дату ГГГГ-ММ-ДД.'
          : 'Сколько минут есть по дням, начиная с сегодняшнего? В выходной укажи 0.',
    }
  }
  s.intent = null
  s.draft = draft(s, { target, deadline, budgets }, now)
  return { draft: s.draft }
}
export function diff(s, d) {
  return d.days
    .map((row) => {
      const old = s.plan?.days.find((x) => x.date === row.date)
      const change = old && old.limit !== row.limit ? old.limit + ' → ' : ''
      return (
        row.date +
        ' · ' +
        change +
        row.limit +
        ' мин\n' +
        (row.blocks.map((b) => b.min + ' мин · ' + b.title).join('\n') ||
          'Без занятий')
      )
    })
    .join('\n\n')
}
export function reminder(s, now = Date.now()) {
  const { zone, time, quietFrom, quietTo, channel } = s.prefs
  if (channel === 'off') return
  const cur = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now)
  const quiet =
    quietFrom < quietTo
      ? time >= quietFrom && time < quietTo
      : quietFrom !== quietTo && (time >= quietFrom || time < quietTo)
  if (!quiet && cur === time) return channel
}
