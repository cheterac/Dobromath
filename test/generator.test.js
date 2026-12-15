import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { practice, exercises, variants, baseCount } from '../shared/catalog.js'
import {
  apply,
  current,
  freshState,
  envelope,
  mathState,
  tutor,
  solvedVariants,
} from '../shared/study.js'
import { topics } from '../shared/topics.js'

import { types } from '../shared/families.js'

// Reference values are keyed by topic and type in the order shown in the picker.
function keyFor(id, round, stage) {
  const offset = round - 12
  const type = offset % 7
  const k = [2, 3, 4, 5, 6, 7][(type + 2 * Math.floor(offset / 7) + stage) % 6]
  if (type === 6)
    return {
      sub: k / 2,
      square: -2 * k,
      cancel: 2 * k,
      root: (2 * k + 2 * k) / 4,
      order: -(k ** 2) / 2,
      continuity: ['+∞', '−∞', 'Не существует', '−∞', '+∞', 'Не существует'][
        k - 2
      ],
      chain: -k,
      product: k,
      hospital: k,
      series: -((2 * k) ** 2) / 8,
      asymptote: -k,
      area: k * (Math.sqrt(4) - 1),
    }[id]
  return {
    sub: [(k + 1) / 2, -k, k, 2 ** k / 2, Math.sqrt(k * k) - 2, k + 1 - 2 * k],
    square: [
      k + k,
      (2 * k) / 2,
      2 * k ** 2,
      -(k + k),
      k * (1 + 1),
      -2 * (k + 1),
    ],
    cancel: [3 * k ** 2, -k / 2, k / 2, -k, k / 2, k],
    root: [k / 2, 2 * k, k, -k, k, -k / 2],
    order: [k / 2, k ** 2 / 2, -k, k, (6 * k) / 6, k + 1 - 2],
    continuity: [k / 2, 2 * k + 1 - 4, 1 - k, k, -(k + k), k],
    chain: [-k, k / 2, -2 * k, (2 * k) / (2 * Math.sqrt(4)), -2 * k, -k / 2],
    product: [k - 1, -k, 1 + k, k, 1 + (1 - k) / 2, k + 3 * 2],
    hospital: [k ** 2 / 2, k / 2, k, -k, k, k],
    series: [
      (-k) ** 3,
      -(k ** 2) / 2,
      (-k * 6 ** 3) / 6,
      k ** 2 / 2,
      (4 * (k ** 2 - k)) / 2,
      1 / 2 - k,
    ],
    asymptote: [k + 1 - 1, (-2 * k) / 2, -Math.sqrt(k ** 2), k, -k, k / 2],
    area: [
      k * (1 - Math.cos(Math.PI)),
      k ** 2 / 2,
      k - 1,
      -2 * k,
      1 / 2 + k ** 2 / 2,
      k,
    ],
  }[id][type]
}

test('Все 792 задачи различны, формулы валидны, ответы проверены независимо', () => {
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
        const expected =
          round >= baseCount
            ? keyFor(id, round, stage)
            : {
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
        assert.equal(q.tex, practice(id, { round, stage, extra: 0 }).tex)
        if (round >= baseCount) {
          assert.equal(q.method, types[id][(round - 12) % 7])
          assert.ok(q.prompt && q.tip && q.solution.length >= 2)
          assert.deepEqual(
            q.steps[0].options[q.steps[0].correct],
            q.solution[0],
          )
          assert.notEqual(q.steps[0].options[0], q.steps[0].options[1])
        }
        assert.ok(!seen.has(q.tex), q.tex)
        seen.add(q.tex)
        for (const t of [
          q.tex,
          ...(q.outcomes ?? []).map((o) => o.tex),
          ...q.solution,
          ...q.steps.flatMap((k) => k.options),
        ])
          tex(t)
        while (current(r, id).step) send('attempt', current(r, id).step.correct)
        send('attempt', String(expected))
      }
      assert.ok(s.runs[id].finished, id)
      assert.deepEqual([...solvedVariants(s)[id]], [round])
    }
  assert.equal(seen.size, 792)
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

test('Подсказки, ошибки и дополнительная практика сохраняют тип задачи', () => {
  for (const id of exercises) {
    assert.equal(types[id].length, 7)
    for (let round = 12; round < variants; ++round) {
      const s = freshState()
      const send = (op, val) => apply(s, envelope(s, id, op, val))
      send('variant', round)
      const r = s.runs[id]
      const solve = () => {
        const { q, step } = current(r, id)
        if (step) send('attempt', step.correct)
        send('attempt', String(q.answer))
      }
      solve()
      const original = practice(id, r)
      send('hint')
      const { step } = current(r, id)
      assert.ok(send('attempt', 1 - step.correct).wrong)
      assert.equal(s.attempts.at(-1).params, undefined)
      assert.ok(tutor(s, id, 'Почему знак минус?').text.includes(original.tip))
      const [similar] = tutor(s, id, 'Похожий пример').lines
      assert.notEqual(similar, original.tex)
      assert.deepEqual(tutor(s, id, 'Разбор').lines, original.solution)
      solve()
      assert.equal(solvedVariants(s)[id].size, 0)
      const next = practice(id, r)
      assert.notEqual(next.tex, original.tex)
      assert.notEqual(next.tex, similar)
      assert.equal(next.method, original.method)
      for (const t of [
        next.tex,
        ...next.solution,
        ...next.steps[0].options,
        similar,
      ])
        katex.renderToString(t, { throwOnError: true, strict: 'ignore' })
      solve()
      assert.deepEqual([...solvedVariants(s)[id]], [round])
    }
  }
})

test('Сохранённые уроки и результаты не смешиваются с новыми номерами', () => {
  const s = freshState()
  const run = {
    skill: 'sub',
    stage: 1,
    extra: 0,
    index: 0,
    round: 12,
    help: false,
  }
  s.runs.sub = run
  const before = practice('sub', run)
  assert.equal(before.answer, -83)
  assert.equal(before.id, 'sub.12.1.0.sub')
  s.attempts.push({
    lesson: 'sub',
    task: 'sub.4.1.0.sub',
    ok: true,
    stage: 1,
    step: 'answer',
  })
  apply(s, envelope(s, 'sub', 'attempt', '-83'))
  assert.deepEqual([...solvedVariants(s).sub], [4])
  apply(s, envelope(s, 'sub', 'variant', 12))
  assert.notEqual(practice('sub', s.runs.sub).tex, before.tex)
  assert.throws(() => apply(s, envelope(s, 'sub', 'variant', 33)))
})

test('Односторонние и двусторонние пределы имеют раздельную проверку', () => {
  const s = freshState()
  const send = (op, val) => apply(s, envelope(s, 'continuity', op, val))
  send('variant', 18)
  assert.throws(() => send('attempt', '0'))
  assert.ok(send('attempt', 'Не существует').wrong)
  send('attempt', '+∞')
  assert.ok(send('attempt', '+∞').wrong)
  assert.ok(send('attempt', '−∞').finished)
  send('variant', 25)
  assert.ok(send('attempt', '+∞').wrong)
  send('attempt', 'Не существует')
  assert.ok(send('attempt', '−∞').finished)
  assert.deepEqual([...solvedVariants(s).continuity], [18, 25])
})
