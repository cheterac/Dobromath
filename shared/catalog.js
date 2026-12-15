import { baseCount, familyTask, variants } from './families.js'
export { baseCount, variants } from './families.js'
import { extended, extraNames } from './topics.js'
export const route = ['sub', 'square', 'root', 'review', 'exam']
export const names = {
  ...extraNames,
  sub: 'Подстановка',
  square: 'Разность квадратов',
  root: 'Сопряжённое выражение',
  review: 'Повторение',
  exam: 'Мини-РК',
  cancel: 'Сокращение множителей',
}
export const exercises = [
  'sub',
  'square',
  'cancel',
  'root',
  'order',
  'continuity',
  'chain',
  'product',
  'hospital',
  'series',
  'asymptote',
  'area',
]
export const controls = {
  'РК-1': {
    file: 'MA_1s_All_RK1_Подг (2026).pdf',
    topics:
      'Определения и пределы по Коши · сравнение функций · непрерывность и разрывы',
    pages: '1–3',
    lessons: [...route.slice(0, 3), 'order', 'continuity', 'review', 'exam'],
  },
  'РК-2': {
    file: 'MA_1s_All_RK2_Подг (2026).pdf',
    topics:
      'Асимптоты и исследование функций · формула Маклорена · пределы с правилом Лопиталя',
    pages: '1–2',
    lessons: ['hospital', 'asymptote', 'series'],
  },
  'Техника дифференцирования': {
    file: 'MA_1s_All_M2_KR_Подг (2026).pdf',
    topics:
      'Производная сложной функции · неявные и параметрические функции · угол пересечения кривых',
    pages: '1',
    lessons: ['chain', 'product'],
  },
  ДЗ: {
    file: 'MA_1s_All_DZ1, DZ2, DZ3 (2026).pdf',
    topics:
      'ДЗ 1. Графики элементарных функций · ДЗ 2. Пределы и непрерывность · ДЗ 3. Формула Маклорена и исследование функций',
    pages: '1 каждого файла',
    lessons: [...route.slice(0, 3), 'continuity', 'series', 'asymptote'],
  },
  Экзамен: {
    file: 'MA_1s_All_Ekz_Prep (2026).pdf',
    topics:
      'Пределы последовательностей и функций · доказательства теорем · дифференциал и производные · экстремумы · формула Тейлора',
    pages: '1–4',
    lessons: [
      ...route.slice(0, 3),
      'chain',
      'product',
      'hospital',
      'series',
      'area',
    ],
  },
}
export const minutes = {
  ...Object.fromEntries(Object.keys(extraNames).map((id) => [id, 6])),
  sub: 3,
  square: 7,
  root: 10,
  review: 5,
  exam: 10,
  cancel: 5,
}
const original = 'Авторский пример Dobromath'
export const seminar =
  'Семинар 5 (предел функции по Коши, методы вычисления пределов).pdf · с. 5 PDF, печатная с. 45, пример 3'
export const roots =
  'limits_problems-10.pdf · с. 1 PDF, печатная с. 10, § 9, четвёртая строка слева'
