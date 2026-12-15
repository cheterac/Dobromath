import React, { useState } from 'react'
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flag,
  MessageCircle,
  Minus,
  Pencil,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react'
import { addDays, daysText } from '../shared/study.js'
import { controls, exercises, names, minutes } from '../shared/catalog.js'
import { Select } from './select.jsx'

const dateLabel = (iso, opts = { day: 'numeric', month: 'long' }) =>
  new Date(iso).toLocaleDateString('ru-RU', { timeZone: 'UTC', ...opts })
const monthOf = (iso) => iso.slice(0, 7) + '-01'
const distance = (from, to) => (Date.parse(to) - Date.parse(from)) / 86400000
const cap = (str) => str[0].toUpperCase() + str.slice(1)
const relative = (iso, today) =>
  iso === today
    ? 'Сегодня'
    : iso === addDays(today, 1)
      ? 'Завтра'
      : cap(dateLabel(iso, { weekday: 'long' }))
const sum = (blocks) => blocks.reduce((n, b) => n + b.min, 0)
const completed = (s, b) => !!s.done[b.id]?.includes(b.date)

function Calendar({ today, deadline, days, selected, pick, setup = false, s }) {
  const [month, setMonth] = useState(monthOf(selected))
  const prev = monthOf(addDays(month, -1)),
    next = monthOf(addDays(month, 32))
  const offset = (new Date(month).getUTCDay() + 6) % 7
  const label =
    cap(dateLabel(month, { month: 'long' })) + ' ' + month.slice(0, 4)
  const min = setup ? addDays(today, 1) : days[0]?.date || deadline
  const max = setup ? addDays(today, 365) : deadline
  return (
    <div
      className="calendar"
      role="group"
      aria-label={setup ? 'Дата контроля' : 'Календарь занятий'}
    >
      <div className="monthNav">
        <strong aria-live="polite">{label}</strong>
        <button
          type="button"
          className="roundControl"
          aria-label="Предыдущий месяц"
          disabled={month <= monthOf(min)}
          onClick={() => setMonth(prev)}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className="roundControl"
          aria-label="Следующий месяц"
          disabled={next > max}
          onClick={() => setMonth(next)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="dates">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((v) => (
          <span key={v}>{v}</span>
        ))}
        {Array.from({ length: distance(month, next) }, (_, i) => {
          const date = addDays(month, i),
            day = days.find((d) => d.date === date)
          const active = setup ? !!day?.limit : !!day?.blocks.length
          const done =
            !setup && active && day.blocks.every((b) => completed(s, b))
          const todayFlag = date === today,
            control = date === deadline
          const title = [
            dateLabel(date),
            todayFlag ? 'сегодня' : '',
            control
              ? 'день контроля'
              : active
                ? done
                  ? 'выполнено'
                  : 'занятие'
                : day
                  ? 'отдых'
                  : '',
          ]
            .filter(Boolean)
            .join(', ')
          return (
            <button
              type="button"
              key={date}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={[
                'dayCell',
                active ? 'studyDate' : '',
                control ? 'examDate' : '',
                done ? 'finishedDate' : '',
              ].join(' ')}
              disabled={setup ? date < min || date > max : !day && !control}
              aria-label={title}
              aria-current={todayFlag ? 'date' : undefined}
              aria-pressed={selected === date}
              onClick={() => pick(date)}
            >
              {i + 1}
              {done && <Check size={12} />}
            </button>
          )
        })}
      </div>
      <div className="legend">
        <span>Сегодня</span>
        <span>Занятия</span>
        <span>Контроль</span>
      </div>
    </div>
  )
}

