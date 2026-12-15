import React, { useLayoutEffect, useRef } from 'react'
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
const illustrations = {
  area: ['M48 143 L210 30', 'M85 117L85 155H171V57Z'],
  continuity: ['M47 148L141 58H213', 'M141 58V155'],
  order: ['M40 23Q126 273 212 23', 'M40 23C79 184 173 184 212 23'],
  asymptote: ['M49 32C59 193 110 86 220 29', 'M47 151L220 39'],
  series: ['M34 145C144 144 178 107 209 24', 'M37 68Q134 219 210 60'],
  product: ['M38 116C87 20 148 242 217 19', 'M138 152L217 65'],
  chain: ['M32 44Q120 252 215 27', 'M112 156L215 65'],
  hospital: [
    'M21 98C60 30 88 30 126 98S190 166 232 98',
    'M21 98Q130 40 232 98',
  ],
}
export const Art = ({ id }) =>
  illustrations[id] ? (
    <span className="art">
      <svg
        viewBox="0 0 250 186"
        aria-hidden="true"
        fill="none"
        stroke="#191911"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g opacity=".13">
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={
                'M' +
                (25 + 20 * i) +
                ' 15v153' +
                (i < 8 ? 'M22 ' + (15 + 20 * i) + 'h205' : '')
              }
            />
          ))}
        </g>
        <path
          d="M20 155H233l-7 -4m7 4l-7 4M45 169V10l-4 7m4-7l4 7"
          strokeWidth="1.8"
        />
        <path
          d={illustrations[id][1]}
          fill={id === 'area' ? '#fffae8' : 'none'}
          strokeWidth="2.4"
          strokeDasharray="5 6"
        />
        <path d={illustrations[id][0]} strokeWidth="5" />
        <path
          d="M157 22q0 11 11 11-11 0-11 11 0-11-11-11 11 0 11-11"
          stroke="none"
          fill="#fff"
        />
      </svg>
    </span>
  ) : (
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
// Measure actual KaTeX glyphs after layout. Restore the inherited size as
// space becomes available and keep horizontal scrolling for extreme zoom.
function fitMath(box) {
  const block = box.querySelector('.katex-display')
  if (!block || !box.clientWidth) return
  block.style.removeProperty('font-size')
  const available = box.clientWidth - 2
  if (block.scrollWidth <= available + 1) return
  const size = parseFloat(getComputedStyle(box).fontSize)
  const target = Math.max(
    14,
    Math.floor(((size * (available - 5)) / block.scrollWidth) * 10) / 10,
  )
  if (target < size) block.style.fontSize = target + 'px'
}
export function MathText({ tex, inline = false }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (inline) return
    const box = ref.current
    const resize = () => fitMath(box)
    const observer = new ResizeObserver(resize)
    observer.observe(box)
    document.fonts.addEventListener('loadingdone', resize)
    resize()
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', resize)
    }
  }, [tex, inline])
  return (
    <span
      className={inline ? 'answerMath' : 'math'}
      ref={ref}
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(tex, {
          displayMode: !inline,
          throwOnError: false,
          output: 'htmlAndMathml',
          strict: 'ignore',
          trust: false,
          maxExpand: 150,
          maxSize: 5,
        }),
      }}
    />
  )
}
export const AnswerText = ({ text }) => (
  <>
    {text
      .split('$')
      .map((part, i) =>
        i % 2 ? <MathText key={i} tex={part} inline /> : part,
      )}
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
  const rest = !!s.plan && !t.ids.length
  const restTitle =
    s.plan?.deadline === t.day
      ? 'Сегодня контроль'
      : s.plan?.deadline < t.day
        ? 'План завершён'
        : 'Выходной'
  const text = t.all
    ? 'План выполнен'
    : t.skips
      ? t.skips + (t.skips === 1 ? ' урок пропущен' : ' урока пропущено')
      : !t.ids.length
        ? 'Занятий на сегодня нет'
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
          {rest ? (
            <section className="panel goal restGoal">
              <div className="goaltext">
                <strong>{restTitle}</strong>
                <span>Занятий на сегодня нет</span>
              </div>
              <button className="tag" onClick={() => go('plan')}>
                К плану <ChevronRight size={16} />
              </button>
            </section>
          ) : (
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
          )}
          <section className="panel dayplan">
            <div className="row">
              <h2>План на сегодня</h2>
              <small>
                <Clock3 size={16} /> {t.minutes} мин
              </small>
            </div>
            {!t.ids.length ? (
              <>
                <p>Можно отдохнуть или выбрать другое время занятия.</p>
                <button className="primary" onClick={() => go('plan')}>
                  Открыть план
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
