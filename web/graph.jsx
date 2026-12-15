import React, { useState, useMemo, useRef } from 'react'
import { Expand, X } from 'lucide-react'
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
        viewBox="-32 0 608 305"
        role="img"
        aria-label={
          labels.join(' и ') + '. Под графиком есть таблица значений.'
        }
        onPointerDown={(e) => {
          const transform = e.currentTarget.getScreenCTM()
          if (!transform) return
          const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
            transform.inverse(),
          )
          onMove(
            minX +
              (maxX - minX) * Math.min(1, Math.max(0, (point.x - 50) / 466)),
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
          d={
            'M50 ' +
            Y(0) +
            'H535' +
            (minX <= 0 && maxX >= 0 ? ' M' + X(0) + ' 248V22' : '')
          }
          stroke="#191911"
          strokeWidth="1.7"
        />
        <text x="16" y="21">
          {g.unit}
        </text>
        <text x="562" y="298" textAnchor="end">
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
                className="curve"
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
                      (g.jump != null &&
                        t >= g.jump &&
                        t - (maxX - minX) / 400 < g.jump &&
                        i === 0)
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
                    <circle
                      className="hole"
                      cx={X(h)}
                      cy={Y(fn(h)[i])}
                      r="6"
                      fill="white"
                    />
                    <text
                      fill={colors[i]}
                      stroke="none"
                      className="pointLabel"
                      textAnchor={X(h) > 330 ? 'end' : 'start'}
                      x={X(h) + (X(h) > 330 ? -12 : 12)}
                      y={
                        Y(fn(h)[i]) + (i === 0 && Y(fn(h)[i]) < 226 ? 22 : -12)
                      }
                    >
                      ({num(h)}, {num(fn(h)[i])})
                    </text>
                  </g>
                ))}
              {g.jump != null && i === 0 && (
                <circle
                  className="point"
                  cx={X(g.jump)}
                  cy={Y(fn(g.jump)[i])}
                  r={5}
                  fill={colors[i]}
                />
              )}
              {sample[i] != null && (
                <circle
                  className="point"
                  cx={X(u)}
                  cy={Y(sample[i])}
                  r="4.5"
                  fill={colors[i]}
                />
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
      <div className="chartLegend">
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
    [typing, T] = useState({})
  const g = useMemo(() => model(id, p), [id, p])
  function change(key, n) {
    const [, , lo, hi] = ranges[id].find((r) => r[0] === key)
    if (!Number.isFinite(n)) return
    const next = { ...p, [key]: Math.min(hi, Math.max(lo, +n.toFixed(5))) }
    if (key === 'a' && id === 'square') next.u = +(next.a - 0.1).toFixed(3)
    set(next)
  }
  const dialog = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const sliders = ranges[id].map(([key, title, lo, hi, step]) => (
    <label key={key} className="slider">
      {title}
      <input
        type="range"
        min={
          id === 'square' && key === 'u'
            ? Math.min(p.u, Math.max(lo, p.a - 3))
            : lo
        }
        max={
          id === 'square' && key === 'u'
            ? Math.max(p.u, Math.min(hi, p.a + 3))
            : hi
        }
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
  ))
  const plot = <Plot g={g} u={p.u} onMove={(n) => change('u', n)} />
  return (
    <section className="graph">
      <div className="graphHeading">
        <MathText tex={g.formula} />
        <button
          className="roundControl"
          aria-label="Развернуть график"
          title="Развернуть график"
          onClick={() => {
            setExpanded(true)
            dialog.current.showModal()
          }}
        >
          <Expand size={21} />
        </button>
      </div>
      {plot}
      <p>{g.detail}</p>
      {sliders}
      <dialog
        className="chartDialog"
        aria-label="График функции"
        ref={dialog}
        onClose={() => setExpanded(false)}
      >
        <div className="graphHeading">
          <MathText tex={g.formula} />
          <button
            className="roundControl"
            aria-label="Свернуть график"
            title="Свернуть график"
            onClick={() => dialog.current.close()}
          >
            <X size={22} />
          </button>
        </div>
        {expanded && (
          <>
            {plot}
            {sliders}
          </>
        )}
      </dialog>
      <div className="actions">
        <button
          onClick={() => {
            set(initial(id))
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
