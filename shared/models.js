export const ranges = {
  square: [
    ['a', 'Точка a', -100, 100, 1, 2],
    ['u', 'x', -102, 102, 0.01, 1.9],
  ],
  root: [['u', 'x', -1, 1, 0.001, -0.1]],
  chain: [['u', 'x', 0, 2, 0.01, 1.2]],
  hospital: [['u', 'x', -0.7, 0.7, 0.005, 0.1]],
  integral: [
    ['v', 'Начальная скорость, м/с', -4, 4, 0.5, -2],
    ['a', 'Ускорение, м/с²', -4, 4, 0.5, 2],
    ['u', 'Время, с', 0, 5, 0.05, 3],
  ],
  motion: [
    ['x', 'Начальная координата, м', -3, 3, 0.5, 0],
    ['v', 'Начальная скорость, м/с', -4, 4, 0.5, 0],
    ['a', 'Ускорение, м/с²', -4, 4, 0.5, 2],
    ['u', 'Время, с', 0, 5, 0.05, 3],
  ],
  spring: [
    ['m', 'Масса, кг', 0.5, 4, 0.1, 1],
    ['k', 'Жёсткость, Н/м', 0.5, 8, 0.1, 4],
    ['A', 'Амплитуда, м', 0, 2, 0.1, 1],
    ['u', 'Время, с', 0, 6, 0.01, 1],
  ],
  loop: [
    ['R', 'Радиус, м', 0.5, 3, 0.1, 1],
    ['h', 'Высота h/R', 0, 4, 0.05, 2.4],
    ['u', 'Время, с', 0, 6, 0.01, 0],
  ],
}
export const initial = (id) =>
  Object.fromEntries(ranges[id].map(([k, , , , , v]) => [k, v]))
export const num = (n) =>
  n == null
    ? 'не определено'
    : Number(n.toFixed(5))
        .toLocaleString('ru-RU', { maximumFractionDigits: 5 })
        .replace('-', '−')
const { sqrt, cos, sin, PI, acos, abs, max, min } = Math
export function track(h, R, energyOnly = false) {
  if (R <= 0 || h < 0) throw RangeError('Недопустимый радиус или высота')
  const turn = h <= 1,
    complete = h >= 2.5
  const stop = energyOnly
    ? h <= 2
      ? acos(1 - h)
      : 2 * PI
    : turn
      ? acos(1 - h)
      : complete
        ? 2 * PI
        : acos((2 - 2 * h) / 3)
  const state =
    h === 0
      ? 'Покой'
      : turn
        ? 'Разворот'
        : complete
          ? h === 2.5
            ? 'Предельный контакт'
            : 'Контакт сохраняется'
          : 'Отрыв'
  // Quadrature on a graded angular grid resolves the integrable singularity at turnaround.
  const times = [0],
    angles = [0],
    N = 800
  for (let i = 1; i <= N; i++) {
    const a = stop * (1 - (1 - i / N) ** 2),
      prev = angles[i - 1]
    times.push(
      times[i - 1] +
        (h
          ? (a - prev) *
            sqrt(R / (19.62 * max(1e-14, h - 1 + cos((prev + a) / 2))))
          : 0),
    )
    angles.push(a)
  }
  const end = times[N]
  function at(t) {
    if (t >= end) return stop
    let l = 0,
      r = N
    while (r - l > 1) {
      let i = (l + r) >> 1
      if (times[i] < t) l = i
      else r = i
    }
    return (
      angles[l] +
      ((angles[r] - angles[l]) * (t - times[l])) / (times[r] - times[l])
    )
  }
  return { at, stop, state, end, complete, turn }
}
export function model(id, p) {
  const { a, v, x, m, k, A, h, R, u } = p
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
    body,
    extra,
    labels = ['По твоей строке', 'По правилу'],
    time = false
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
    case 'integral':
    case 'motion': {
      minX = 0
      maxX = 5
      axis = 't, с'
      unit = 'м'
      time = true
      const displacement = (t) => v * t + (a * t * t) / 2
      if (id === 'integral') {
        const dist = (t) => {
          const b = a ? -v / a : 0
          return b > 0 && b < t
            ? abs(displacement(b)) + abs(displacement(t) - displacement(b))
            : abs(displacement(t))
        }
        fn = (t) => [dist(t), displacement(t)]
        labels = ['Путь, м', 'Перемещение, м']
        formula = 'v(t)=' + v + (a >= 0 ? '+' : '') + a + 't'
        detail =
          'Знак скорости задаёт направление. Вклад ниже оси отрицателен для перемещения и положителен для пути.'
      } else {
        fn = (t) => [x + v * t + a * t * t, x + displacement(t)]
        formula =
          'x(t)=' +
          x +
          (v >= 0 ? '+' : '') +
          v +
          't' +
          (a >= 0 ? '+' : '') +
          a / 2 +
          't^2'
        detail =
          'Равноускоренное движение по прямой. Скорость по правилу ' +
          num(v + a * u) +
          ' м/с. Ошибочная траектория удваивает ускорение.'
      }
      extra = {
        fn: (t) =>
          id === 'motion'
            ? [v + 2 * a * t, v + a * t]
            : [abs(v + a * t), v + a * t],
        unit: 'м/с',
        shade: id === 'integral',
        labels: id === 'motion' ? labels : ['Модуль скорости', 'Скорость'],
      }
      break
    }
    case 'spring': {
      minX = 0
      maxX = 6
      time = true
      axis = 't, с'
      unit = 'м'
      const w = sqrt(k / m)
      fn = (t) => [A * cos(2 * PI * w * t), A * cos(w * t)]
      formula = 'x=' + A + '\\cos(' + num(w).replace(',', '.') + 't)'
      detail =
        'Без трения, старт из крайней точки. ω = ' +
        num(w) +
        ' рад/с, T = ' +
        num((2 * PI) / w) +
        ' с. Разность фаз ' +
        num((2 * PI - 1) * w * u) +
        ' рад.'
      break
    }
    case 'loop': {
      time = true
      axis = 't, с'
      unit = 'м'
      minX = 0
      maxX = 6
      body = track(h, R)
      const energy = track(h, R, true)
      fn = (t) => [
        t > energy.end ? null : R * (1 - cos(energy.at(t))),
        t > body.end ? null : R * (1 - cos(body.at(t))),
      ]
      labels = ['Только энергия, м', 'С проверкой контакта, м']
      const angle = body.at(u)
      formula = 'N/(mg)=2\\cdot ' + h + '-2+3\\cos\\theta'
      detail =
        body.state +
        ' · h = ' +
        num(h * R) +
        ' м, θ = ' +
        num(angle) +
        ' рад, N/(mg) = ' +
        num(max(0, 2 * h - 2 + 3 * cos(angle))) +
        '. ' +
        (h === 0
          ? 'Нет начальной скорости.'
          : body.turn
            ? 'Скорость обращается в ноль до отрыва.'
            : body.complete
              ? 'Вверху реакция неотрицательна.'
              : 'Дальше потребовалась бы отрицательная реакция. Движение по окружности прекращается.') +
        ' g = 9,81 м/с².'
      break
    }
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
    time,
    extra,
    body,
    labels,
  }
}
