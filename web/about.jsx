import { ProjectorButton } from './projector.jsx'
import { prefix, appPath, api, native } from './platform.js'
import React, { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  Lightbulb,
  Play,
  QrCode,
  RotateCcw,
  Smartphone,
  X,
} from 'lucide-react'
import { Logo, MathText } from './ui.jsx'
import { exercises, names, variants } from '../shared/catalog.js'
import { Select } from './select.jsx'
import { TelegramLink } from './account.jsx'

function PhoneLink({ publicUrl, path }) {
  const [qr, setQR] = useState(''),
    [note, setNote] = useState('')
  const root = publicUrl || (native ? api : location.origin + prefix)
  const url = new URL(path.replace(/^\//, ''), root.replace(/\/$/, '') + '/')
    .href
  const local = ['localhost', '127.0.0.1', 'dobromath.local'].includes(
    new URL(url).hostname,
  )
  useEffect(() => {
    let live = true
    setNote('')
    QRCode.toDataURL(url, {
      width: 640,
      margin: 4,
      errorCorrectionLevel: 'M',
    }).then((img) => {
      if (live) setQR(img)
    })
    return () => {
      live = false
    }
  }, [url])
  return (
    <div className="phoneLink">
      {qr && (
        <img
          className="qr"
          src={qr}
          width={208}
          height={208}
          alt="QR-код выбранной страницы"
        />
      )}
      <div>
        <p>Наведи камеру телефона на QR-код и открой ссылку.</p>
        <a href={url}>{url}</a>
        <button
          className="tag"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url)
              setNote('Ссылка скопирована')
            } catch {
              setNote('Выдели адрес выше и скопируй ссылку.')
            }
          }}
        >
          <Copy size={17} />
          Скопировать ссылку
        </button>
        {note && <small role="status">{note}</small>}
        {local && (
          <small>Локальная ссылка работает только на этом устройстве.</small>
        )}
      </div>
    </div>
  )
}

export function PhoneButton({ publicUrl, page, variantPath }) {
  const dialog = useRef(null)
  const [show, setShow] = useState(false)
  const practiceURL = variantPath || appPath() + location.search
  const path = /^\/practice\/[a-z]+\?variant=\d+$/.test(practiceURL)
    ? practiceURL
    : /^[a-z]+(\/[a-z0-9]+)?$/.test(page)
      ? '/' + page
      : '/home'
  return (
    <>
      <button
        className="phoneButton"
        aria-label="Открыть на телефоне"
        title="Открыть на телефоне"
        onClick={() => {
          setShow(true)
          dialog.current.showModal()
        }}
      >
        <QrCode size={19} />
        <span>На телефон</span>
      </button>
      <dialog
        className="phoneDialog"
        ref={dialog}
        onClose={() => setShow(false)}
        aria-labelledby="phoneTitle"
      >
        <div className="row">
          <h2 id="phoneTitle">Открыть на телефоне</h2>
          <button
            className="roundControl"
            aria-label="Закрыть"
            onClick={() => dialog.current.close()}
          >
            <X size={19} />
          </button>
        </div>
        {show && <PhoneLink publicUrl={publicUrl} path={path} />}
        <small>
          QR-код открывает страницу. Чтобы продолжить с тем же прогрессом, войди
          в свой профиль на телефоне.
        </small>
      </dialog>
    </>
  )
}

