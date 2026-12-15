import { tickets } from '../shared/tickets.js'
import { assert, todayOf } from '../shared/study.js'
import { readNumber } from '../shared/catalog.js'
const bank = {
  rk1a: [
    [
      'sub',
      'Вычисли предел',
      '\\lim_{x\\to-1}(3x^2-2x)',
      5,
      '3(-1)^2-2(-1)=3+2=5',
    ],
    [
      'square',
      'Вычисли предел',
      '\\lim_{x\\to7}\\frac{x^2-49}{x-7}',
      14,
      '\\frac{(x-7)(x+7)}{x-7}=x+7\\to14',
    ],
    [
      'limits',
      'Вычисли предел в радианах',
      '\\lim_{x\\to0}\\frac{\\sin(4x)}{x}',
      4,
      '4\\cdot\\frac{\\sin(4x)}{4x}\\to4\\cdot1=4',
    ],
    [
      'order',
      'Найди порядок малости при x → 0',
      'x\\tan x',
      2,
      '\\tan x\\sim x\\Rightarrow x\\tan x\\sim x^2',
    ],
    [
      'continuity',
      'Каким значением доопределить в нуле по непрерывности?',
      'f(x)=\\frac{1-\\cos x}{x^2}',
      0.5,
      '1-\\cos x=2\\sin^2(x/2)\\sim x^2/2',
    ],
  ],
  rk1b: [
    [
      'root',
      'Вычисли предел',
      '\\lim_{x\\to0}\\frac{\\sqrt{1+8x}-1}x',
      4,
      '\\frac{8x}{x(\\sqrt{1+8x}+1)}\\to8/2=4',
    ],
    [
      'cancel',
      'Вычисли предел',
      '\\lim_{x\\to3}\\frac{x^2-6x+9}{x^2-9}',
      0,
      '\\frac{(x-3)^2}{(x-3)(x+3)}=\\frac{x-3}{x+3}\\to0',
    ],
    [
      'limits',
      'Вычисли предел',
      '\\lim_{x\\to+\\infty}\\frac{6x^2+2}{2x^2+1}',
      3,
      '\\frac{6+2/x^2}{2+1/x^2}\\to6/2=3',
    ],
    [
      'order',
      'Найди коэффициент C при x → 0',
      'x\\ln(1+5x)\\sim Cx^2',
      5,
      '\\ln(1+5x)\\sim5x\\Rightarrow x\\ln(1+5x)\\sim5x^2',
    ],
    [
      'continuity',
      'Найди скачок в нуле (правый предел минус левый)',
      'f(x)=\\begin{cases}x-2&x<0\\\\x+1&x\\ge0\\end{cases}',
      3,
      'f(0+)-f(0-)=1-(-2)=3',
    ],
  ],
  rk2a: [
    [
      'chain',
      'Найди абсциссу минимума',
      'y=x^2-6x+8',
      3,
      "y'=2x-6=0\\Rightarrow x=3,\\quad y''=2>0",
    ],
    [
      'series',
      'Найди коэффициент при x³ в разложении Маклорена',
      'f(x)=\\frac{x^2}{1+2x}',
      -2,
      'x^2(1-2x+O(x^2))=x^2-2x^3+O(x^4)',
    ],
    [
      'hospital',
      'Вычисли предел',
      '\\lim_{x\\to0}\\frac{\\sin 5x}{\\sin 2x}',
      2.5,
      '\\lim_{x\\to0}\\frac{5\\cos5x}{2\\cos2x}=5/2',
    ],
  ],
  rk2b: [
    [
      'asymptote',
      'Найди угловой коэффициент асимптоты при x → +∞',
      'y=\\frac{3x^2-2}{x+1}',
      3,
      'y=3x-3+1/(x+1)\\Rightarrow k=3',
    ],
    [
      'series',
      'Найди коэффициент при x² в разложении Маклорена',
      'f(x)=\\cos(4x)',
      -8,
      '\\cos(4x)=1-(4x)^2/2+O(x^4)=1-8x^2+O(x^4)',
    ],
    [
      'hospital',
      'Вычисли предел',
      '\\lim_{x\\to0}\\frac{e^{7x}-1}{x}',
      7,
      '\\lim_{x\\to0}7e^{7x}=7',
    ],
  ],
}
export const otherSkills = {
  limits: 'Пределы',
  order: 'Сравнение функций',
  continuity: 'Непрерывность',
  series: 'Ряд Маклорена',
  asymptote: 'Асимптоты',
}
function finish(s, x, now) {
  if (x.report) return
  x.ended = Math.min(x.end, now)
  x.report = bank[x.key].map(([skill, , tex, answer, solution], i) => {
    const entries = x.answers[i]
    for (const a of entries) {
      const ok = readNumber(a.value).matches(answer)
      s.attempts.push({
        ...a,
        id: crypto.randomUUID(),
        lesson: x.key,
        skill,
        tex,
        task: x.key + '.' + i,
        step: 'answer',
        source: 'Авторский билет · ' + tickets[x.key][0],
        answer: a.value,
        help: false,
        version: 1,
        day: todayOf(s, a.time),
        zone: s.prefs.zone,
        note: ok ? 'Верно' : 'Сохранён неверный итог',
        rule: 'Проверь переход в решении билета.',
        ok,
        solution: [solution],
      })
    }
    const correct =
      !!entries.length && readNumber(entries.at(-1).value).matches(answer)
    return { answer, solution, points: correct ? x.questions[i].points : 0 }
  })
}
export function expire(s, now = Date.now()) {
  let changed = false
  for (const x of Object.values(s.tests || {}))
    if (!x.report && x.end <= now) {
      finish(s, x, now)
      changed = true
    }
  return changed
}
export function ticket(s, e, now = Date.now()) {
  const { key, op, index, value } = e
  assert(Object.hasOwn(tickets, key))
  s.tests ??= {}
  const active = Object.values(s.tests).find((t) => !t.report)
  const r = s.tests[key]
  if (op === 'begin') {
    assert(!active, 'Сначала сдай начатый билет.')
    const questions = bank[key].map(([skill, prompt, tex], i) => ({
      skill,
      prompt,
      tex,
      points: (key.startsWith('rk1') ? [3, 3, 3, 4, 3] : [6, 5, 5])[i],
    }))
    s.tests[key] = {
      key,
      start: now,
      end: now + tickets[key][1] * 60000,
      questions,
      answers: questions.map(() => []),
    }
    return
  }
  assert(r && r.start === e.start, 'Билет изменился.', 409)
  if (r.report) return
  if (op === 'handin') return finish(s, r, now)
  assert(
    Number.isInteger(index) && r.questions[index] && typeof value === 'string',
  )
  const n = readNumber(value)
  assert(!n.error, n.error)
  r.answers[index].push({ value, time: now })
}
