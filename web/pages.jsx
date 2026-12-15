import React, { useState } from 'react'
export { Profile } from './profile.jsx'
import { Library } from './library.jsx'
export { Plan } from './plan.jsx'
import { Graph } from './graph.jsx'
import { names, controls, minutes } from '../shared/catalog.js'
import { recommend, errors } from '../shared/study.js'
import { Check, X, Circle } from 'lucide-react'
import { MathText, Art } from './ui.jsx'
const fmt = (d) =>
  new Date(d + 'T12:00Z').toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
function LessonStatus({ s, id }) {
  const done = !!s.done[id]?.length
  const skipped = !done && s.skipped.includes(id)
  const Icon = done ? Check : skipped ? Circle : X
  const text = done ? 'Выполнено' : skipped ? 'Пропущено' : 'Не выполнено'
  return (
    <span
      className={
        'lessonState ' + (done ? 'complete' : skipped ? 'skipped' : 'todo')
      }
      role="img"
      aria-label={text}
      title={text}
    >
      <Icon size={19} strokeWidth={skipped ? 2.3 : 3} />
    </span>
  )
}
export function Prep({ s, open, go }) {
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
        <h3>Тренировки</h3>
        {c.lessons.map((id) => (
          <button key={id} className="lessonRow" onClick={() => open(id)}>
            <Art id={id} />
            <span>
              <b>{names[id]}</b>
              <small>
                2 задачи · {minutes[id]} мин ·{' '}
                {s.done[id]?.length
                  ? 'пройдено'
                  : s.skipped.includes(id)
                    ? 'пропущено'
                    : 'не выполнено'}
              </small>
            </span>
            <LessonStatus s={s} id={id} />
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
                <span>
                  <strong>
                    {names[a.skill] || 'Билет · ' + a.lesson.toUpperCase()}
                  </strong>{' '}
                  · {a.status}
                </span>
              </summary>
              {a.prompt && <p>{a.prompt}</p>}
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