export const signed = (n) => (n < 0 ? '−' + -n : String(n))
const plus = (n) => (n < 0 ? '-' : '+') + Math.abs(n)
const choice = (id, label, options, correct, tip, error, rule) => ({
  id,
  label,
  options,
  correct,
  tip,
  error,
  rule,
})
function task(
  skill,
  a,
  num,
  den,
  answer,
  steps,
  tip,
  solution,
  source = original,
) {
  const tex =
    '\\lim_{x\\to ' +
    a +
    '}' +
    (den ? '\\frac{' + num + '}{' + den + '}' : '(' + num + ')')
  return {
    skill,
    a,
    num,
    den,
    tex,
    answer,
    steps,
    tip,
    solution,
    source,
    minutes: minutes[skill],
    verified: source === original ? 'Проверено правилами' : 'Сверено с PDF',
    method: names[skill],
    version: 1,
  }
}
export function substitution(a, kind = 0) {
  const expr = ['x^2+1', '3x+1', 'x^2-2x'][kind]
  const substitution = [
    '(' + a + ')^2+1',
    '3\\cdot(' + a + ')+1',
    '(' + a + ')^2-2\\cdot(' + a + ')',
  ][kind]
  const result = [a * a + 1, 3 * a + 1, a * a - 2 * a][kind]
  const tip =
    'Многочлен непрерывен. Подставь ' +
    signed(a) +
    ' вместо каждого x. С чего начнёшь вычисление?'
  return task('sub', a, expr, '', result, [], tip, [
    substitution + '=' + result,
  ])
}
export function square(a) {
  if (!Number.isSafeInteger(a) || !a) throw Error('Нужно ненулевое целое число')
  const left = 'x' + plus(-a),
    right = 'x' + plus(a),
    product = '(' + left + ')(' + right + ')',
    mid = (a > 0 ? '−' : '+') + Math.abs(2 * a) + 'x'
  const tip =
    'Подставь ' +
    signed(a) +
    ' в обе части дроби. Что получилось в знаменателе?'
  const steps = [
    choice(
      'at',
      'Что даёт подстановка?',
      ['0', '0/0', String(2 * a)],
      1,
      tip,
      'Что получилось в знаменателе? Значение дроби в точке и предел — разные вещи.',
      '0/0 — неопределённость. Предел может существовать, хотя дробь в точке не определена.',
    ),
    choice(
      'factor',
      'Как разложить числитель?',
      [product, '(' + left + ')^2', 'x(x-' + a * a + ')'],
      0,
      'Вспомни разность квадратов. Как перемножить скобки, чтобы члены с x сократились?',
      'Если раскрыть скобки, появится ' +
        mid +
        '. Есть ли такой член в числителе?',
      'a² − b² = (a − b)(a + b)',
    ),
    choice(
      'reduce',
      'Что останется после сокращения?',
      [left, '1', right],
      2,
      'Сравни множители сверху и снизу. Какой из них повторяется?',
      'Можно убрать только общий множитель. Что останется в числителе?',
      'Рядом с точкой при x ≠ ' +
        signed(a) +
        ' общий множитель отличен от нуля. Сократи его.',
    ),
  ]
  return task('square', a, 'x^2-' + a * a, left, 2 * a, steps, tip, [
    'x^2-' + a * a + '=' + product,
    '\\frac{\\underline{(' +
      left +
      ')}(' +
      right +
      ')}{\\underline{' +
      left +
      '}}=' +
      right +
      ',\\quad x\\ne ' +
      a,
    a + plus(a) + '=' + 2 * a,
  ])
}
export function conjugate(k) {
  const r = (t) =>
    '\\sqrt{1' +
    (t < 0 ? '-' : '+') +
    (Math.abs(t) === 1 ? '' : Math.abs(t)) +
    'x}'
  const p = r(k),
    q = r(-k),
    sum = p + '+' + q
  const tip =
    'Умножь числитель и знаменатель на сумму тех же корней. Как изменится знак между ними?'
  const steps = [
    choice(
      'pair',
      'Выбери сопряжённое выражение',
      [p + '-' + q, sum, '2x'],
      1,
      tip,
      'Нужны те же корни. Поменяй знак между ними.',
      'Произведение разности и суммы даёт разность квадратов.',
    ),
    choice(
      'sign',
      'Раскрой скобки в числителе',
      [-2 * k + 'x', '0', 2 * k + 'x'],
      2,
      'Из квадрата первого корня вычти квадрат второго. Что происходит со знаками во второй скобке?',
      'Перед второй скобкой стоит минус. Какие знаки изменятся внутри?',
      'Минус относится к обоим слагаемым второй скобки.',
    ),
  ]
  const inner = (t) =>
    '1' + (t < 0 ? '-' : '+') + (Math.abs(t) === 1 ? '' : Math.abs(t)) + 'x'
  return task(
    'root',
    0,
    p + '-' + q,
    'x',
    k,
    steps,
    tip,
    [
      '\\frac{(' + p + '-' + q + ')(' + sum + ')}{x(' + sum + ')}',
      '(' + inner(k) + ')-(' + inner(-k) + ')=' + 2 * k + 'x',
      '\\frac{' + 2 * k + '}{' + sum + '},\\quad x\\ne 0',
      '\\frac{' + 2 * k + '}{1+1}=' + k,
    ],
    k === -1 ? roots : original,
  )
}
export function cancel(a) {
  const f = 'x-' + a,
    b = a === 1 ? 'x(x+1)' : 'x+' + a
  const num = 'x^2-' + 2 * a + 'x+' + a * a,
    den = a === 1 ? 'x^3-x' : 'x^2-' + a * a
  const tip =
    'Сколько раз множитель ' +
    f.replace('-', '−') +
    ' встречается в знаменателе?'
  return task(
    'cancel',
    a,
    num,
    den,
    0,
    [
      choice(
        'count',
        'Какая дробь останется?',
        [
          '\\frac{1}{' + b + '}',
          '\\frac{' + f + '}{' + b + '}',
          '\\frac{(' + f + ')^2}{' + b + '}',
        ],
        1,
        tip,
        tip,
        'Сокращай по одной паре одинаковых множителей.',
      ),
    ],
    tip,
    [
      num + '=(' + f + ')^2',
      den + '=(' + f + ')' + (a === 1 ? b : '(' + b + ')'),
      '\\frac{' + f + '}{' + b + '},\\quad x\\ne ' + a,
      '\\frac{0}{' + (a === 1 ? 2 : 2 * a) + '}=0',
    ],
    a === 1 ? seminar : original,
  )
}
// Before the numbered bank expanded, automatic lessons could already have
// a high round number. Keep those in-progress problems on their old formula.
export const numberedRound = (run) =>
  run.round < variants &&
  (run.round < baseCount || !run.skill || !!run.variantId || run.bank === 2)