export function Install({ publicUrl, go }) {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const [apple, choose] = useState(ios)
  return (
    <section className="page installPage">
      <h1>Dobromath на телефоне</h1>
      {!native && (
        <section className="panel phoneDesktop">
          <h2>Открыть на телефоне</h2>
          <PhoneLink publicUrl={publicUrl} path="/install" />
        </section>
      )}
      <section className="panel">
        <h2>
          {native ? 'Приложение установлено' : 'Добавь значок на главный экран'}
        </h2>
        {!native && (
          <>
            <div className="actions">
              {['iPhone', 'Android'].map((v, i) => (
                <button
                  key={v}
                  className={'tag ' + (apple === !i ? 'active' : '')}
                  aria-pressed={apple === !i}
                  onClick={() => choose(!i)}
                >
                  {v}
                </button>
              ))}
            </div>
            <ol>
              {(apple
                ? [
                    'Открой сайт в Safari.',
                    'Нажми «Поделиться» и выбери «На экран Домой».',
                    'Нажми «Добавить».',
                  ]
                : [
                    'Открой сайт в Chrome.',
                    'В меню ⋮ выбери «Добавить на главный экран».',
                    'Подтверди добавление ярлыка или установку приложения.',
                  ]
              ).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </>
        )}
        <p>
          Чтобы видеть свои решения на разных устройствах, войди с тем же
          логином и паролем.
        </p>
        <div className="actions">
          <button className="primary" onClick={() => go('profile')}>
            Открыть профиль
          </button>
          <button className="tag" onClick={() => go('practice')}>
            К задачам
          </button>
        </div>
      </section>
    </section>
  )
}

function TryLimit() {
  const [answer, set] = useState(null)
  return (
    <div className="sampleArt">
      <svg
        viewBox="0 0 540 484"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="grid"
            width="31"
            height="31"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M31 0H0V31"
              fill="none"
              stroke="#191911"
              strokeOpacity=".14"
              strokeWidth="1.6"
            />
          </pattern>
        </defs>
        <rect width="540" height="484" fill="url(#grid)" />
        <g
          fill="none"
          stroke="#191911"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M32 403H512l-10-6m10 6-10 6M74 460V28l-6 10m6-10 6 10" />
          <path
            d="M-20 458 C105 425 138 250 235 220 S415 237 546 -20"
            strokeWidth="7"
          />
          <path d="M345 403V85H74" strokeDasharray="7 9" />
          <circle cx="74" cy="403" r="8" fill="#191911" />
          <path
            d="M422 32q0 24 24 24-24 0-24 24 0-24-24-24 24 0 24-24Z"
            fill="#fff"
          />
          <path
            d="M447 385q0 36 36 36-36 0-36 36 0-36-36-36 36 0 36-36Z"
            fill="#fff"
          />
        </g>
      </svg>
      <section className="sample">
        <div className="sampleCap">
          <span>Пределы</span>
          <span>Пробная задача</span>
        </div>
        <h2>Чему равен предел?</h2>
        <MathText tex={String.raw`\lim_{x\to 2}\frac{x^2-4}{x-2}`} />
        <div className="sampleAnswers">
          {[0, 2, 4].map((v) => (
            <button
              key={v}
              aria-pressed={answer === v}
              className={
                answer === v ? (v === 4 ? 'right' : 'wrong') : 'sampleChoice'
              }
              onClick={() => set(v)}
            >
              {v}
              {answer === v &&
                (v === 4 ? <Check size={17} /> : <X size={17} />)}
            </button>
          ))}
        </div>
        <div className="sampleHint" role="status">
          {answer === 4 ? (
            <>
              <Check size={18} />
              Верно! Остаётся x + 2, при x → 2 получаем 4.
            </>
          ) : answer === null ? (
            <>
              <Lightbulb size={18} />
              Нажми на ответ, чтобы проверить себя.
            </>
          ) : (
            <>
              <Lightbulb size={18} />
              Разложи x² − 4 на (x − 2)(x + 2). Попробуй ещё.
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export function About({
  go,
  open,
  s,
  publicUrl,
  projectorMode,
  projector,
  error,
}) {
  const [path, S] = useState('/lesson/square')
  const routes = [
    [
      BookOpen,
      'Разбери пример',
      'Начни с подсказок. Каждый шаг можно проверить, а результат — увидеть на графике.',
      'theory/square',
    ],
    [
      RotateCcw,
      'Закрепи приём',
      'Реши похожую задачу самостоятельно. Ошибки сохранятся в тетради для повторения.',
      'practice',
    ],
    [
      CalendarDays,
      'Подготовься к РК',
      'Выбери дату контроля и свободные дни. Dobromath распределит занятия по времени.',
      'plan',
    ],
  ]
  const login = () => go(s.demo ? 'login' : 'profile')
  return (
    <div className="welcome">
      <div className="welcomeNav">
        <button className="brandLink" onClick={() => go('about')}>
          <Logo />
        </button>
        <div className="welcomeLinks">
          {['Как заниматься', 'Темы', 'На телефон'].map((v, i) => (
            <button
              key={v}
              className="quietButton"
              onClick={() =>
                document
                  .getElementById(['how', 'topics', 'phone'][i])
                  .scrollIntoView()
              }
            >
              {v}
            </button>
          ))}
        </div>
        {!projector && <ProjectorButton onClick={projectorMode} />}
        <button className="primary black" onClick={login}>
          {s.demo ? 'Войти' : 'Профиль'}
          <ArrowUpRight size={17} />
        </button>
      </div>
      {error && (
        <div role="alert" className="error">
          {error}
        </div>
      )}
      <section className="welcomeHero">
        <div className="pitch">
          <div className="courseIntro">
            <span />
            ИУ5 · Первый семестр
          </div>
          <h1>
            Матанализ
            <br />
            <span>
              по шагам
              <svg
                viewBox="0 0 340 22"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M3 17Q153 -4 336 10"
                  stroke="#ffce12"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p>
            Научись находить пределы, брать производные и вычислять интегралы.
            Разбирай ошибки прямо в решении и тренируйся в своём темпе.
          </p>
          <div className="actions">
            <button className="primary" onClick={() => open('square')}>
              <Play size={18} fill="currentColor" />
              Начать занятие
            </button>
            <button className="quietButton" onClick={() => go('practice')}>
              Все задачи <ArrowRight size={18} />
            </button>
          </div>
          {s.demo && <small>Попробуй без регистрации</small>}
        </div>
        <TryLimit />
      </section>
      <section id="how">
        <h2>Как заниматься</h2>
        <div className="welcomeSteps">
          {routes.map(([Icon, title, desc, link]) => (
            <button key={link} className="welcomeStep" onClick={() => go(link)}>
              <span>
                <Icon size={24} />
              </span>
              <ArrowUpRight size={21} />
              <strong>{title}</strong>
              <span>{desc}</span>
            </button>
          ))}
        </div>
      </section>
      <section id="topics">
        <div className="row">
          <h2>Что будем решать?</h2>
          <span>
            {exercises.length} тем · {exercises.length * variants * 2} задач
          </span>
        </div>
        <div className="courseList">
          {exercises.map((k) => (
            <button
              key={k}
              className="courseItem"
              onClick={() => go('practice/' + k)}
            >
              {names[k]}
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
      </section>
      <section className="welcomePhone" id="phone">
        <div>
          <Smartphone size={32} />
          <h2>Продолжай с телефона</h2>
          <p>Открой задачу в браузере или добавь Dobromath на главный экран.</p>
          <button className="primary" onClick={() => go('install')}>
            Как установить <ArrowRight size={18} />
          </button>
        </div>
        <div className="phoneDesktop">
          <label>
            Что открыть на телефоне?
            <Select value={path} onChange={(e) => S(e.target.value)}>
              {Object.entries({
                '/lesson/square': 'Пробный урок',
                '/about': 'О проекте',
                '/theory/series': 'Ряд Маклорена',
                '/practice': 'Генератор задач',
                '/plan': 'План занятий',
                '/case/square': 'Найди ошибку',
                '/tickets/rk1a': 'Билет РК-1',
              }).map(([v, n]) => (
                <option key={v} value={v}>
                  {n}
                </option>
              ))}
            </Select>
          </label>
          <PhoneLink {...{ path, publicUrl }} />
        </div>
      </section>
      <section className="welcomeAccount">
        <h2>{s.demo ? 'Сохраняй свой прогресс' : 'Вернись к занятиям'}</h2>
        {s.demo && (
          <p>
            Задай пароль в боте Dobromath и входи на любом устройстве по имени
            пользователя Telegram.
          </p>
        )}
        <div className="actions">
          {s.demo && <TelegramLink>Регистрация в Telegram</TelegramLink>}
          <button className="tag" onClick={login}>
            {s.demo ? 'У меня есть аккаунт' : 'Открыть профиль'}
            <ArrowRight size={17} />
          </button>
        </div>
      </section>
      <footer>
        <Logo />
        <button className="plainLink" onClick={() => go('home')}>
          Перейти к занятиям <ArrowRight size={18} />
        </button>
      </footer>
    </div>
  )
}
