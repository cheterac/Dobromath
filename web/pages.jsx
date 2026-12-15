import React, { useState } from 'react'
export { Profile } from './profile.jsx'
import { Library } from './library.jsx'
import { extraNames } from '../shared/topics.js'
import { Graph } from './graph.jsx'
import { names, route, controls, minutes } from '../shared/catalog.js'
import { recommend, errors, addDays, daysText } from '../shared/study.js'
import { MathText, Art, Fire } from './ui.jsx'
const fmt = (d) =>
  new Date(d + 'T12:00Z').toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
export function Prep({ s, t, open, go }) {
  const [target, setTarget] = useState(s.plan?.target || 'РК-1')
  const c = controls[target]
  return (
    <section className="page">
      <h1>Подготовка</h1>
      <Library {...{ go, open }} />
      <h2>Программа матанализа</h2>
      <p>
        {s.plan
          ? s.plan.target + ' · ' + fmt(s.plan.deadline)
          : 'Рубежный контроль (РК) · дата ещё не выбрана'}{' '}
        <button className="link" onClick={() => go('plan')}>
          План занятий
        </button>
      </p>
      <div className="actions">
        {Object.keys(controls).map((v) => (
          <button
            key={v}
            className={'tag ' + (target === v ? 'active' : '')}
            onClick={() => setTarget(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="panel">
        <h2>{target}</h2>
        <p>{c.topics}</p>
        <small>
          {c.file} · с. {c.pages}
        </small>
        <h3>Тренировки</h3>
        {c.lessons.map((id) => (
          <button key={id} className="lessonRow" onClick={() => open(id)}>
            <Art id={id} />
            <span>
              <b>{names[id]}</b>
              <small>
                2 задачи · {minutes[id]} мин ·{' '}
                {t.passed(id)
                  ? 'пройдено'
                  : s.skipped.includes(id)
                    ? 'пропущен'
                    : 'доступно'}
              </small>
            </span>
            <Fire on={t.passed(id)} />
          </button>
        ))}
        {target === 'РК-1' && (
          <button className="link" onClick={() => open('cancel')}>
            Семинар 5 · ещё 2 задачи на сокращение
          </button>
        )}
        {target === 'РК-1' && (
          <p>
            Мини-РК включает две задачи. Ориентир — 10 минут. Разбор откроется
            после сдачи.
          </p>
        )}
      </div>
      <section className="panel">
        <h2>Первый семестр · ИУ5</h2>
        <ol>
          {[
            'Графики элементарных функций · ДЗ 1',
            'Последовательности и пределы · РК-1, экзамен',
            'Предел функции, сравнение и непрерывность · РК-1, ДЗ 2',
            'Производные и дифференциалы · контрольная, экзамен',
            'Правило Лопиталя · РК-2, экзамен',
            'Формула Тейлора и разложение Маклорена · РК-2, ДЗ 3',
            'Исследование функций · РК-2, ДЗ 3',
          ].map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ol>
      </section>
    </section>
  )
}
export function Notes({ s, open, go }) {
  const list = errors(s)
  return (
    <section className="page">
      <h1>Тетрадь ошибок</h1>
      {!list.length ? (
        <div className="panel">
          <p>Здесь появятся шаги, которые захочешь повторить.</p>
          <button className="primary" onClick={() => go('home')}>
            К задачам
          </button>
        </div>
      ) : (
        <>
          <div className="panel">
            <p>{recommend(s).why}</p>
            <button
              className="primary"
              onClick={() => open('review', !!s.runs.review?.finished)}
            >
              Повторить
            </button>
          </div>
          {list.map((a, i) => (
            <details
              className="panel"
              name="notebook"
              key={a.id}
              open={i === 0}
            >
              <summary>
                <strong>
                  {names[a.skill] || 'Билет · ' + a.lesson.toUpperCase()}
                </strong>{' '}
                · {a.status}
              </summary>
              <MathText tex={a.tex} />
              <small>
                {fmt(a.day)} · {a.source}
              </small>
              <p>
                {a.sample
                  ? 'Строка из учебного примера'
                  : a.step === 'answer'
                    ? 'Сохранён неверный итог'
                    : 'Твоя строка'}
              </p>
              <MathText tex={a.answer} />
              <p className="error">{a.note}</p>
              <p>{a.rule}</p>
              {a.solution && (
                <details>
                  <summary>Показать разбор</summary>
                  {a.solution.map((l) => (
                    <MathText key={l} tex={l} />
                  ))}
                </details>
              )}
              {a.params && (
                <details>
                  <summary>Сравнить на графике</summary>
                  <Graph id={a.skill} start={a.params} />
                </details>
              )}
              {a.correction && (
                <details>
                  <summary>
                    Посмотреть решение · {fmt(a.correction.day)}
                  </summary>
                  <MathText tex={a.correction.tex} />
                  {a.correction.solution.map((l) => (
                    <MathText key={l} tex={l} />
                  ))}
                </details>
              )}
              <button
                className="primary"
                onClick={() =>
                  names[a.skill]
                    ? open(a.skill, !!s.runs[a.skill]?.finished)
                    : go('tickets/' + a.lesson)
                }
              >
                Попробовать ещё
              </button>
            </details>
          ))}
        </>
      )}
    </section>
  )
}
function Schedule({ value, old, open }) {
  return (
    <>
      <h2>
        {value.target} · {fmt(value.deadline)}
      </h2>
      <p>{value.zone}</p>
      {value.days.map((d) => {
        const before = old?.days.find((x) => x.date === d.date)
        return (
          <div key={d.date} className="block">
            <b>
              {fmt(d.date)} ·{' '}
              {before && before.limit !== d.limit ? before.limit + ' → ' : ''}
              {d.limit} мин
            </b>
            {d.blocks.length ? (
              d.blocks.map((b) =>
                open ? (
                  <button
                    className="planItem"
                    key={b.title}
                    onClick={() => open(b.id)}
                  >
                    {b.title} · {b.min} мин
                  </button>
                ) : (
                  <p key={b.title}>
                    {b.title} · {b.min} мин<small>{b.criterion}</small>
                  </p>
                ),
              )
            ) : (
              <p>Без занятий</p>
            )}
          </div>
        )
      })}
      <p>{value.why}</p>
      {!!value.missing.length && (
        <p>Не помещается в это время — {value.missing.join(', ')}.</p>
      )}
    </>
  )
}
export function Plan({ s, t, act, open, busy }) {
  const d = s.draft,
    source = d || s.plan
  const [topic, choose] = useState(source?.topic || '')
  const [editing, edit] = useState(!source)
  const [target, setTarget] = useState(source?.target || 'РК-1')
  const [deadline, date] = useState(source?.deadline || addDays(t.day, 3))
  const [budgets, setBudgets] = useState(
    source?.days
      .filter((x) => x.date >= t.day)
      .map((x) => x.limit)
      .join(' ') || '10 20 15',
  )
  const [text, setText] = useState(''),
    [hint, setHint] = useState('')
  const create = async (event) => {
    const reply = await act(event)
    if (!reply) return
    setHint(reply.question || '')
    if (reply.state.draft) {
      const v = reply.state.draft
      date(v.deadline)
      setTarget(v.target)
      setBudgets(v.budgets.join(' '))
      edit(false)
    }
  }
  return (
    <section className="page">
      <h1>План занятий</h1>
      {d && !editing && (
        <div className="panel draft">
          <h3>Черновик · проверь даты</h3>
          <Schedule value={d} old={s.plan} />
          <div className="actions">
            <button
              className="primary"
              disabled={busy}
              onClick={() => act({ op: 'accept', base: d.base, draft: d.id })}
            >
              Принять
            </button>
            <button onClick={() => edit(true)}>Изменить</button>
            <button
              onClick={async () => {
                if (await act({ op: 'reject', draft: d.id })) edit(!s.plan)
              }}
            >
              Отмена
            </button>
          </div>
        </div>
      )}
      {(editing || !source) && (
        <div className="panel">
          <h2>Сколько времени есть до контроля?</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              create({
                op: 'draft',
                deadline,
                target,
                topic,
                budgets: budgets
                  .trim()
                  .split(/[\s,;/]+/)
                  .map(Number),
              })
            }}
          >
            <div className="fields">
              <label>
                Цель
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                >
                  {Object.keys(controls).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Дата контроля
                <input
                  type="date"
                  min={addDays(t.day, 1)}
                  required
                  value={deadline}
                  onChange={(e) => date(e.target.value)}
                />
              </label>
            </div>
            <label>
              Сначала потренировать
              <select value={topic} onChange={(e) => choose(e.target.value)}>
                <option value="">По маршруту</option>
                {Object.keys(extraNames).map((k) => (
                  <option key={k} value={k}>
                    {names[k]} · 6 мин
                  </option>
                ))}
              </select>
            </label>
            <label>
              Минуты по дням, начиная с сегодняшнего
              <input
                required
                value={budgets}
                onChange={(e) => setBudgets(e.target.value)}
              />
            </label>
            <small>
              Через пробел. Если день занят, укажи 0. Учтём пройденные уроки и
              ошибки.
            </small>
            <div className="actions">
              <button className="primary" disabled={busy}>
                Составить план
              </button>
              {source && (
                <button type="button" onClick={() => edit(false)}>
                  Назад
                </button>
              )}
            </div>
          </form>
        </div>
      )}
      {s.plan && (
        <div className="panel">
          <h3>Текущий план</h3>
          <Schedule value={s.plan} open={open} />
          {!editing && (
            <button className="link" onClick={() => edit(true)}>
              Изменить расписание
            </button>
          )}
        </div>
      )}
      <div className="panel">
        <h2>Помощник по расписанию</h2>
        <p>
          Напиши, например, «До РК-1 три дня. Сегодня есть 10 минут, завтра 20,
          потом 15».
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            create({ op: 'parse', text })
            setText('')
          }}
        >
          <input
            aria-label="Запрос планировщику"
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Завтра смогу только 5 минут"
          />
          <p role="status">{hint}</p>
          <button className="tag">Предложить план</button>
        </form>
      </div>
    </section>
  )
}