export function practice(id, run) {
  const { stage, round, extra, skill } = run
  const n = round * 2 + stage + extra * 3
  const fresh = (n % 2 ? -1 : 1) * ((n % 80) + 3)
  const lesson = id === 'review' ? skill : id
  let q
  if (id !== 'review' && round >= baseCount && numberedRound(run)) {
    q = familyTask(lesson, round, stage, extra)
    q.minutes = minutes[lesson]
  } else
    switch (lesson) {
      case 'sub':
        q = substitution(id === 'sub' && n < 2 ? [2, -2][n] : fresh, stage)
        break
      case 'square':
        q = square(
          id === 'review'
            ? n < 2
              ? [5, -4][n]
              : fresh + Math.sign(fresh) * 3
            : n < 2
              ? [2, -3][n]
              : fresh,
        )
        break
      case 'root':
        q = conjugate(id === 'root' && n < 2 ? [-1, 2][n] : fresh)
        break
      case 'cancel':
        q = cancel(id === 'review' ? n + 4 : n + 1)
        break
      default:
        q = extended(lesson, n)
    }
  if (lesson === 'sub' && !q.family)
    q.steps = [
      choice(
        'plug',
        'Что подставить вместо x?',
        [String(q.a), String(-q.a)],
        0,
        q.tip,
        'Проверь знак числа под символом предела.',
        'Подставь указанную точку вместо каждого x.',
      ),
    ]
  q.id = [
    id,
    round,
    stage,
    extra,
    lesson,
    q.family ? 'v2' : null,
    run.variantId,
  ]
    .filter((v) => v != null)
    .join('.')
  return q
}
export function readNumber(raw) {
  const s = String(raw).trim().replaceAll('−', '-').replaceAll(',', '.')
  if (!s) return { error: 'Введи ответ.' }
  if (s.length > 64) return { error: 'Слишком длинная запись.' }
  if (!/^[\d\s.+*/()\-×·:]+$/.test(s))
    return { error: 'Не удалось проверить эту запись. Введи числовой ответ.' }
  // Exact rational arithmetic for finite decimals and simple arithmetic expressions.
  const tokens = s.match(/\d+(?:\.\d+)?|\.\d+|[^\s]/g)
  let i = 0
  function atom() {
    const t = tokens[i++]
    if (t === '(') {
      const v = sum()
      if (tokens[i++] !== ')') throw Error()
      return v
    }
    if (t === '-' || t === '+') {
      const [a, b] = atom()
      return [t === '-' ? -a : a, b]
    }
    if (!t || !/^\d*\.?\d+$/.test(t)) throw Error()
    return [
      BigInt(t.replace('.', '')),
      10n ** BigInt(t.split('.')[1]?.length || 0),
    ]
  }
  function product() {
    let [a, b] = atom()
    while (['*', '×', '·', '/', ':'].includes(tokens[i])) {
      const mul = ['*', '×', '·'].includes(tokens[i++])
      const [c, d] = atom()
      if (!mul && !c) throw Error('Делить на ноль нельзя.')
      a *= mul ? c : d
      b *= mul ? d : c
    }
    return [a, b]
  }
  function sum() {
    let [a, b] = product()
    while (['+', '-'].includes(tokens[i])) {
      const sign = tokens[i++] === '+' ? 1n : -1n
      const [c, d] = product()
      a = a * d + sign * c * b
      b *= d
    }
    return [a, b]
  }
  try {
    const [a, b] = sum()
    if (i !== tokens.length) throw Error()
    return {
      matches: (n) => Number.isInteger(2 * n) && 2n * a === BigInt(2 * n) * b,
    }
  } catch (e) {
    return { error: e.message || 'Введи число.' }
  }
}
