import { Select } from './select.jsx'
import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  MessageCircle,
  X,
  Delete,
} from 'lucide-react'
import { Graph } from './graph.jsx'
import { ranges } from '../shared/models.js'
import { names, route, signed } from '../shared/catalog.js'
import {
  addDays,
  todayOf,
  current,
  envelope,
  recommend,
  tutor,
} from '../shared/study.js'
import { MathText, Progress, Fire, Art, AnswerText } from './ui.jsx'
const tomorrow = (s) => addDays(todayOf(s), 1)
export function Done({ id, s, go, open, act }) {
  const r = s.runs[id],
    exam = id === 'exam',
    pass = !exam || s.exam.passed
  return (
    <section className="panel final">
      <Art id={id} />
      <div className="row">
        <Fire on={pass} />
        {pass ? 'Урок пройден' : 'Контроль сдан'}
      </div>
      <h1>{names[id]}</h1>
      {!exam ? (
        <p>
          {r.result === 'Не существует'
            ? 'Предел не существует'
            : 'Ответ ' + signed(r.result)}
          . Задача решена самостоятельно.
        </p>
      ) : (
        s.exam.report.map((r, i) => (
          <div className="report" key={i}>
            <b>
              {i + 1}. Первая попытка {r.first ? 'верна' : 'неверна'} · итог{' '}
              {r.final ? 'верный' : 'неверный'}
            </b>
            <MathText tex={s.exam.questions[i].tex} />
            {r.solution.map((l) => (
              <MathText key={l} tex={l} />
            ))}
          </div>
        ))
      )}
      {!exam && <strong>Навык подтверждён · {names[r.skill]}</strong>}
      <button className="primary" onClick={() => go('home')}>
        К маршруту <ArrowRight size={19} />
      </button>
      <div className="actions">
        <button onClick={() => open(id, true)}>Ещё вариант</button>
        {!exam && (
          <button onClick={() => go('practice/' + r.skill)}>
            Выбрать вариант
          </button>
        )}
        <button onClick={() => go('notes')}>Тетрадь ошибок</button>
        <button onClick={() => go('about')}>QR-код</button>
      </div>
      {!exam && (
        <p>
          {new Date(Date.parse(tomorrow(s))).toLocaleDateString('ru-RU')}{' '}
          повтори «{names[recommend(s).skill]}».{' '}
          <button className="link" onClick={() => go('plan')}>
            Добавить в план
          </button>
        </p>
      )}
    </section>
  )
}
function Pad({ insert, decimal }) {
  return (
    <div className="pad">
      {[
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '−',
        '0',
        '⌫',
        ...(decimal ? [','] : []),
      ].map((k) => (
        <button
          type="button"
          aria-label={k === '⌫' ? 'Удалить символ' : k}
          onMouseDown={(e) => e.preventDefault()}
          key={k}
          onClick={() => insert(k)}
        >
          {k === '⌫' ? <Delete size={19} /> : k}
        </button>
      ))}
    </div>
  )
}
export function Lesson(props) {
  const { id, s, t, open, go, skip, act, busy, offline } = props
  const exam = id === 'exam',
    x = s.exam,
    r = s.runs[id]
  const [index, setIndex] = useState(x?.index || 0)
  const q = exam
    ? x?.questions[index]
    : r && !r.finished
      ? current(r, id).q
      : null
  const step = q && !exam ? current(r, id).step : null
  const key = 'input.' + (exam ? x?.id + index : q?.id)
  const [val, setVal] = useState(''),
    [note, setNote] = useState(''),
    [bad, setBad] = useState(false),
    [choice, setChoice] = useState(null)
  const [panel, setPanel] = useState(
      r?.guided && !r?.finished && r?.help ? 'hint' : '',
    ),
    [question, setQuestion] = useState(''),
    [reply, setReply] = useState(null)
  const input = useRef(),
    cursor = useRef([0, 0]),
    goal = useRef()
  const set = (v) => {
    localStorage.setItem(key, v)
    setVal(v)
  }
  const focus = () =>
    requestAnimationFrame(() => {
      const el = input.current
      if (el) {
        el.focus({ preventScroll: true })
        el.setSelectionRange(...cursor.current)
      }
    })
  useEffect(() => {
    const v =
      localStorage.getItem(key) ??
      (exam ? x?.answers[index].at(-1)?.value : '') ??
      ''
    setVal(v)
    cursor.current = [v.length, v.length]
    setPanel('')
    setReply(null)
    setChoice(null)
    setBad(false)
    if (!exam && window.innerWidth > 767) focus()
  }, [key])
  if (exam ? x?.report : r?.finished) return <Done {...props} />
  if (!q) return <p>Открываем урок…</p>
  const stage = exam ? index : r.stage
  const close = async () => {
    if (panel === 'hint' && step && r.index === 0 && q.skill !== 'cancel')
      await act(envelope(s, id, 'direct'))
    setPanel('')
    focus()
  }
  async function hint() {
    if (panel === 'hint') return close()
    const result = await act(envelope(s, id, 'hint'))
    if (result) setPanel('hint')
  }
  async function ask(text) {
    if (!text.trim()) return
    const backup = tutor(s, id, text, val)
    const result = await act({ ...envelope(s, id, 'ask'), text, input: val })
    if (result) {
      setReply(result.reply || { ...backup, mode: 'Подсказка урока' })
      setQuestion('')
    }
  }
  async function submit(v) {
    if (busy) return
    const e = exam
      ? {
          op: 'examSave',
          lesson: id,
          task: x.id,
          version: 1,
          index,
          value: v,
          id: crypto.randomUUID(),
          time: Date.now(),
        }
      : envelope(s, id, 'attempt', v)
    const result = await act(e)
    if (!result) return
    const error = result.format || result.wrong
    setBad(!!error)
    setNote(error || result.correct || '')
    if (step) setChoice(error ? v : null)
    if (error) {
      if (!step) focus()
      return
    }
    if (!step) {
      localStorage.removeItem(key)
      setPanel('')
      setReply(null)
      if (exam) setIndex(1 - index)
    } else if (!current(result.state.runs[id], id).step) focus()
    if (result.finished && s.prefs.sound && window.AudioContext) {
      const ctx = new AudioContext(),
        osc = ctx.createOscillator(),
        gain = ctx.createGain()
      gain.gain.value = 0.04
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.14)
      osc.onended = () => ctx.close()
    }
  }
  function insert(k) {
    const [a, b] = cursor.current,
      i = k === '⌫' && a === b ? Math.max(0, a - 1) : a,
      c = k === '⌫' ? '' : k
    set(val.slice(0, i) + c + val.slice(b))
    cursor.current = [i + c.length, i + c.length]
    focus()
  }
  const errorRow = s.attempts.findLast(
    (a) => a.task === q.id && !a.ok && a.params,
  )
  const graph = panel === 'graph'
  const chat = panel === 'chat'
  const help = panel && !graph && (
    <aside className="panel help">
      <div className="row">
        <h2>{chat ? 'Помощник' : 'Первый шаг'}</h2>
        <button aria-label="Закрыть помощь" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {chat ? (
        <>
          {!props.ai || offline ? (
            <small>ИИ недоступен. Сейчас доступна подсказка из урока.</small>
          ) : (
            <small>
              Можно спросить о текущем шаге или другой теме матанализа.
            </small>
          )}
          {reply && (
            <div role="status">
              <b>{reply.mode}</b>
              <p>
                <AnswerText text={reply.text} />
              </p>
              {reply.lines.map((l) => (
                <MathText key={l} tex={l} />
              ))}
              {reply.source && <small>Задание · {reply.source}</small>}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              ask(question)
            }}
          >
            <label>
              Вопрос по матанализу
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Почему здесь минус?"
                maxLength={1000}
              />
            </label>
            <button className="primary" disabled={busy || !question.trim()}>
              Спросить
            </button>
          </form>
          {['Объяснить проще', 'Похожий пример', 'Показать разбор'].map((v) => (
            <button key={v} onClick={() => ask(v)}>
              {v}
            </button>
          ))}
        </>
      ) : (
        <>
          <p>{step?.tip || q.tip}</p>
          {step?.id === 'factor' && <MathText tex="a^2-b^2=(a-b)(a+b)" />}
          {step?.id === 'reduce' && (
            <>
              <MathText tex={q.solution[1].split('=')[0]} />
              <p>{step.rule}</p>
            </>
          )}
          {step?.id === 'sign' && (
            <MathText tex={q.solution[1].split('=')[0]} />
          )}
          {!q.family && q.skill === 'square' && r.index === 3 && (
            <MathText tex={q.solution[1]} />
          )}
          <small>{q.source}</small>
        </>
      )}
      <button className="link" onClick={close}>
        К задаче
      </button>
    </aside>
  )
  return (
    <>
      <div className="back">
        <button onClick={() => go(r?.variantId ? 'practice/' + id : 'home')}>
          <ArrowLeft size={20} />
          <span className="wide">
            {r?.variantId ? 'К вариантам' : 'К маршруту'}
          </span>
          <span className="mobile">
            {r?.variantId ? 'Варианты' : q.prompt ? 'Назад' : 'Пределы'}
          </span>
        </button>
        <Progress
          percent={((stage + 1) * 100) / 3}
          label={'Ход урока, шаг ' + (stage + 1) + ' из 3'}
        />
        <b>{stage + 1} из 3</b>
      </div>
      <div className="lessonGrid">
        <section className="task panel">
          <div
            className={
              'condition ' +
              (q.tex.includes('sqrt') || q.tex.length > 42 ? 'roots' : '')
            }
          >
            <Art id={id} />
            <div className="question">
              <div className="pick">
                <Select
                  aria-label="Тема урока"
                  value={id}
                  onChange={(e) => open(e.target.value)}
                >
                  {Object.keys(names).map((v) => (
                    <option key={v} value={v}>
                      {names[v]}
                      {t.passed(v) ? ' ✓' : ''}
                    </option>
                  ))}
                </Select>
                {!exam && id !== 'cancel' && !t.passed(id) && (
                  <button className="skip" onClick={() => skip(id)}>
                    Я знаю!
                  </button>
                )}
              </div>
              <h1 className={q.prompt ? 'prompt' : ''} ref={goal}>
                {q.prompt ||
                  (exam
                    ? 'Задача ' + (index + 1)
                    : stage
                      ? 'Реши самостоятельно'
                      : 'Вычисли предел')}
              </h1>
              <MathText tex={q.tex} />
            </div>
          </div>
          {exam && (
            <div className="examnav actions">
              {x.questions.map((_, i) => (
                <button
                  key={i}
                  className={index === i ? 'tag active' : 'tag'}
                  onClick={() => {
                    setIndex(i)
                    setNote('')
                  }}
                >
                  Задача {i + 1} {x.answers[i].length ? '✓' : ''}
                </button>
              ))}
            </div>
          )}
          <div className="answer">
            {step ? (
              <>
                <b>{step.label}</b>
                <div className="choices">
                  {step.options.map((v, i) => (
                    <button
                      key={v}
                      className={choice === i ? 'invalid' : ''}
                      disabled={busy}
                      onClick={() => submit(i)}
                    >
                      <MathText tex={v} />
                    </button>
                  ))}
                </div>
                {choice === 1 && step.id === 'factor' && (
                  <>
                    <p>Свободный член стал положительным.</p>
                    <MathText
                      tex={
                        step.options[1] +
                        '=x^2\\underline{' +
                        (q.a > 0 ? '-' : '+') +
                        Math.abs(2 * q.a) +
                        'x}+' +
                        q.a * q.a
                      }
                    />
                  </>
                )}
              </>
            ) : q.outcomes ? (
              <div
                className="outcomeChoices"
                role="group"
                aria-label="Значение предела"
              >
                {q.outcomes.map((option) => (
                  <button
                    className="tag"
                    key={option.label}
                    disabled={busy}
                    onClick={() => submit(option.label)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  submit(val)
                }}
              >
                <label>
                  Твой ответ
                  <input
                    ref={input}
                    placeholder="Введи число"
                    inputMode="none"
                    autoComplete="off"
                    maxLength={64}
                    aria-describedby="feedback"
                    aria-invalid={bad}
                    onSelect={(e) =>
                      (cursor.current = [
                        e.target.selectionStart,
                        e.target.selectionEnd,
                      ])
                    }
                    value={val}
                    onChange={(e) => {
                      set(e.target.value)
                      cursor.current = [
                        e.target.selectionStart,
                        e.target.selectionEnd,
                      ]
                      setNote('')
                      setBad(false)
                    }}
                  />
                </label>
                <button className="primary" disabled={busy}>
                  {busy ? 'Проверяем…' : exam ? 'Сохранить' : 'Проверить'}
                  <ArrowRight size={18} />
                </button>
              </form>
            )}
            <div
              role="status"
              id="feedback"
              className={bad ? 'error' : 'success'}
            >
              {note}
              {bad &&
                stage === 1 &&
                !exam &&
                t.day &&
                s.dates.includes(t.day) &&
                ' Сегодня ты уже занимался.'}
            </div>
          </div>
          {!exam ? (
            <div className="helpbuttons actions">
              <button aria-expanded={panel === 'hint'} onClick={hint}>
                <Lightbulb size={21} />
                {panel === 'hint'
                  ? 'Скрыть подсказку'
                  : step
                    ? 'Подсказка'
                    : 'Не знаю, с чего начать'}
              </button>
              <button
                aria-expanded={chat}
                onClick={() => (chat ? close() : setPanel('chat'))}
              >
                <MessageCircle size={19} />
                Спросить
              </button>
            </div>
          ) : (
            <div className="examfooter">
              <p>2 задачи · ориентир 10 мин. Разбор после сдачи.</p>
              <button
                className="primary"
                disabled={busy || !x.answers.every((a) => a.length)}
                onClick={() =>
                  act({
                    op: 'submit',
                    lesson: 'exam',
                    task: x.id,
                    version: 1,
                    id: crypto.randomUUID(),
                    time: Date.now(),
                  })
                }
              >
                Сдать мини-РК
              </button>
            </div>
          )}
          {!step && !panel && !q.outcomes && (
            <Pad insert={insert} decimal={!!q.prompt} />
          )}
        </section>
        <div className="lessonSide">
          {help || (
            <div className="picture">
              <Art id={id} />
            </div>
          )}
          <section className="panel stages">
            <h2>Ход урока</h2>
            {(exam
              ? ['Задача 1', 'Задача 2', 'Разбор']
              : [
                  q.prompt ? 'Разобрать пример' : 'Вычислить предел',
                  'Решить самому',
                  'Итоги',
                ]
            ).map((v, i) => (
              <div key={i}>
                <b className={stage === i ? 'active' : ''}>
                  {(exam ? x.answers[i]?.length : i < stage) ? (
                    <Check size={18} />
                  ) : (
                    i + 1
                  )}
                </b>
                {v}
              </div>
            ))}
          </section>
        </div>
      </div>
      {!exam && ranges[q.skill] && (
        <div className="under">
          <div className="actions">
            <button
              className="tag"
              onClick={async () => {
                if (!graph) await act(envelope(s, id, 'support'))
                setPanel(graph ? '' : 'graph')
                if (!graph)
                  requestAnimationFrame(() =>
                    document
                      .querySelector('.graph')
                      ?.scrollIntoView({ block: 'center' }),
                  )
              }}
            >
              {graph
                ? 'Скрыть график'
                : q.family
                  ? 'График базового примера'
                  : 'Сравнить на графике'}
            </button>
            <button
              className="link"
              onClick={async () => {
                await act(envelope(s, id, 'support'))
                go('theory/' + q.skill)
              }}
            >
              Теория
            </button>
            <button className="link" onClick={() => go('case/' + q.skill)}>
              Найди ошибку
            </button>
          </div>
          {graph && (
            <div className="panel">
              {(q.family || q.skill !== 'square') && (
                <small>Сравнение на базовом примере темы</small>
              )}
              <Graph
                id={q.skill}
                start={
                  errorRow?.params ||
                  (!q.family && q.skill === 'square'
                    ? { a: q.a, u: q.a - 0.1 }
                    : undefined)
                }
                onSave={
                  errorRow
                    ? async (p) => {
                        await act({
                          ...envelope(s, id, 'graph', p),
                          task: errorRow.id,
                        })
                        setPanel('')
                      }
                    : null
                }
              />
            </div>
          )}
        </div>
      )}
      {id === 'square' && (
        <button className="extra link" onClick={() => open('cancel')}>
          Дополнительная практика · Сколько множителей можно сократить?
        </button>
      )}
    </>
  )
}
