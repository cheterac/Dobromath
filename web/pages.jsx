import React, { useState } from 'react'
import { native, device, permission } from './platform.js'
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
export function Prep({ s, t, open, go, subject }) {
  const [target, setTarget] = useState(s.plan?.target || 'РК-1')
  const c = controls[target]
  return (
    <section className="page">
      <h1>Подготовка</h1>
      <Library {...{ subject, go, open }} />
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
        <h3>
          {c.lessons.length
            ? 'Тренажёр · только пределы функций'
            : 'Пока только программа. Упражнений нет.'}
        </h3>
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
        {c.lessons.length > 0 && (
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
                  {['РК-1', 'ДЗ', 'Экзамен'].map((v) => (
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
export function Profile({ s, t, act, bot, ai, go, conflicts }) {
  const [code, C] = useState(''),
    [preview, P] = useState(''),
    [name, N] = useState(''),
    [shown, S] = useState(''),
    [link, L] = useState(''),
    [saved, setSaved] = useState(false)
  const [prefs, setPrefs] = useState(s.prefs)
  const field = (k) => ({
    value: prefs[k],
    onChange: (e) => {
      setPrefs({ ...prefs, [k]: e.target.value })
      setSaved(false)
    },
  })
  return (
    <section className="page">
      <h1>{s.name || 'Профиль гостя'}</h1>
      <div className="actions">
        <button className="tag" onClick={() => go('about')}>
          О проекте
        </button>
        <button className="link" onClick={() => go('install')}>
          Как установить на смартфон
        </button>
        <button className="link" onClick={() => go('about')}>
          Режим защиты
        </button>
      </div>
      <div className="panel">
        <h2>Математический анализ · ИУ5</h2>
        <p>
          Серия · {daysText(t.count)}　 Рекорд · {daysText(t.best)}　 Цель ·{' '}
          {t.n}/{t.total}
        </p>
        <b>Самостоятельно</b>
        <p>
          {Object.keys(s.mastered)
            .map((k) => names[k])
            .join(' · ') || 'Пока нет подтверждённых навыков'}
        </p>
        <small>
          {ai ? 'ИИ подключён' : 'Тестовый режим · подсказки урока без ИИ'} ·{' '}
          {bot ? 'Telegram подключён к серверу' : 'Telegram в локальном режиме'}
        </small>
      </div>
      <div className="panel">
        {s.demo ? (
          <>
            <h2>Сохранить попытки</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                if (await act({ op: 'register', name })) P('')
              }}
            >
              <label>
                Имя для нового профиля
                <input
                  required
                  value={name}
                  onChange={(e) => N(e.target.value)}
                  maxLength={40}
                />
              </label>
              <button className="primary">Создать профиль</button>
            </form>
            <h3>Уже есть профиль?</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                const result = await act({ op: 'preview', code })
                if (result) P(result.preview)
              }}
            >
              <label>
                Одноразовый код с другого устройства
                <input
                  required
                  value={code}
                  onChange={(e) => {
                    C(e.target.value)
                    P('')
                  }}
                  inputMode="numeric"
                />
              </label>
              <button className="tag">Проверить код</button>
            </form>
            {preview && (
              <>
                <p>
                  Перенести гостевые попытки ({s.attempts.length}) в профиль «
                  {preview}»? Сохраним его расписание.
                </p>
                <button
                  className="primary"
                  onClick={async () => {
                    const r = await act({ op: 'login', code, confirm: preview })
                    if (r) {
                      setPrefs(r.state.prefs)
                      P('')
                    }
                  }}
                >
                  Объединить и войти
                </button>
              </>
            )}
          </>
        ) : (
          <>
            <h2>Вход на другом устройстве</h2>
            <p>
              Открой профиль на втором устройстве и введи код в течение пяти
              минут. Не сообщай его другим.
            </p>
            <button
              className="primary"
              onClick={async () => S((await act({ op: 'code' }))?.code)}
            >
              {shown || 'Получить код'}
            </button>
            <h3>Telegram</h3>
            {s.linked ? (
              <button
                className="tag"
                onClick={async () => {
                  const r = await act({ op: 'unlink' })
                  if (r) {
                    L('')
                    setPrefs(r.state.prefs)
                  }
                }}
              >
                Отвязать Telegram
              </button>
            ) : (
              <>
                <button
                  className="tag"
                  onClick={async () => {
                    const r = await act({ op: 'telegram' })
                    if (r) L(r.link || '/start ' + r.code)
                  }}
                >
                  Получить ссылку на 5 минут
                </button>
                {link &&
                  (link.startsWith('https') ? (
                    <a href={link}>Подтвердить в Telegram</a>
                  ) : (
                    <p>
                      Локальная команда для теста бота
                      <br />
                      {link}
                    </p>
                  ))}
              </>
            )}
          </>
        )}
      </div>
      <div className="panel">
        <h2>Настройки и напоминания</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (prefs.channel === 'app' && !(await permission()))
              return alert('Разреши уведомления в настройках устройства.')
            if (await act({ op: 'settings', prefs: { ...prefs, device } }))
              setSaved(true)
          }}
        >
          <div className="fields">
            <label>
              Один канал
              <select {...field('channel')}>
                <option value="off">Выключены</option>
                <option value="app">В приложении</option>
                <option value="telegram" disabled={!s.linked}>
                  Telegram
                </option>
              </select>
            </label>
            <label>
              Часовой пояс
              <input required list="zones" {...field('zone')} />
              <datalist id="zones">
                {(
                  Intl.supportedValuesOf?.('timeZone') || ['Europe/Moscow']
                ).map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </datalist>
            </label>
            {['time', 'quietFrom', 'quietTo'].map((k, i) => (
              <label key={k}>
                {['Время', 'Тихие часы с', 'Тихие часы до'][i]}
                <input required type="time" {...field(k)} />
              </label>
            ))}
          </div>
          {['sound', 'reduce'].map((k, i) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={prefs[k]}
                onChange={() => {
                  setPrefs({ ...prefs, [k]: !prefs[k] })
                  setSaved(false)
                }}
              />
              {i ? 'Уменьшить движение' : 'Звук при завершении'}
            </label>
          ))}
          <small>
            {native
              ? 'Приложение планирует уведомление на сегодня при синхронизации.'
              : 'Для уведомлений оставь вкладку открытой.'}{' '}
            В тихие часы и после выполнения цели напоминания отключены.
          </small>
          <button className="primary">Сохранить</button>
          {saved && ' Сохранено'}
        </form>
      </div>
      {conflicts?.length > 0 && (
        <div className="panel">
          <h2>Ответы для сверки</h2>
          {conflicts.map((c) => (
            <p key={c.id}>
              {names[c.lesson]} · {c.value}
            </p>
          ))}
        </div>
      )}
      <div className="panel">
        {s.demo ? (
          <>
            <p>Сброс удалит попытки и план только этого демопрофиля.</p>
            <button
              className="link"
              onClick={async () => {
                if (
                  confirm('Сбросить демопрофиль?') &&
                  (await act({ op: 'reset', confirm: true }))
                )
                  go('home')
              }}
            >
              Сбросить демопрофиль
            </button>
          </>
        ) : (
          <>
            <p>
              Для нового входа понадобится код с авторизованного устройства или
              из настроек привязанного бота. Если это единственная сессия,
              получи код до выхода.
            </p>
            <button
              className="link"
              onClick={async () => {
                if (
                  confirm('Выйти на этом устройстве?') &&
                  (await act({ op: 'logout' }))
                )
                  go('home')
              }}
            >
              Выйти
            </button>
          </>
        )}
      </div>
    </section>
  )
}
