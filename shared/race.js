import { readNumber } from './catalog.js'
import { assert } from './study.js'
export function raceAction(s, e, now = Date.now()) {
  if (e.op === 'raceStart') {
    assert(['math', 'physics'].includes(e.subject) && [1, 2].includes(e.level))
    const n = e.level === 1 ? 2 : 6
    const qs = Array.from({ length: 5 }, (_, i) => {
      const b = n + i
      return e.subject === 'physics'
        ? [
            ['Скорость, м/с', 'v_0=0,\\ a=' + b + ',\\ t=2', b * 2],
            ['Координата, м', 'x_0=v_0=0,\\ a=' + b + ',\\ t=2', b * 2],
            ['Угловая частота, рад/с', 'm=1,\\ k=' + b * b, b],
            ['Минимальная высота петли, м', 'R=' + b, b * 2.5],
            ['Перемещение, м', 'v=' + b + ',\\ t=3', 3 * b],
          ][i]
        : [
            'Вычисли',
            [
              '\\lim_{x\\to ' + b + '}(x+1)',
              '\\lim_{x\\to -' + b + '}3x',
              '\\lim_{x\\to ' + b + '}\\frac{x^2-' + b * b + '}{x-' + b + '}',
              "(x^2)'\\big|_{x=" + b + '}',
              '\\lim_{x\\to0}\\frac{\\sin ' + b + 'x}{x}',
            ][i],
            [b + 1, -3 * b, 2 * b, 2 * b, b][i],
          ]
    })
    s.race = { key: e.subject + e.level, qs, start: now, answers: [], score: 0 }
    return
  }
  const x = s.race
  assert(
    x && !x.end && e.index === x.answers.length && e.start === x.start,
    'Забег изменился.',
    409,
  )
  if (e.op === 'raceStop') {
    s.race = null
    return
  }
  const a = readNumber(e.value)
  assert(!a.error, a.error)
  const ok = a.matches(x.qs[e.index][2])
  x.answers.push({ value: e.value, ok })
  if (ok) x.score++
  if (x.answers.length === 5) {
    x.end = now
    x.elapsed = now - x.start
    s.records ??= {}
    const old = s.records[x.key]
    if (
      !old ||
      x.score > old.score ||
      (x.score === old.score && x.elapsed < old.elapsed)
    )
      s.records[x.key] = { score: x.score, elapsed: x.elapsed }
  }
}
