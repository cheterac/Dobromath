export const ranges = {
  square: [
    ['a', 'Точка a', -100, 100, 1, 2],
    ['u', 'x', -102, 102, 0.01, 1.9],
  ],
  root: [['u', 'x', -1, 1, 0.001, -0.1]],
  chain: [['u', 'x', 0, 2, 0.01, 1.2]],
  hospital: [['u', 'x', -0.7, 0.7, 0.005, 0.1]],
  order: [['u', 'x', -1, 1, 0.01, 0.25]],
  continuity: [['u', 'x', 0, 2, 0.01, 1]],
  product: [['u', 'x', 0, 2, 0.01, 1]],
  series: [['u', 'x', -1, 1, 0.01, 0.5]],
  asymptote: [['u', 'x', 1, 12, 0.1, 5]],
  area: [['u', 'Верхняя граница', 1, 4, 0.01, 2]],
}
export const initial = (id) =>
  Object.fromEntries(ranges[id].map(([k, , , , , v]) => [k, v]))
export const num = (n) =>
  n == null
    ? 'не определено'
    : Number(n.toFixed(5))
        .toLocaleString('ru-RU', { maximumFractionDigits: 5 })
        .replace('-', '−')
const { sqrt, cos, sin, abs, max, min } = Math
export function model(id, p) {
  const { a, u } = p
  if (
    !ranges[id].every(
      ([key, , lo, hi]) =>
        Number.isFinite(p[key]) && p[key] >= lo && p[key] <= hi,
    )
  )
    throw RangeError('Параметр за пределами модели')
  let fn,
    detail,
    formula,
    holes = [],
    unit = 'y',
    axis = 'x',
    minX,
    maxX,
    labels = ['По твоей строке', 'По правилу'],
    jump = id === 'continuity' ? 1 : null
  switch (id) {
    case 'square':
      minX = min(-2, a - 3, u - 1)
      maxX = max(5, a + 3, u + 1)
      holes = [a]
      fn = (t) => [t - a, t + a]
      detail =
        'При x = ' +
        num(a) +
        ' обе дроби не определены. Пределы равны 0 и ' +
        num(2 * a) +
        '. Разница ' +
        num(2 * a) +
        ' получается при вычитании первой прямой из второй.'
      formula =
        'y_1=x' +
        (a >= 0 ? '-' : '+') +
        abs(a) +
        ',\\quad y_2=x' +
        (a >= 0 ? '+' : '-') +
        abs(a) +
        ',\\quad x\\ne ' +
        a
      break
    case 'root':
      minX = -1
      maxX = 1
      holes = [0]
      fn = (t) => {
        const f = 2 / (sqrt(1 - t) + sqrt(1 + t))
        return [f, -f]
      }
      formula = 'y_{1,2}=\\frac{\\pm2}{\\sqrt{1-x}+\\sqrt{1+x}}'
      detail =
        'Только −1 ≤ x ≤ 1. В нуле дробь не определена. Пределы +1 и −1. Сумма корней в знаменателе позволяет избежать потери точности.'
      break
    case 'chain':
      minX = 0
      maxX = 2
      labels.push('Функция')
      fn = (t) => [9 + 6 * (t - 1), 9 + 12 * (t - 1), (2 * t + 1) ** 2]
      formula = 'y=9+b(x-1),\\quad b=6,12'
      detail =
        'Обе прямые проходят через (1, 9). С графиком в первом порядке совпадает только прямая с наклоном 12.'
      break
    case 'hospital':
      minX = -0.7
      maxX = 0.7
      labels.push('Исходное отношение')
      fn = (t) => {
        const f = cos(3 * t) / cos(2 * t)
        return [f, 1.5 * f, t === 0 ? 1.5 : sin(3 * t) / sin(2 * t)]
      }
      formula = '\\frac{\\sin 3x}{\\sin 2x}\\quad\\frac{3\\cos 3x}{2\\cos 2x}'
      detail =
        'Исходное отношение при x = 0 не определено. Правило связывает пределы (оба 1,5), а не значения в каждой точке. Без множителей получается 1.'
      break
    case 'order':
      minX = -1
      maxX = 1
      labels = ['Исходная функция', 'Главный член']
      fn = (t) => [2 * t * t + t ** 4, 2 * t * t]
      formula = 'f(x)=2x^2+x^4,\\quad g(x)=2x^2'
      detail =
        'Разность графиков равна x⁴. При приближении к нулю она убывает быстрее, чем x².'
      break
    case 'continuity':
      minX = 0
      maxX = 2
      fn = (t) => [t < 1 ? 2 * t + 1 : 2, t < 1 ? 2 * t + 1 : 3]
      formula = 'c_1=2,\\quad c_2=3'
      detail =
        'Предел слева равен 3. При c = 2 в точке 1 есть скачок, а при c = 3 обе ветви соединяются.'
      break
    case 'product':
      minX = 0
      maxX = 2
      fn = (t) => [2 * t, 3 * t * t + 4 * t]
      formula = "y'_1=2x,\\quad y'_2=3x^2+4x"
      detail =
        'В точке 1 наклон касательной равен 7. Умножение двух производных даёт 2.'
      break
    case 'series':
      minX = -1
      maxX = 1
      labels = ['Без деления на 2!', 'С делением на 2!', 'Экспонента']
      fn = (t) => [
        1 + 2 * t + 4 * t * t,
        1 + 2 * t + 2 * t * t,
        Math.exp(2 * t),
      ]
      formula = 'e^{2x}\\approx1+2x+2x^2'
      detail =
        'Приближай x к нулю. Деление на 2! даёт квадратичное приближение с правильной кривизной.'
      break
    case 'asymptote':
      minX = 1
      maxX = 12
      labels = ['Функция', 'Асимптота']
      fn = (t) => [2 * t + 3 + 1 / t, 2 * t + 3]
      formula = 'f(x)-(2x+3)=1/x'
      detail =
        'Чем больше x, тем ближе график к прямой. При x = 10 расстояние по вертикали равно 0,1.'
      break
    case 'area':
      minX = 1
      maxX = 4
      fn = (t) => [t * t + t, t * t + t - 2]
      formula = 'F(x)=x^2+x,\\quad I(x)=F(x)-2'
      detail =
        'При совпадении границ интеграл равен нулю. Значение F(1) = 2 сдвигает второй график вниз.'
      break
  }
  const values = (t) =>
    fn(t).map((v, i) =>
      holes.includes(t) || (id === 'hospital' && i === 2 && t === 0) ? null : v,
    )
  return {
    fn,
    values,
    holes,
    detail,
    formula,
    unit,
    axis,
    minX,
    maxX,
    jump,
    labels,
  }
}
