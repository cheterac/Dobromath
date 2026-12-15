import React, { useEffect, useState, useMemo } from 'react'
import { ranges, initial, model, num } from '../shared/models.js'
import { MathText } from './ui.jsx'
const colors = ['#a03e24', '#005c64', '#544598']
function Plot({ g, u, onMove }) {
  const { fn, minX, maxX, holes, labels } = g
  const rows = Array.from(
    { length: 401 },
    (_, i) => minX + ((maxX - minX) * i) / 400,
  )
  const all = rows.flatMap(fn).filter(Number.isFinite)
  const lo = Math.min(0, ...all) - 0.4,
    hi = Math.max(0, ...all) + 0.4
  const X = (x) => 50 + ((x - minX) * 466) / (maxX - minX),
    Y = (y) => 248 - ((y - lo) * 210) / (hi - lo)
  const ticks = Array.from({ length: 6 }, (_, i) => i / 5)
  const sample = g.values(u)
  return (
    <>
      <svg
        className="chart"
        viewBox="0 0 560 292"
        role="img"
        aria-label={
          labels.join(' и ') + '. Под графиком есть таблица значений.'
        }
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          onMove(
            minX +
              (maxX - minX) *
                Math.min(
                  1,
                  Math.max(
                    0,
                    (((e.clientX - rect.x) * 560) / rect.width - 50) / 466,
                  ),
                ),
          )
        }}
      >
        {ticks.map((t) => (
          <g key={t} stroke="#19191126">
            <path
              d={
                'M' + (50 + t * 466) + ' 38V248 M50 ' + (248 - 210 * t) + 'H516'
              }
            />
            <g stroke="none" fill="#595954">
              <text x={50 + t * 466} y="272" textAnchor="middle">
                {num(+((maxX - minX) * t + minX).toFixed(2))}
              </text>
              <text x="44" y={253 - t * 210} textAnchor="end">
                {num(+((hi - lo) * t + lo).toFixed(1))}
              </text>
            </g>
          </g>
        ))}
        <path
          d={'M50 ' + Y(0) + 'H535 M' + X(0) + ' 248V22'}
          stroke="#191911"
          strokeWidth="1.7"
        />
        <text x="16" y="21">
          {g.unit}
        </text>
        <text x="550" y="288" textAnchor="end">
          {g.axis}
        </text>
        {g.shade &&
          rows
            .filter((t) => t <= u)
            .map((t) => (
              <path
                key={t}
                d={'M' + X(t) + ' ' + Y(0) + 'V' + Y(fn(t)[1])}
                strokeWidth="1.4"
                stroke={fn(t)[1] < 0 ? '#f3a5a1' : '#ffe582'}
              />
            ))}
        {labels.map((v, i) => {
          let move = true
          return (
            <g key={i} stroke={colors[i]} strokeWidth="3" fill="none">
              <path
                strokeDasharray={i === 0 ? '9 5' : i === 2 ? '3 3' : ''}
                d={rows
                  .map((t) => {
                    const y = fn(t)[i]
                    if (y == null) {
                      move = true
                      return ''
                    }
                    const cut =
                      holes.some(
                        (h) => t >= h && t - (maxX - minX) / 400 < h,
                      ) ||
                      (i === 2 && g.axis === 'x' && t === 0)
                    const point = (move || cut ? 'M' : 'L') + X(t) + ' ' + Y(y)
                    move = false
                    return point
                  })
                  .join(' ')}
              />
              {holes
                .concat(i === 2 && g.formula.includes('sin') ? [0] : [])
                .map((h) => (
                  <g key={h}>
                    <circle cx={X(h)} cy={Y(fn(h)[i])} r="6" fill="white" />
                    <text
                      fill={colors[i]}
                      stroke="none"
                      x={X(h) + 10}
                      y={Y(fn(h)[i]) - 9}
                    >
                      ({num(h)}, {num(fn(h)[i])})
                    </text>
                  </g>
                ))}
              {sample[i] != null && (
                <circle cx={X(u)} cy={Y(sample[i])} r="4.5" fill={colors[i]} />
              )}
            </g>
          )
        })}
        <path
          d={'M' + X(u) + ' 32V248'}
          stroke="#191911"
          strokeDasharray="3 4"
        />
      </svg>
      <div className="legend">
        {labels.map((l, i) => (
          <b key={i} style={{ color: colors[i] }}>
            {['┄', '━', '⋯'][i]} {l} · {num(sample[i])}
          </b>
        ))}
      </div>
      <details>
        <summary>Таблица значений</summary>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>{g.axis}</th>
                {labels.map((l) => (
                  <th key={l}>{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ...new Set([
                  ...ticks.map((t) => t * (maxX - minX) + minX),
                  ...holes,
                  u,
                ]),
              ]
                .sort((a, b) => a - b)
                .map((t) => (
                  <tr key={t}>
                    <td>{num(t)}</td>
                    {g.values(t).map((v, i) => (
                      <td key={i}>{num(v)}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  )
}
export function Graph({ id, start, onSave }) {
  const [p, set] = useState({ ...initial(id), ...start }),
    [play, toggle] = useState(false),
    [typing, T] = useState({})
  const g = useMemo(() => model(id, p), [id, p]),
    limit = g.body?.end ?? g.maxX
  function change(key, n) {
    const [, , lo, hi] = ranges[id].find((r) => r[0] === key)
    if (!Number.isFinite(n)) return
    const next = { ...p, [key]: Math.min(hi, Math.max(lo, +n.toFixed(5))) }
    if (key === 'a' && id === 'square') next.u = +(next.a - 0.1).toFixed(3)
    if (key !== 'u' && id === 'loop') next.u = 0
    if (id === 'loop' && key === 'u') next.u = Math.min(next.u, limit)
    set(next)
  }
  useEffect(() => {
    if (!play) return
    if (p.u >= limit - 1e-5) {
      toggle(false)
      return
    }
    const timer = setTimeout(() => change('u', Math.min(limit, p.u + 0.04)), 40)
    return () => clearTimeout(timer)
  }, [p, play])
  const values = g.fn(p.u)
  return (
    <section className="graph">
      <MathText tex={g.formula} />
      {id === 'loop' && (
        <svg viewBox="0 0 360 160" className="scene">
          <circle
            cx="180"
            cy="80"
            r="68"
            fill="none"
            stroke="#191911"
            strokeWidth="4"
          />
          <path
            stroke="#a03e24"
            strokeDasharray="5 5"
            d="M92 12H269M92 148H269"
          />
          <circle
            cx={180 + 68 * Math.sin(g.body.at(p.u))}
            cy={80 + 68 * Math.cos(g.body.at(p.u))}
            r="9"
            stroke="#191911"
            fill="#ffd21f"
          />
          <text x="267" y="26">
            2R
          </text>
          <text x="272" y="146">
            0
          </text>
        </svg>
      )}
      {['spring', 'motion'].includes(id) && (
        <svg className="scene" viewBox="0 0 500 92">
          {values.map((v, i) => {
            const end = 250 + (id === 'spring' ? 96 : 2.55) * v
            return (
              <g key={i} transform={'translate(0 ' + (24 + 42 * i) + ')'}>
                <path
                  stroke={colors[i]}
                  strokeWidth="2"
                  fill="none"
                  d={
                    id === 'spring'
                      ? 'M12 0' +
                        Array.from(
                          { length: 26 },
                          (_, j) =>
                            'L' +
                            (12 + ((end - 12) * (j + 1)) / 26) +
                            ' ' +
                            (j % 2 ? 7 : -7),
                        ).join('')
                      : 'M20 0H480'
                  }
                />
                <circle cx={end} cy="0" r="12" fill={colors[i]} />
              </g>
            )
          })}
        </svg>
      )}
      <Plot g={g} u={p.u} onMove={(n) => change('u', n)} />
      {g.extra && (
        <Plot
          g={{ ...g, ...g.extra, values: g.extra.fn }}
          u={p.u}
          onMove={(n) => change('u', n)}
        />
      )}
      <p>{g.detail}</p>
      {ranges[id].map(([key, title, lo, hi, step]) => (
        <label key={key} className="slider">
          {title}
          <input
            type="range"
            min={id === 'square' && key === 'u' ? p.a - 3 : lo}
            max={id === 'square' && key === 'u' ? p.a + 3 : hi}
            step={step}
            value={p[key]}
            onChange={(e) => change(key, +e.target.value)}
          />
          <input
            aria-label={title + ' числом'}
            type="number"
            step={step}
            min={lo}
            max={hi}
            value={typing[key] ?? p[key]}
            onBlur={() => T({})}
            onChange={(e) => {
              T({ [key]: e.target.value })
              if (Number.isFinite(e.target.valueAsNumber))
                change(key, e.target.valueAsNumber)
            }}
          />
        </label>
      ))}
      <div className="actions">
        {g.time && (
          <>
            <button
              className="tag"
              onClick={() => {
                if (p.u >= limit) change('u', 0)
                toggle(!play)
              }}
            >
              {play ? 'Пауза' : 'Пуск'}
            </button>
            <button
              onClick={() => {
                toggle(false)
                change('u', p.u + 0.1)
              }}
            >
              Шаг +0,1 с
            </button>
          </>
        )}
        <button
          onClick={() => {
            set(initial(id))
            toggle(false)
          }}
        >
          Сбросить
        </button>
        {onSave && (
          <button className="link" onClick={() => onSave(p)}>
            Сохранить в тетрадь
          </button>
        )}
      </div>
    </section>
  )
}
