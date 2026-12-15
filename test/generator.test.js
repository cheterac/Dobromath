import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { practice, exercises, variants } from '../shared/catalog.js'
import {
  apply,
  current,
  freshState,
  envelope,
  mathState,
} from '../shared/study.js'
import { topics } from '../shared/topics.js'

test('Все 288 задач различны, формулы валидны, ответы проверены независимо', () => {
  const seen = new Set()
  const tex = (t) =>
    katex.renderToString(t, { throwOnError: true, strict: 'ignore' })
  for (const topic of Object.values(topics)) {
    for (const t of [
      topic.formula,
      topic.correct,
      ...topic.rows.map((r) => r[0]),
    ])
      tex(t)
  }
  for (const id of exercises)
    for (let round = 0; round < variants; round++) {
      const s = freshState()
      const send = (op, val) => apply(s, envelope(s, id, op, val))
      send('variant', round)
      for (const stage of [0, 1]) {
        const r = s.runs[id],
          q = practice(id, r)
        assert.equal(r.stage, stage)
        assert.equal(r.round, round)
        const n = round * 2 + stage,
          b = n + 2,
          base = (stage ? -1 : 1) * (n + 3)
        const expected = {
          sub: stage
            ? 3 * (round ? base : -2) + 1
            : (round ? base : 2) ** 2 + 1,
          square: round ? base * 2 : stage ? -6 : 4,
          root: round ? base : stage ? 2 : -1,
          cancel: 0,
          order: b,
          continuity: b + 1,
          series: b ** 2 / 2,
          product: 3 + 2 * b,
          chain: 2 * b ** 2 + 2 * b,
          hospital: (b + 1) / 2,
          asymptote: b + 1,
          area: (b - 1) * (b + 2),
        }[id]
        assert.equal(q.answer, expected, q.tex)
        assert.ok(!seen.has(q.tex), q.tex)
        seen.add(q.tex)
        for (const t of [
          q.tex,
          ...q.solution,
          ...q.steps.flatMap((k) => k.options),
        ])
          tex(t)
        while (current(r, id).step) send('attempt', current(r, id).step.correct)
        send('attempt', String(expected))
      }
      assert.ok(s.runs[id].finished, id)
    }
  assert.equal(seen.size, 288)
})
test('Обновление сохраняет решения по матанализу и убирает устаревшие темы', () => {
  const s = freshState()
  s.selected = 'old'
  s.attempts = [
    { lesson: 'old', skill: 'old', day: '2026-01-03' },
    { lesson: 'square', day: '2026-01-02' },
  ]
  s.runs = { old: {}, review: { skill: 'old' }, square: { skill: 'square' } }
  s.mastered.old = {}
  s.dates = ['2026-01-02', '2026-01-03']
  s.plan = {
    topic: 'old',
    days: [{ blocks: [{ id: 'old' }, { id: 'sub' }] }],
    missing: [],
  }
  s.race = { key: 'old1' }
  mathState(s)
  assert.deepEqual(s.dates, ['2026-01-02'])
  assert.deepEqual(s.plan.days[0].blocks, [{ id: 'sub' }])
  assert.deepEqual(Object.keys(s.runs), ['square'])
  assert.equal(s.attempts.length, 1)
  assert.equal(s.race, null)
})
