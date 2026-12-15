import { topics, extraNames } from './topics.js'
import { ranges, initial, model } from './models.js'
import {
  route,
  names,
  minutes,
  practice,
  exercises,
  variants,
  baseCount,
  readNumber,
  signed,
} from './catalog.js'
export function assert(ok, message = 'Некорректный запрос', status = 400) {
  if (!ok) throw Object.assign(Error(message), { status })
}
export function localDay(time, zone) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date(time))
      .map((v) => [v.type, v.value]),
  )
  return p.year + '-' + p.month + '-' + p.day
}
export const addDays = (d, n) =>
  new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10)
export const daysText = (n) =>
  n +
  ' ' +
  (n % 10 === 1 && n % 100 !== 11
    ? 'день'
    : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)
      ? 'дня'
      : 'дней')
export function streak(days, today) {
  let best = 0,
    count = 0,
    prev
  for (const d of [...new Set(days)].sort()) {
    count = prev && addDays(prev, 1) === d ? count + 1 : 1
    best = Math.max(best, count)
    prev = d
  }
  return { count: prev && prev >= addDays(today, -1) ? count : 0, best }
}
export const freshState = () => ({
  name: '',
  demo: true,
  selected: 'sub',
  rev: 0,
  attempts: [],
  runs: {},
  done: {},
  skipped: [],
  dates: [],
  mastered: {},
  prefs: {
    zone: 'Europe/Moscow',
    channel: 'off',
    device: '',
    time: '18:00',
    quietFrom: '22:00',
    quietTo: '08:00',
    reduce: false,
    sound: false,
  },
  plan: null,
  draft: null,
  exam: null,
  linked: false,
})
// Restrict older device snapshots and plans to lessons offered by this course.
export function mathState(s) {
  const valid = (id) => Object.hasOwn(names, id)
  const supported = (a) =>
    /^rk[12][ab]$/.test(a.lesson) ||
    (valid(a.lesson) && (a.lesson !== 'review' || valid(a.skill)))
  const stale =
    Object.keys(s.runs).some((id) => !valid(id)) ||
    s.attempts.some((a) => !supported(a))
  if (stale) {
    s.attempts = s.attempts.filter(supported)
    s.dates = s.dates.filter((day) => s.attempts.some((a) => a.day === day))
  }
  for (const key of ['runs', 'mastered', 'cases', 'done']) {
    for (const id of Object.keys(s[key] || {}))
      if (!valid(id)) delete s[key][id]
  }
  if (s.runs.review && !valid(s.runs.review.skill)) delete s.runs.review
  if (!valid(s.selected)) s.selected = 'sub'
  s.skipped = s.skipped.filter(valid)
  if (s.race && !/^math[12]$/.test(s.race.key)) s.race = null
  for (const k of Object.keys(s.records || {}))
    if (!/^math[12]$/.test(k)) delete s.records[k]
  for (const plan of [s.draft, s.plan]) {
    if (!plan) continue
    for (const d of plan.days) d.blocks = d.blocks.filter((b) => valid(b.id))
    if (plan.topic && !valid(plan.topic)) {
      plan.topic = ''
      plan.missing = plan.missing.filter((label) =>
        Object.values(names).includes(label),
      )
      plan.why = 'План по математическому анализу'
    }
    if (stale) {
      plan.why = recommend(s).why
      for (const d of plan.days)
        for (const b of d.blocks) if (b.id === 'review') b.title = names.review
      plan.missing = plan.missing.filter(
        (label) => !label.startsWith('Повторение ·'),
      )
    }
  }
  return s
}
export const todayOf = (s, now = Date.now()) => localDay(now, s.prefs.zone)
export function summary(s, now = Date.now()) {
  const day = todayOf(s, now),
    row = s.plan?.days.find((x) => x.date === day)
  const blocks = s.plan
    ? row?.blocks || []
    : route
        .slice(0, 3)
        .map((id, i) => ({ id, min: [2, 4, 4][i], title: names[id] }))
  const ids = [...new Set(blocks.map((x) => x.id))]
  const core = ids.filter((id) => !['review', 'exam'].includes(id))
  const targets = core.length ? core : ids
  const passed = (id) => !!s.done[id]?.includes(day)
  const n = targets.filter(passed).length
  const left = (id) => !passed(id) && !s.skipped.includes(id)
  const next = [...ids, ...route].find(left)
  const all =
    n === targets.length && (n > 0 || (ids.length > 0 && ids.every(passed)))
  return {
    day,
    ids,
    targets,
    blocks,
    n,
    total: targets.length,
    all,
    passed,
    next,
    minutes: blocks.reduce((a, b) => a + b.min, 0),
    skips: targets.filter((id) => s.skipped.includes(id)).length,
    ...streak(s.dates, day),
  }
}
export function widget(s, now = Date.now()) {
  const t = summary(s, now)
  return {
    updated: now,
    days: daysText(t.count),
    lit: !!t.passed(s.selected),
    selected: names[s.selected],
    goal: t.n + '/' + t.total,
    finished: t.all,
    title: t.all ? 'На сегодня всё' : names[t.next] || 'К маршруту',
    detail: t.all
      ? (s.plan?.days.find(
          (d) => d.date > t.day && d.blocks.some((b) => b.id === 'review'),
        )?.date || 'Завтра') + ' · повторение'
      : t.next
        ? (t.blocks.find((b) => b.id === t.next)?.min || minutes[t.next]) +
          ' мин'
        : 'Открой карту',
  }
}
// Derive the history from final answers, including runs saved before the
// progress markers were added. Opening a new run does not erase the old one.
export function solvedVariants(s) {
  const solved = Object.fromEntries(exercises.map((k) => [k, new Set()]))
  for (const a of s.attempts) {
    if (
      !a.ok ||
      a.help ||
      a.stage !== 1 ||
      a.step !== 'answer' ||
      typeof a.task !== 'string'
    )
      continue
    const [id, index, stage, , skill, bank] = a.task.split('.')
    if (
      id === a.lesson &&
      stage === '1' &&
      id === skill &&
      exercises.includes(id) &&
      /^\d+$/.test(index) &&
      Number(index) < variants &&
      (Number(index) < baseCount || bank === 'v2')
    )
      solved[id].add(Number(index))
  }
  return solved
}
export function errors(s) {
  return s.attempts
    .filter((a) => !a.ok && !a.pending)
    .map((a) => {
      const fixed = s.attempts.find(
        (b) =>
          b.time >= a.time &&
          b.ok &&
          b.skill === a.skill &&
          (b.step === a.step || b.step === 'answer') &&
          b.id !== a.id,
      )
      const mastered = s.mastered[a.skill]
      const independent =
        mastered && mastered.time >= a.time && mastered.tex !== a.tex
      return {
        ...a,
        status: independent
          ? 'Получилось самостоятельно'
          : fixed
            ? 'Исправлено с помощью'
            : 'Нужно повторить',
        correction: independent ? mastered : fixed,
      }
    })
    .reverse()
}
export function recommend(s) {
  const weak = errors(s).filter(
    (a) =>
      !s.skipped.includes(a.skill) &&
      Object.hasOwn(names, a.skill) &&
      a.status !== 'Получилось самостоятельно',
  )
  const count = (k) => weak.filter((a) => a.skill === k).length
  const worst = weak.sort((a, b) => count(b.skill) - count(a.skill))[0]
  const due = Object.entries(s.mastered)
    .filter(([id]) => !s.skipped.includes(id))
    .sort((a, b) => a[1].time - b[1].time)[0]?.[0]
  const skill =
    worst?.skill ||
    due ||
    ['square', 'sub', 'root', 'cancel'].find((id) => !s.skipped.includes(id)) ||
    'square'
  return {
    skill,
    why: worst
      ? 'Повторим «' +
        names[skill] +
        '», чтобы проверить шаг, где возникла ошибка.'
      : due
        ? 'Дольше всего не повторяли тему «' + names[skill] + '».'
        : 'Потренируй сокращение с разными знаками.',
  }
}
export function current(run, id) {
  let q = practice(id, run)
  return { q, step: run.guided ? q.steps[run.index] : undefined }
}
export function envelope(s, id, op, value, now = Date.now()) {
  const r = s.runs[id]
  let q, step
  if (r && !r.finished) ({ q, step } = current(r, id))
  return {
    op,
    lesson: id,
    id: crypto.randomUUID(),
    time: now,
    zone: s.prefs.zone,
    task: q?.id,
    version: 1,
    step: step?.id || 'answer',
    value,
  }
}
const message = (q, step, v) => {
  if (step) {
    if (step.id === 'factor' && v === 2)
      return 'Раскрой скобки. Получился ли тот же свободный член?'
    return step.error
  }
  if (q.family) return 'Проверь вычисления. ' + q.tip
  if (q.skill === 'sub' && q.num === '3x+1')
    return 'Сначала вычисли 3 · (' + signed(q.a) + '). Затем прибавь единицу.'
  if (q.skill === 'root' && Number(v) === -q.answer)
    return 'Покажи предыдущую строку. Что получилось в числителе после умножения?'
  return 'Проверь вычисления. Покажи предыдущую строку, чтобы проверить переход.'
}
export function apply(s, e) {
  const { lesson: id, time, op, value } = e
  assert(Object.hasOwn(names, id) && id !== 'exam')
  const day = localDay(time, e.zone || s.prefs.zone)
  let r = s.runs[id]
  if (op === 'case') {
    const c = topics[id]
    assert(c)
    s.cases ??= {}
    let state = (s.cases[id] ??= { phase: 0, help: false })
    if (e.step === 'reset') {
      delete s.cases[id]
      return {}
    }
    if (e.step === 'reveal') {
      state.help = true
      return {}
    }
    assert(
      state.phase === e.step && Number.isInteger(value),
      'Шаг уже изменился.',
      409,
    )
    if (state.phase === 0) {
      assert(c.rows[value])
      if (value !== c.bad) return { wrong: c.rows[value][1] }
      const a = {
        ...e,
        zone: s.prefs.zone,
        day,
        skill: id,
        tex: practice(id, { stage: 0, extra: 0, round: 0 }).tex,
        source: c.source,
        answer: c.rows[value][0],
        note: 'В учебном примере предложена неверная строка. ' + c.reason,
        rule: c.intro,
        solution: [c.correct],
        ok: false,
        params: initial(id),
        sample: true,
      }
      s.attempts.push(a)
      state.error = a.id
    } else if (state.phase === 1) {
      if (value !== c.bad % 2)
        return {
          wrong:
            'Сравни изменение знаков и множителей. Какое правило нарушено?',
        }
    } else {
      assert(state.phase === 2)
      const good = value === (c.bad + 1) % 2
      if (!good) {
        state.help = true
        return { wrong: c.reason }
      }
      const run = s.runs[id]
      s.runs[id] = {
        round: run ? run.round + 1 : 0,
        stage: 1,
        extra: 0,
        index: 0,
        skill: id,
        help: false,
        guided: false,
      }
      s.attempts.push({
        ...e,
        zone: s.prefs.zone,
        day,
        skill: id,
        tex: s.attempts.find((a) => a.id === state.error)?.tex,
        source: c.source,
        answer: c.correct,
        solution: [c.correct],
        ok: true,
        help: state.help,
      })
      pick()
    }
    state.phase++
    return {}
  }
  if (op === 'graph') {
    const a = s.attempts.find((a) => a.id === e.task && !a.ok)
    assert(a && ranges[a.skill] && value)
    model(a.skill, value)
    a.params = value
    return {}
  }
  function pick() {
    s.selected = id
    s.skipped = s.skipped.filter((x) => x !== id)
  }
  if (op === 'skip' || op === 'undo') {
    assert(id !== 'cancel')
    if (op === 'skip') {
      assert(!s.done[id]?.includes(day), 'Урок уже пройден')
      if (!s.skipped.includes(id)) s.skipped.push(id)
      s.selected = summary(s, time).next || id
    } else pick()
    return {}
  }
  if (op === 'variant') {
    assert(
      exercises.includes(id) &&
        Number.isInteger(value) &&
        value >= 0 &&
        value < variants,
    )
    pick()
    s.runs[id] = {
      skill: id,
      round: value,
      variantId: e.id,
      stage: 0,
      index: 0,
      extra: 0,
      guided: id === 'cancel',
      help: false,
    }
    return {}
  }
  if (op === 'open' || op === 'again') {
    pick()
    if (!r || op === 'again' || (r.finished && r.day < day)) {
      const reference =
        s.demo &&
        !s.skipped.includes('square') &&
        !s.attempts.some((a) => !a.ok)
      const skill =
        id === 'review' ? (reference ? 'square' : recommend(s).skill) : id
      r = s.runs[id] = {
        round: r ? r.round + 1 : 0,
        bank: 2,
        stage: 0,
        index: 0,
        extra: 0,
        guided: id === 'cancel' || skill === 'cancel',
        help: false,
        skill,
      }
      if (id === 'review')
        while (s.attempts.slice(-6).some((a) => a.tex === practice(id, r).tex))
          r.round++
    }
    return {}
  }
  assert(r && !r.finished, 'Занятие уже изменилось. Обнови урок.', 409)
  const { q, step } = current(r, id)
  assert(
    e.task === q.id &&
      e.step === (step?.id || 'answer') &&
      e.version === q.version,
    'На другом устройстве уже другой шаг.',
    409,
  )
  pick()
  if (op === 'direct') {
    assert(q.skill !== 'cancel' || r.index > 0, 'Сначала проверь сокращение.')
    r.guided = false
    return {}
  }
  if (op === 'ask' || op === 'hint' || op === 'support') {
    r.help = true
    if (op === 'hint' && q.steps.length && r.index < q.steps.length)
      r.guided = true
    return {}
  }
  assert(op === 'attempt')
  if (step)
    assert(Number.isInteger(value) && typeof step.options[value] === 'string')
  else assert(typeof value === 'string')
  const outcome = !step && q.outcomes?.find((option) => option.label === value)
  if (!step && q.outcomes) assert(outcome, 'Выбери поведение функции.')
  const evaluated = step || outcome ? null : readNumber(value)
  if (evaluated?.error) return { format: evaluated.error }
  const ok = step
    ? value === step.correct
    : outcome
      ? value === q.answer
      : evaluated.matches(q.answer)
  let note = ok ? step?.rule || 'Верно' : message(q, step, value)
  if (!ok && !step && !q.family && q.skill === 'square' && r.index === 3)
    note = 'Пересчитай сумму ' + signed(q.a) + ' + (' + signed(q.a) + ').'
  const a = {
    ...e,
    zone: e.zone || s.prefs.zone,
    day,
    skill: q.skill,
    tex: q.tex,
    prompt: q.prompt,
    source: q.source,
    answer: step ? step.options[value] : (outcome?.tex ?? value),
    rule: step?.rule || q.tip,
    help: r.help,
    note,
    ok,
    stage: r.stage,
    solution: q.solution,
  }
  if (!ok && step && !q.family && ranges[q.skill])
    a.params =
      q.skill === 'square' ? { a: q.a, u: q.a - 0.1 } : initial(q.skill)
  s.attempts.push(a)
  if (r.stage === 1 && !r.help && !s.dates.includes(day)) s.dates.push(day)
  if (!ok) return { wrong: note }
  if (step) {
    r.index++
    return { correct: note }
  }
  if (r.stage === 1 && !r.help) {
    r.finished = true
    r.day = day
    r.result = q.answer
    s.done[id] ??= []
    if (!s.done[id].includes(day)) s.done[id].push(day)
    s.mastered[q.skill] = { time, tex: q.tex, day, solution: q.solution }
    return { finished: true }
  }
  const assisted = r.stage === 1
  if (assisted) r.extra++
  Object.assign(r, {
    stage: 1,
    help: false,
    index: 0,
    guided: q.skill === 'cancel',
  })
  return {
    correct: assisted
      ? 'Верно с помощью. Проверь себя на новом примере.'
      : 'Верно! Реши новый пример без подсказки.',
  }
}
export function tutor(s, id, question, input) {
  const r = s.runs[id]
  assert(r && !r.finished, 'Открой задачу')
  const { q, step } = current(r, id)
  const prior = s.attempts.filter((a) => a.task === q.id),
    last = prior.at(-1)
  let text = step?.tip || q.tip
  if (last && !last.ok) text = last.note
  if (
    !q.family &&
    /минус|знак|почему|проще/i.test(question) &&
    q.skill === 'root' &&
    (!last || last.step !== 'answer' || last.ok || /минус|знак/i.test(question))
  ) {
    text =
      'Вычитаем весь второй квадрат. Минус перед скобкой меняет оба знака. Что получится, если раскрыть вторую скобку в ' +
      q.solution[1].split('=').slice(0, 1).join('').replaceAll('-', '−') +
      '?'
  }
  if (
    !q.family &&
    /формул|проще|минус/.test(question.toLowerCase()) &&
    q.skill === 'square'
  )
    text = 'a² − b² = (a − b)(a + b). Какой член исчезает при раскрытии скобок?'
  if (!q.family && /похож/i.test(question) && !extraNames[q.skill])
    text = {
      sub: 'При x → 1 найди предел x² + 3. Что подставишь вместо x?',
      root: 'Для √(1+8x) − √(1−8x) какая сумма будет сопряжённой?',
      square: 'Разложи x² − 100. Какие множители получатся?',
      cancel: 'В дроби (x−7)²/(x−7) сколько пар можно сократить?',
    }[q.skill]
  const similar =
    q.family && /похож/i.test(question)
      ? practice(id, { ...r, extra: r.extra + 2 })
      : null
  const full =
    /^(?:разбор|решение)[.!?\s]*$|(?:покажи|показать|дай|напиши|приведи|хочу|нужен|нужно|можно)\s+(?:(?:подробн|полн|пошагов)\p{L}*\s+)?(?:разбор|решение)|разбери\s+(?:задачу|пример|по шагам)|реши\s+(?:подробно|по шагам|задачу|пример)/iu.test(
      question.trim(),
    ) &&
    !/(?:не\s+(?:давай|показ|решай|выдавай)|без\s+(?:(?:полн|готов)\p{L}*\s+)?(?:решения|ответа|разбора))/iu.test(
      question,
    )
  return {
    text: similar
      ? 'Похожий пример. ' + similar.prompt
      : full
        ? 'Разберём переходы. ' + (step?.rule || q.tip)
        : text,
    lines: similar
      ? [similar.tex, ...similar.solution]
      : full
        ? q.solution
        : [],
    source: q.source,
    context: {
      goal: s.plan?.target || 'РК-1',
      formula: q.tex,
      prompt: q.prompt,
      step: step?.label || 'Итог',
      input,
      prior: prior.slice(-8).map((a) => [a.answer, a.ok]),
      rule: q.tip,
      source: q.source,
      solution: full ? q.solution : undefined,
    },
  }
}
