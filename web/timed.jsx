import React, { useEffect, useState } from 'react'
import { tickets } from '../shared/tickets.js'
import { MathText } from './ui.jsx'
import { Subject } from './library.jsx'
import { raceAction } from '../shared/race.js'
const elapsed = (ms) =>
  Math.floor(ms / 60000) +
  ':' +
  String(Math.floor(ms / 1000) % 60).padStart(2, '0')
function useClock(offset = 0) {
  const [now, set] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => set(Date.now()), 250)
    return () => clearInterval(t)
  }, [])
  return now + offset
}
export function Tickets({ s, act, go, id, busy, offset }) {
  const x = s.tests?.[id],
    now = useClock(offset),
    remaining = Math.max(0, (x?.end || 0) - now)
  const [i, I] = useState(0),
    [answer, A] = useState(''),
    [redo, D] = useState(false),
    [note, N] = useState('')
  const key = 'input.ticket.' + x?.start + '.' + i
  const entry = x?.answers[i]?.at(-1)?.value || ''
  useEffect(
    () => A(redo ? '' : (localStorage.getItem(key) ?? entry)),
    [key, redo],
  )
  useEffect(() => {
    if (x && !x.report && remaining === 0 && !busy) act({ op: 'get' })
  }, [remaining, x?.start])
  if (!tickets[id])
    return (
      <section className="page">
        <h1>Пробные РК</h1>
        {Object.entries(tickets).map(([k, [title, time, topics]]) => (
          <div key={k} className="panel">
            <h2>{title}</h2>
            <p>
              {topics} · {time} мин
            </p>
            <button className="primary" onClick={() => go('tickets/' + k)}>
              {s.tests?.[k] ? 'Открыть' : 'К билету'}
            </button>
          </div>
        ))}
      </section>
    )
  const [title, time, topics] = tickets[id]
  const q = x?.questions[i]
  const wrong = x?.report
    ?.map((row, i) => (row.points ? null : i))
    .filter((j) => j !== null)
  return (
    <section className="page">
      <h1>{title}</h1>
      <div className="panel">
        <small>
          Авторский тренировочный вариант · лимит команды {time} мин
        </small>
        <p>{topics}</p>
        <p>
          Практическая часть по подборке 2026 года. Баллы за верный итог
          целиком. Доказательства и построение графика здесь не оцениваются.
        </p>
        {!x ? (
          <>
            <p>
              До сдачи подсказки недоступны. Когда время истечёт, сервер примет
              сохранённые ответы.
            </p>
            <button
              className="primary"
              onClick={() => act({ op: 'begin', key: id })}
            >
              Начать билет
            </button>
          </>
        ) : x.report && !redo ? (
          <>
            <h2>{x.report.reduce((n, r) => n + r.points, 0)} из 16 баллов</h2>
            {x.report.map((r, j) => (
              <div className="block" key={j}>
                <h3>
                  {j + 1}. {x.questions[j].prompt} · {r.points}/
                  {x.questions[j].points}
                </h3>
                <MathText tex={x.questions[j].tex} />
                <p>
                  Первый ответ {x.answers[j][0]?.value || '—'} · итог{' '}
                  {x.answers[j].at(-1)?.value || '—'}
                </p>
                <MathText tex={r.solution} />
              </div>
            ))}
            <div className="actions">
              {wrong.length > 0 && (
                <button
                  className="primary"
                  onClick={() => {
                    I(wrong[0])
                    D(true)
                  }}
                >
                  Повторить ошибки
                </button>
              )}
              <button
                onClick={() => {
                  I(0)
                  act({ op: 'begin', key: id })
                }}
              >
                Новая попытка
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>{redo ? 'Повторение' : elapsed(remaining)}</h2>
            <div className="actions">
              {x.questions.map((_, j) =>
                redo && !wrong.includes(j) ? null : (
                  <button
                    key={j}
                    className={'tag ' + (i === j ? 'active' : '')}
                    onClick={() => {
                      I(j)
                      N('')
                    }}
                  >
                    {j + 1}
                    {x.answers[j].length ? ' ✓' : ''}
                  </button>
                ),
              )}
            </div>
            <h3>
              {q.prompt} · {q.points} б.
            </h3>
            <MathText tex={q.tex} />
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                if (redo) {
                  const { readNumber } = await import('../shared/catalog.js')
                  N(
                    readNumber(answer).matches?.(x.report[i].answer)
                      ? 'Верно'
                      : 'Проверь ещё раз',
                  )
                  return
                }
                if (
                  await act({
                    op: 'ticketAnswer',
                    key: id,
                    value: answer,
                    start: x.start,
                    index: i,
                  })
                ) {
                  localStorage.removeItem(key)
                  N('Ответ сохранён')
                }
              }}
            >
              <label>
                Твой ответ
                <input
                  value={answer}
                  maxLength={64}
                  onChange={(e) => {
                    A(e.target.value)
                    if (!redo) localStorage.setItem(key, e.target.value)
                    N('')
                  }}
                />
              </label>
              <button className="primary" disabled={busy}>
                {redo ? 'Проверить' : 'Сохранить ответ'}
              </button>
              {note}
            </form>
            {redo ? (
              <button onClick={() => D(false)}>К итогам</button>
            ) : (
              <button
                className="link"
                onClick={() => {
                  if (confirm('Сдать сохранённые ответы?'))
                    act({ op: 'handin', key: id, start: x.start })
                }}
              >
                Сдать билет
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
export function Speed({ s, id, act, busy, offset }) {
  const [local, L] = useState(() => JSON.parse(localStorage.speed || '{}'))
  const [subject, S] = useState(id === 'physics' ? 'Физика' : 'Матанализ'),
    [level, D] = useState(1),
    [v, V] = useState(''),
    [note, N] = useState('')
  const state = s.demo ? local : s,
    x = state.race,
    now = useClock(s.demo ? 0 : offset)
  const i = x?.answers.length,
    key = (subject === 'Физика' ? 'physics' : 'math') + level
  const record = state.records?.[x && !x.end ? x.key : key]
  async function run(op) {
    const e = {
      op,
      subject: key.slice(0, -1),
      level,
      start: x?.start,
      index: i,
      value: v,
    }
    try {
      if (s.demo) {
        const next = structuredClone(local)
        raceAction(next, e)
        localStorage.speed = JSON.stringify(next)
        L(next)
      } else if (!(await act(e))) return
      V('')
      N('')
    } catch (err) {
      N(err.message)
    }
  }
  return (
    <section className="page">
      <h1>На время</h1>
      <div className="panel">
        {(!x || x.end) && (
          <>
            <Subject subject={subject} change={S} />
            <div className="actions">
              {[1, 2].map((n) => (
                <button
                  key={n}
                  className={'tag ' + (level === n ? 'active' : '')}
                  onClick={() => D(n)}
                >
                  Уровень {n}
                </button>
              ))}
            </div>
            <p>5 коротких задач · в физике используй СИ.</p>
            <p>
              Рекорд ·{' '}
              {record
                ? record.score + '/5 за ' + record.elapsed / 1000 + ' с'
                : 'пока нет'}
            </p>
            <button className="primary" onClick={() => run('raceStart')}>
              {x ? 'Улучшить результат' : 'Старт'}
            </button>
          </>
        )}
        {x && (
          <>
            <h2>
              {x.end
                ? 'Точность ' + 20 * x.score + '% · ' + x.elapsed / 1000 + ' с'
                : elapsed(Math.max(0, now - x.start)) +
                  ' · задача ' +
                  (i + 1) +
                  '/5'}{' '}
              · Верно {x.score}
            </h2>
            {x.end ? (
              x.answers.map((a, j) =>
                a.ok ? null : (
                  <div key={j}>
                    <MathText tex={x.qs[j][1]} />
                    Твой ответ {a.value} · верный {x.qs[j][2]}
                  </div>
                ),
              )
            ) : (
              <>
                <p>{x.qs[i][0]}</p>
                <MathText tex={x.qs[i][1]} />
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    run('raceAnswer')
                  }}
                >
                  <input
                    required
                    aria-label="Ответ"
                    value={v}
                    onChange={(e) => V(e.target.value)}
                  />
                  <button className="primary" disabled={busy}>
                    Ответить
                  </button>
                  {note}
                </form>
                <button onClick={() => run('raceStop')}>
                  Прервать без рекорда
                </button>
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}
