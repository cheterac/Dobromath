import React, { useState } from 'react'
import { topics, isPhysics } from '../shared/topics.js'
import { names, readNumber, minutes, practice } from '../shared/catalog.js'
import { envelope } from '../shared/study.js'
import { Graph } from './graph.jsx'
import { MathText } from './ui.jsx'
const all = Object.keys(topics)
export const tasks = [...all, 'sub', 'cancel']
const order = (a, b, i) => (i % 2 ? [b, a] : [a, b])
export function Subject({ subject, change }) {
  return (
    <div className="switch">
      {['Матанализ', 'Физика'].map((n) => (
        <button key={n} aria-pressed={subject === n} onClick={() => change(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}
export function Library({ subject, go, open }) {
  const [mode, M] = useState(localStorage.mode || 'theory'),
    [sub, S] = useState(subject),
    [topic, T] = useState(''),
    [goal, G] = useState('')
  const modes = {
    theory: 'Теория',
    case: 'Найди ошибку',
    lesson: 'Задачи',
    tickets: 'Пробные РК',
    speed: 'На время',
  }
  const list = (mode === 'lesson' ? tasks : all).filter(
    (k) =>
      isPhysics(k) === (sub === 'Физика') &&
      (!topic || topic === k) &&
      (!goal || goal === (topics[k]?.control || 'РК-1')),
  )
  return (
    <div className="panel library">
      <Subject
        subject={sub}
        change={(n) => {
          S(n)
          T('')
          G('')
        }}
      />
      <div className="actions">
        {Object.entries(modes).map(([m, title]) => (
          <button
            key={m}
            className={'tag ' + (m === mode ? 'active' : '')}
            onClick={() => {
              M(m)
              localStorage.mode = m
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {['speed', 'tickets'].includes(mode) ? (
        <button
          className="primary"
          onClick={() =>
            go(mode + (mode === 'speed' && sub === 'Физика' ? '/physics' : ''))
          }
        >
          {mode === 'speed' ? 'Серия из пяти задач' : '4 билета по матанализу'}
        </button>
      ) : (
        <>
          <div className="fields">
            <label>
              Тема
              <select value={topic} onChange={(e) => T(e.target.value)}>
                <option value="">Все темы</option>
                {tasks
                  .filter((k) => isPhysics(k) === (sub === 'Физика'))
                  .map((k) => (
                    <option key={k} value={k}>
                      {names[k]}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Контроль
              <select value={goal} onChange={(e) => G(e.target.value)}>
                <option value="">Все</option>
                {[...new Set(all.map((k) => topics[k].control))].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
          </div>
          <small>Доступно · {list.length}</small>
          {list.map((k) => (
            <button
              className="planItem"
              key={k}
              onClick={() => (mode === 'lesson' ? open(k) : go(mode + '/' + k))}
            >
              {names[k]}
              <small>
                {topics[k]?.control || 'РК-1'} · {minutes[k]} мин
              </small>
            </button>
          ))}
        </>
      )}
    </div>
  )
}
export function Physics({ go, open }) {
  return (
    <section className="page">
      <div className="panel yellow">
        <h1>Механика</h1>
        <p>Дополнительная практика · 3 темы</p>
        <button className="primary black" onClick={() => open('motion')}>
          Начать
        </button>
      </div>
      {all.filter(isPhysics).map((id) => (
        <div key={id} className="panel">
          <h2>{names[id]}</h2>
          <p>{topics[id].intro}</p>
          <div className="actions">
            <button className="tag" onClick={() => go('theory/' + id)}>
              Симуляция
            </button>
            <button onClick={() => go('case/' + id)}>Найди ошибку</button>
            <button onClick={() => open(id)}>Решить задачу</button>
          </div>
        </div>
      ))}
    </section>
  )
}
export function Topic({ id, s, go, open, act, area }) {
  const c = topics[id],
    r = s.cases?.[id] || { phase: 0 },
    q = c && practice(id, { round: 0, stage: 0, extra: 0 })
  const [note, N] = useState(''),
    [show, V] = useState(false),
    [v, F] = useState('')
  if (!c) return <button onClick={() => go('prep')}>К темам</button>
  async function submit(value, step = r.phase) {
    const res = await act({ ...envelope(s, id, 'case', value), step })
    N(res?.wrong || '')
    if (res?.state.cases[id]?.phase === 3) open(id)
  }
  return (
    <section className="page">
      <div className="actions">
        <button className="link" onClick={() => go('prep')}>
          Подготовка
        </button>
        {s.runs[id] && (
          <button className="tag" onClick={() => open(id)}>
            К текущей строке
          </button>
        )}
      </div>
      <h1>{names[id]}</h1>
      {area === 'case' ? (
        <>
          <section className="panel">
            <h2>Найди первый неверный переход</h2>
            <p>{q.prompt || 'Вычисли предел'}</p>
            <MathText tex={q.tex} />
            {c.rows.map(([line], i) => (
              <button
                key={i}
                className={'line ' + (r.phase && c.bad === i ? 'marked' : '')}
                disabled={r.phase > 0}
                onClick={() => submit(i)}
              >
                {i + 1}
                <MathText tex={line} />
              </button>
            ))}
            {r.phase === 1 && (
              <>
                <h3>Почему этот шаг неверен?</h3>
                {order(
                  c.reason,
                  'Нужно изменить единицы измерения в первой строке.',
                  c.bad,
                ).map((text, i) => (
                  <button className="line" key={i} onClick={() => submit(i)}>
                    {text}
                  </button>
                ))}
              </>
            )}
            {r.phase > 0 && (
              <>
                <div className="fields">
                  <div>
                    <h3>По твоей строке</h3>
                    <MathText tex={c.rows[c.bad][0]} />
                  </div>
                  <div>
                    <h3>По правилу</h3>
                    {r.help || r.phase === 3 ? (
                      <MathText tex={c.correct} />
                    ) : (
                      <button
                        className="link"
                        onClick={() => submit(0, 'reveal')}
                      >
                        Показать с помощью
                      </button>
                    )}
                  </div>
                </div>
                <button
                  className="tag"
                  onClick={() => {
                    V(!show)
                    if (!show && r.phase < 3) submit(0, 'reveal')
                  }}
                >
                  Сравнить на графике
                </button>
              </>
            )}
            {r.phase === 2 && (
              <>
                <p>{c.reason}</p>
                <h3>Исправь только строку {c.bad + 1}</h3>
                {order(c.correct, c.rows[c.bad][0], c.bad + 1).map((v, i) => (
                  <button className="line" key={i} onClick={() => submit(i)}>
                    <MathText tex={v} />
                  </button>
                ))}
              </>
            )}
            {r.phase === 3 && (
              <div className="actions">
                <button onClick={() => submit(0, 'reset')}>Ещё раз</button>
                <button className="primary" onClick={() => open(id)}>
                  Новый пример
                </button>
              </div>
            )}
            <p role="status">{note}</p>
          </section>
          {show && (
            <div className="panel">
              <Graph
                id={id}
                onSave={async (p) => {
                  await act({ ...envelope(s, id, 'graph', p), task: r.error })
                  N('График сохранён')
                }}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <section className="panel">
            <small>{c.control} · конспект</small>
            <p>{c.intro}</p>
            <MathText tex={c.formula} />
            <p>{c.scope}</p>
            <Graph id={id} />
          </section>
          <div className="panel">
            <h2>Разбор примера</h2>
            <p>{q.prompt || 'Вычисли предел'}</p>
            <MathText tex={q.tex} />
            {q.solution.map((line) => (
              <MathText tex={line} key={line} />
            ))}
            <h3>Типичная ошибка</h3>
            <p>{c.reason}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const n = readNumber(v)
                N(
                  n.error ||
                    (n.matches(+c.answer)
                      ? 'Верно!'
                      : 'Проверь формулу и единицы.'),
                )
              }}
            >
              <label>
                {c.question}
                <input value={v} onChange={(e) => F(e.target.value)} />
              </label>
              <button className="tag">Проверить себя</button>
              <b role="status">{note}</b>
            </form>
            {c.link ? (
              <a target="_blank" rel="noreferrer" href={c.link}>
                {c.source}
              </a>
            ) : (
              <small>{c.source}</small>
            )}
          </div>
          <div className="actions">
            <button className="primary" onClick={() => open(id)}>
              К практике
            </button>
            <button onClick={() => go('case/' + id)}>Найди ошибку</button>
          </div>
        </>
      )}
    </section>
  )
}
