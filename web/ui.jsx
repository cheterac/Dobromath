import React from 'react'
import { infinityIcon, topicArt, lessonFire, hex, banner } from '../tmp/art.js'
import { route, names, signed } from '../shared/catalog.js'
import katex from 'katex'
import {
  ArrowRight,
  ChevronRight,
  Check,
  Clock3,
  Flag,
  Play,
  RotateCcw,
} from 'lucide-react'
export const Raw = ({ html, cls = '' }) => (
  <span className={cls} dangerouslySetInnerHTML={{ __html: html }} />
)
export const Art = ({ id }) => (
  <Raw
    cls="art"
    html={topicArt(id === 'cancel' ? 1 : Math.max(0, route.indexOf(id)))}
  />
)
export const Logo = () => (
  <span className="brand">
    <Raw html={infinityIcon('logo')} />
    Dobromath
  </span>
)
export const Fire = ({ on }) => <Raw html={lessonFire(!!on)} />
export const MathText = ({ tex }) => (
  <Raw
    cls="math"
    html={katex.renderToString(tex, {
      displayMode: true,
      throwOnError: false,
      output: 'htmlAndMathml',
      strict: 'ignore',
      trust: false,
      maxExpand: 150,
      maxSize: 5,
    })}
  />
)
export const AnswerText = ({ text }) => (
  <>
    {text
      .split('$')
      .map((part, i) => (i % 2 ? <MathText key={i} tex={part} /> : part))}
  </>
)
export function MapCard({ s, t, open }) {
  return (
    <section className="map" aria-label="Маршрут">
      {route.map((id, i) => {
        const done = t.passed(id),
          next = id === t.next,
          skip = s.skipped.includes(id),
          left = i % 2 === 1
        const Glyph = done
          ? Check
          : next
            ? Play
            : i === 3
              ? RotateCcw
              : i === 4
                ? Flag
                : null
        return (
          <div key={id} className={'station ' + (left ? 'left' : '')}>
            {i < 4 && (
              <svg
                className="trail"
                preserveAspectRatio="none"
                viewBox="0 0 116 80"
                aria-hidden
              >
                <path
                  d="M0 0C0 40 116 40 116 80"
                  stroke="currentColor"
                  strokeDasharray="5 9"
                  strokeWidth="3"
                  fill="none"
                />
              </svg>
            )}
            {next && <Raw cls="buddy" html={infinityIcon('drawing')} />}
            <button
              className={'node ' + (next ? 'next' : '')}
              onClick={() => open(id, !!done)}
              aria-label={
                names[id] +
                ', урок ' +
                (i + 1) +
                ' из 5, ' +
                (done
                  ? 'пройдено, повторить'
                  : skip
                    ? 'пропущен'
                    : 'можно начать')
              }
            >
              <span className="symbol">
                <svg
                  viewBox="-35 -35 70 70"
                  aria-hidden
                  dangerouslySetInnerHTML={{
                    __html: hex(
                      0,
                      0,
                      next ? 33 : 25,
                      done || next ? '#FFD21F' : '#fff',
                      '#191911',
                      2.5,
                    ),
                  }}
                />
                {Glyph ? (
                  <Glyph size={next ? 23 : 18} />
                ) : (
                  String(i + 1).padStart(2, '0')
                )}
              </span>
              <span>
                {names[id]}
                {skip && <small>Пропущен</small>}
              </span>
            </button>
          </div>
        )
      })}
    </section>
  )
}
export function Progress({ percent, label }) {
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
    >
      <span style={{ width: percent + '%' }} />
    </div>
  )
}
export function Home({ s, t, open, go, skip, daysText }) {
  const n = t.n,
    total = t.total,
    percent = total ? (100 * n) / total : t.all ? 100 : 0
  const next = t.next,
    started = Object.keys(s.runs).length || s.skipped.length || s.exam
  const left = total - n - t.skips
  const text = t.all
    ? 'План выполнен'
    : t.skips
      ? t.skips + (t.skips === 1 ? ' урок пропущен' : ' урока пропущено')
      : !t.ids.length
        ? 'Выбери время занятия'
        : total
          ? 'Ещё ' + left + (left === 1 ? ' урок' : ' урока')
          : 'Дополнительная практика'
  const days = s.plan
    ? Math.round((Date.parse(s.plan.deadline) - Date.parse(t.day)) / 86400000)
    : -1
  const goal = s.plan?.target || 'РК-1'
  return (
    <>
      <section className="hero">
        <div className="heroCopy">
          <div className="eyebrow">
            {days === 0 ? (
              goal + ' сегодня'
            ) : (
              <>
                <span className="wide">Подготовка к </span>
                <span className="mobile">{days > 0 ? 'До ' : ''}</span>
                {goal}
                {days > 0
                  ? ' · ' + daysText(days)
                  : !s.plan && (
                      <button className="date" onClick={() => go('plan')}>
                        Выбрать дату
                      </button>
                    )}
              </>
            )}
          </div>
          <h1>
            {next && !route.includes(next) ? (
              names[next]
            ) : (
              <>
                Пределы<span className="wide"> функций</span>
              </>
            )}
          </h1>
          <div className="actions">
            <button
              className="primary black"
              onClick={() =>
                open(next || s.skipped[0] || 'sub', !next && !s.skipped.length)
              }
            >
              {next
                ? started
                  ? 'Продолжить'
                  : 'Начать'
                : s.skipped.length
                  ? 'Вернуться'
                  : 'Повторить'}
              <ArrowRight size={19} />
            </button>
            {next && next !== 'exam' && (
              <button className="skip" onClick={() => skip(next)}>
                Я знаю!
              </button>
            )}
          </div>
        </div>
        <Raw cls="plot" html={banner} />
      </section>
      <div className="homeGrid">
        <MapCard {...{ s, t, open }} />
        <div className="daily">
          <section className="panel goal">
            <div className="ring">
              <svg viewBox="0 0 88 88" aria-hidden>
                <circle
                  r="38"
                  cx="44"
                  cy="44"
                  fill="none"
                  stroke="#fcf7e3"
                  strokeWidth="7"
                />
                {percent > 0 && (
                  <circle
                    r="38"
                    cx="44"
                    cy="44"
                    fill="none"
                    stroke="#ffd21f"
                    strokeWidth="7"
                    strokeLinecap="round"
                    pathLength="100"
                    strokeDasharray={percent + ' 100'}
                    transform="rotate(-90 44 44)"
                  />
                )}
              </svg>
              <b>
                {n}/{total}
              </b>
            </div>
            <div
              className={
                'goaltext ' +
                (t.skips || t.all || !t.ids.length ? 'withNote' : '')
              }
            >
              <strong>Цель дня</strong>
              <span>{text}</span>
            </div>
            <b className="mobile">
              {n} из {total}
            </b>
            <Progress
              percent={percent}
              label={'Цель дня, ' + n + ' из ' + total + ' уроков'}
            />
          </section>
          <section className="panel dayplan">
            <div className="row">
              <h2>План на сегодня</h2>
              <small>
                <Clock3 size={16} /> {t.minutes} мин
              </small>
            </div>
            {!t.ids.length ? (
              <>
                <p>Выбери, сколько минут есть сегодня.</p>
                <button className="primary" onClick={() => go('plan')}>
                  Составить план
                </button>
              </>
            ) : (
              t.ids.map((id) => (
                <button key={id} onClick={() => open(id)} className="planItem">
                  <Fire on={t.passed(id)} />
                  <b>{names[id]}</b>
                  {t.passed(id) ? (
                    <Check size={18} />
                  ) : s.skipped.includes(id) ? (
                    <small>Пропущен</small>
                  ) : (
                    <ChevronRight size={18} />
                  )}
                </button>
              ))
            )}
          </section>
        </div>
      </div>
    </>
  )
}
