import { randomInt } from 'node:crypto'
import { square, substitution, readNumber } from '../shared/catalog.js'
import { assert, todayOf } from '../shared/study.js'
export function testAction(s, e) {
  s.selected = 'exam'
  if (e.op === 'open' && s.exam) return {}
  if (e.op === 'open' || e.op === 'again') {
    const demo = s.demo && !s.exam
    const qs = [
      substitution(demo ? 3 : randomInt(4, 16), 2),
      square(demo ? 6 : -randomInt(3, 19)),
    ]
    s.exam = {
      id: crypto.randomUUID(),
      start: e.time,
      index: 0,
      questions: qs.map(({ tex, version, source }, i) => ({
        tex,
        source,
        version,
      })),
      keys: qs,
      answers: [[], []],
    }
    return {}
  }
  const x = s.exam
  assert(
    x && e.task === x.id && !x.report && e.version === 1,
    'Контроль уже изменился.',
    409,
  )
  if (e.op === 'examSave') {
    assert([0, 1].includes(e.index) && typeof e.value === 'string')
    const f = readNumber(e.value)
    if (f.error) return { format: f.error }
    x.answers[e.index].push({ id: e.id, value: e.value, time: e.time })
    x.index = 1 - e.index
    return { correct: 'Ответ сохранён. До сдачи его можно изменить.' }
  }
  assert(
    e.op === 'submit' && x.answers.every((a) => a.length),
    'Сохрани оба ответа.',
  )
  x.report = x.keys.map((q, i) => {
    const checked = x.answers[i].map(({ value, id, time }) => {
      const ok = readNumber(value).matches(q.answer)
      s.attempts.push({
        lesson: 'exam',
        task: x.id,
        version: 1,
        step: 'answer',
        skill: q.skill,
        tex: q.tex,
        answer: value,
        source: q.source,
        help: false,
        note: ok ? 'Верно' : 'Сохранён неверный итог',
        rule: q.tip,
        solution: q.solution,
        ok,
        id,
        time,
        day: todayOf(s, time),
        zone: s.prefs.zone,
      })
      return ok
    })
    return {
      first: checked[0],
      final: checked.at(-1),
      solution: q.solution,
      answer: q.answer,
    }
  })
  x.passed = x.report.every((a) => a.final)
  if (x.passed) {
    s.done.exam ??= []
    const day = todayOf(s, e.time)
    if (!s.done.exam.includes(day)) s.done.exam.push(day)
  }
  return { finished: x.passed }
}