function TimeRow({ day, today, change }) {
  const { date, limit, min } = day
  const [last, remember] = useState(limit || 15)
  const label = relative(date, today)
  const set = (n) => change(Math.max(min, Math.min(240, n)))
  return (
    <div className="timeRow">
      <button
        className="dayToggle"
        type="button"
        aria-label={label + ' · ' + dateLabel(date)}
        aria-pressed={!!limit}
        disabled={!!min}
        onClick={() => {
          if (limit) remember(limit)
          set(limit ? 0 : last)
        }}
      >
        <span>{!!limit && <Check size={15} strokeWidth={3} />}</span>
        <span>
          {label}
          <small>{dateLabel(date)}</small>
        </span>
      </button>
      {limit === 0 ? (
        <button className="restDay" type="button" onClick={() => set(last)}>
          Выходной <RotateCcw size={15} />
        </button>
      ) : (
        <div className="adjustMinutes">
          <button
            type="button"
            className="timeControl"
            disabled={limit <= min}
            aria-label={'Убавить 5 минут, ' + dateLabel(date)}
            onClick={() => set(Number(limit) - 5)}
          >
            <Minus size={16} />
          </button>
          <input
            aria-label={'Минуты, ' + dateLabel(date)}
            type="text"
            inputMode="numeric"
            maxLength={3}
            value={limit}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const v = e.target.value
              if (/^\d{0,3}$/.test(v)) change(v === '' ? '' : Math.min(240, +v))
            }}
            onBlur={() => set(Number(limit))}
          />
          <span>мин</span>
          <button
            type="button"
            className="timeControl"
            disabled={limit >= 240}
            aria-label={'Добавить 5 минут, ' + dateLabel(date)}
            onClick={() => set(Number(limit) + 5)}
          >
            <Plus size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

function Setup({ s, t, busy, create, cancel, source }) {
  const today = t.day
  const [target, setTarget] = useState(source?.target || 'РК-1')
  const [topic, setTopic] = useState(source?.topic || '')
  const [deadline, setDate] = useState(
    source?.deadline > today ? source.deadline : addDays(today, 3),
  )
  const [limits, update] = useState(() =>
    Object.fromEntries((source?.days || []).map((d) => [d.date, d.limit])),
  )
  const [page, setPage] = useState(0)
  const count = distance(today, deadline)
  const days = Array.from({ length: Math.min(count, 31) }, (_, i) => {
    const date = addDays(today, i)
    const min = sum(
      s.plan?.days
        .find((d) => d.date === date)
        ?.blocks.filter((b) => completed(s, b)) || [],
    )
    return {
      date,
      min,
      limit: limits[date] ?? Math.max(min, [10, 20, 15][i] ?? 15),
    }
  })
  const total = days.reduce((a, d) => a + Number(d.limit), 0)
  const valid =
    days.every((d) => d.limit !== '' && d.limit >= d.min) && total > 0
  return (
    <div className="planColumns">
      <section className="panel">
        <h2 className="planStep">
          <span>1</span>Цель и дата
        </h2>
        <label>
          К чему готовишься?
          <Select value={target} onChange={(e) => setTarget(e.target.value)}>
            {Object.keys(controls).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Select>
        </label>
        <p className="planHelp">
          Выбери день контроля в календаре. В этот день занятий не будет.
        </p>
        <Calendar
          {...{ s, today, deadline, days }}
          selected={deadline}
          pick={(date) => {
            setDate(date)
            setPage(0)
          }}
          setup
        />
        <div className="dateStrip" role="status">
          <Flag size={19} />
          <strong>{dateLabel(deadline)}</strong>
          <span>Через {daysText(count)}</span>
        </div>
      </section>
      <section className="panel">
        <h2 className="planStep">
          <span>2</span>Время на занятия
        </h2>
        <p className="planHelp">
          Выбери минуты на каждый день. Сними галочку, если день занят.
        </p>
        {count > 31 && (
          <p className="planNote">
            Составим расписание на ближайший 31 день. Позже можно продлить план.
          </p>
        )}
        <div className="presets">
          <span>На все дни</span>
          {[10, 15, 20, 30].map((n) => (
            <button
              type="button"
              className="quickTime"
              key={n}
              aria-pressed={days.every((d) => d.limit === n)}
              onClick={() =>
                update({
                  ...limits,
                  ...Object.fromEntries(
                    days.map((d) => [d.date, Math.max(d.min, n)]),
                  ),
                })
              }
            >
              {n}
            </button>
          ))}
        </div>
        {days.length > 7 && (
          <div className="monthNav">
            <strong>
              Дни {page + 1}–{Math.min(days.length, page + 7)} из {days.length}
            </strong>
            <button
              className="roundControl"
              type="button"
              disabled={!page}
              aria-label="Предыдущие дни"
              onClick={() => setPage(page - 7)}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              className="roundControl"
              type="button"
              disabled={page + 7 >= days.length}
              aria-label="Следующие дни"
              onClick={() => setPage(page + 7)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        )}
        <div className="dayRows">
          {days.slice(page, page + 7).map((d) => (
            <TimeRow
              day={d}
              today={today}
              key={d.date}
              change={(n) => update({ ...limits, [d.date]: n })}
            />
          ))}
        </div>
        {days[0]?.min > 0 && (
          <small>
            Сегодня уже выполнено на {days[0].min} мин. Это время останется в
            плане.
          </small>
        )}
        <label>
          С какой темы начать?
          <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">Подобрать по прогрессу</option>
            {[...new Set([...exercises, ...(topic ? [topic] : [])])].map(
              (id) => (
                <option key={id} value={id}>
                  {names[id]} · {minutes[id]} мин
                </option>
              ),
            )}
          </Select>
        </label>
        <div className="planTotal" role="status">
          <Clock3 size={18} />
          {total
            ? 'Всего ' +
              total +
              ' мин · ' +
              daysText(days.filter((d) => d.limit).length) +
              ' с занятиями'
            : 'Выбери хотя бы один день'}
        </div>
        <div className="actions">
          <button
            className="primary"
            disabled={busy || !valid}
            onClick={() =>
              create({
                op: 'draft',
                deadline,
                target,
                topic,
                budgets: days.map((d) => d.limit),
              })
            }
          >
            Посмотреть план <ArrowRight size={18} />
          </button>
          {cancel && (
            <button className="tag" onClick={cancel}>
              Назад
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

function Schedule({ value, s, t, open, busy, edit, act, go }) {
  const { days, deadline, target } = value,
    today = t.day,
    draft = !!s.draft
  const [current, select] = useState(
    days.find((d) => d.date === today)?.date ||
      days.find((d) => d.date > today)?.date ||
      deadline,
  )
  const showDay = (date) => {
    select(date)
    if (matchMedia('(max-width:819px)').matches)
      requestAnimationFrame(() =>
        document.querySelector('.agenda')?.scrollIntoView({ block: 'start' }),
      )
  }
  const active = days.find((d) => d.date === current)
  const blocks = active?.blocks || []
  const next = days.find((d) => d.date > current && d.blocks.length)
  const empty = !days.some((d) => d.blocks.length)
  const first = blocks.find((b) => !completed(s, b))
  const change = async (op) => {
    if (await act({ op, draft: value.id, base: value.base }))
      window.scrollTo(0, 0)
  }
  return (
    <div className="planColumns">
      <section className="panel">
        <h2 className="planStep">
          <span>
            <CalendarCheck size={20} />
          </span>
          {draft ? 'Черновик' : 'Текущий план'}
        </h2>
        <div className="dateStrip">
          <Flag size={18} />
          <strong>{target}</strong>
          <span>{dateLabel(deadline)}</span>
        </div>
        <p className="planHelp">
          {draft
            ? 'Проверь занятия по дням. Расписание изменится только после сохранения.'
            : 'Нажми на выделенный день, чтобы посмотреть занятия.'}
        </p>
        <Calendar
          key={monthOf(current)}
          {...{ days, deadline, today, s }}
          selected={current}
          pick={showDay}
        />
        {!draft && (
          <button className="tag editPlan" onClick={edit}>
            <Pencil size={16} />
            {deadline <= today ? 'Составить новый план' : 'Изменить расписание'}
          </button>
        )}
      </section>
      <section className="panel agenda">
        <h2 className="planStep">
          {relative(current, today)}, {dateLabel(current)}
        </h2>
        {current === deadline ? (
          <p>По расписанию контроль «{target}». Занятий на эту дату нет.</p>
        ) : blocks.length ? (
          <>
            <div className="planTotal">
              <Clock3 size={18} />
              {sum(blocks)} мин на занятия · доступно {active.limit} мин
            </div>
            {blocks.map((b, i) => {
              const done = completed(s, b)
              const label = (
                <>
                  <span className="taskOrder">
                    {done ? <Check size={16} /> : i + 1}
                  </span>
                  <span>
                    {b.title}
                    <small>
                      {b.criterion} · {b.min} мин{done ? ' · выполнено' : ''}
                    </small>
                  </span>
                </>
              )
              return draft ? (
                <div className="agendaItem" key={i}>
                  {label}
                </div>
              ) : (
                <button
                  className="agendaItem"
                  key={i}
                  onClick={() => open(b.id)}
                >
                  {label}
                  <ChevronRight size={18} />
                </button>
              )
            })}
            {!draft && first && (
              <button
                className="primary startDay"
                disabled={busy}
                onClick={() => open(first.id)}
              >
                <Play size={17} />
                {current === today
                  ? 'Начать занятие'
                  : 'Потренироваться сегодня'}
              </button>
            )}
            {!draft && current !== today && (
              <small>Если решить сейчас, результат запишется за сегодня.</small>
            )}
            {!draft && !first && <p>Все занятия на этот день выполнены.</p>}
          </>
        ) : (
          <p>
            {active?.limit
              ? 'На этот день заданий нет.'
              : 'Выходной. Занятий нет.'}
          </p>
        )}
        {!draft && !first && next && (
          <button className="tag" onClick={() => showDay(next.date)}>
            К занятиям {dateLabel(next.date)}
            <ArrowRight size={17} />
          </button>
        )}
        {!draft && !first && !next && (
          <button className="tag" onClick={() => go('practice')}>
            Открыть генератор задач
          </button>
        )}
        {value.missing.length > 0 && (
          <div className="planNote">
            В расписание не вошли <b>{value.missing.join(', ')}</b>. Добавь
            время, чтобы включить эти занятия.
          </div>
        )}
        {draft && (
          <div className="actions draftButtons">
            <button
              className="primary"
              disabled={busy || empty}
              onClick={() => change('accept')}
            >
              <Check size={18} />
              Сохранить план
            </button>
            <button className="tag" onClick={edit}>
              <Pencil size={16} />
              Изменить
            </button>
            <button
              className="tag"
              disabled={busy}
              onClick={() => change('reject')}
            >
              Отмена
            </button>
          </div>
        )}
        <h3>Все дни</h3>
        <div className="dayList">
          {days.map((d) => {
            const old = draft && s.plan?.days.find((x) => x.date === d.date)
            return (
              <button
                className="dateRow"
                key={d.date}
                aria-pressed={d.date === current}
                onClick={() => showDay(d.date)}
              >
                <span>
                  {dateLabel(d.date)}
                  <small>
                    {d.blocks.map((b) => b.title).join(' · ') ||
                      (d.limit ? 'Без заданий' : 'Выходной')}
                  </small>
                </span>
                <strong>
                  {old && old.limit !== d.limit ? old.limit + ' → ' : ''}
                  {d.limit} мин
                </strong>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export function Plan(props) {
  const { s, t, act, busy } = props
  const source = s.draft || s.plan
  const [editing, edit] = useState(false)
  const [text, setText] = useState(''),
    [hint, setHint] = useState('')
  const switchMode = (v) => {
    edit(v)
    window.scrollTo(0, 0)
  }
  async function create(event) {
    const reply = await act(event)
    if (!reply) return
    setHint(reply.question || '')
    if (!reply.question && reply.state.draft) {
      switchMode(false)
      setText('')
    }
  }
  return (
    <section className="page planner">
      <h1>План занятий</h1>
      {editing || !source ? (
        <Setup
          key={t.day}
          {...props}
          source={source}
          create={create}
          cancel={source ? () => switchMode(false) : null}
        />
      ) : (
        <Schedule
          {...props}
          key={source.id + !!s.draft}
          value={source}
          edit={() => switchMode(true)}
        />
      )}
      <details className="panel helperPanel">
        <summary>
          <MessageCircle size={20} />
          Составить план по описанию
        </summary>
        <p>
          Например, «До РК-1 три дня. Сегодня есть 10 минут, завтра 20, потом
          15».
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            create({ op: 'parse', text })
          }}
        >
          <input
            required
            aria-label="Запрос планировщику"
            placeholder="Напиши, когда сможешь заниматься"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {hint && <div role="status">{hint}</div>}
          <button className="tag" disabled={busy}>
            Предложить план
          </button>
        </form>
      </details>
    </section>
  )
}
