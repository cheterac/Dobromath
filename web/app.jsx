import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Compass,
  GraduationCap,
  Notebook,
  CalendarDays,
  UserRound,
  Bell,
  Shuffle,
  BookOpen,
  ChevronRight,
  X,
} from 'lucide-react'
import 'katex/dist/katex.min.css'
import '../tmp/theme.css'
import './styles.css'
import './controls.css'
import { topics } from '../shared/topics.js'
import { route, names } from '../shared/catalog.js'
import { summary, daysText, envelope } from '../shared/study.js'
import { watch, get, execute, newSession, native } from './client.js'
import { Home, Logo, Fire } from './ui.jsx'
import { Prep, Notes, Plan, Profile } from './pages.jsx'
import { platform, device, hasReminders } from './platform.js'
import { About, Install } from './about.jsx'
import { Generator, Topic } from './library.jsx'
import { Speed, Tickets } from './timed.jsx'
import { Lesson } from './lesson.jsx'
const nav = [
  ['home', 'Учиться', Compass],
  ['prep', 'Подготовка', GraduationCap],
  ['notes', 'Тетрадь', Notebook],
  ['plan', 'План', CalendarDays],
  ['profile', 'Профиль', UserRound],
]
function App() {
  const [data, setData] = useState(get),
    [busy, B] = useState(false),
    [ready, R] = useState(false),
    [page, P] = useState('home'),
    [notice, N] = useState(''),
    [undo, U] = useState(''),
    [projector, J] = useState(localStorage.projector === 'true')
  const [connected, setConnected] = useState(false)
  const lock = useRef(false)
  const s = data.state,
    t = summary(s),
    [area, id] = page.split('/'),
    active =
      area === 'lesson'
        ? 'home'
        : ['practice', 'theory', 'case', 'speed', 'tickets'].includes(area)
          ? 'prep'
          : area
  useEffect(() => {
    let alive = true,
      watcher
    const refresh = async () => {
      const enabled = await hasReminders(s.prefs, data.bot, s.linked)
      if (alive) setConnected(enabled)
    }
    refresh()
    if (!native)
      navigator.permissions
        ?.query({ name: 'notifications' })
        .then((p) => {
          if (alive) {
            watcher = p
            p.addEventListener('change', refresh)
          }
        })
        .catch(() => {})
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      alive = false
      watcher?.removeEventListener('change', refresh)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [s.prefs.channel, s.prefs.device, s.linked, data.bot])
  function projectorMode() {
    localStorage.projector = String(!projector)
    J(!projector)
  }
  async function act(e) {
    if (lock.current) return
    lock.current = true
    B(true)
    N('')
    try {
      const result = await execute(e)
      if (result.finished)
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success')
      return result
    } catch (err) {
      N(err.message)
      if (err.status === 409) await execute({ op: 'get' }).catch(() => {})
    } finally {
      B(false)
      lock.current = false
    }
  }
  function show(path, write = true) {
    P(path)
    if (write && location.pathname !== '/' + path)
      history.pushState(null, '', path === 'home' ? '/' : '/' + path)
    scrollTo(0, 0)
  }
  async function open(id, again = false, write = true, variant) {
    if (!Object.hasOwn(names, id)) return show('home')
    const state = get().state
    const result = await act(
      envelope(
        state,
        id,
        variant != null ? 'variant' : again ? 'again' : 'open',
        variant,
      ),
    )
    if (result) show('lesson/' + id, write)
  }
  async function skip(id, back = false) {
    const result = await act(envelope(s, id, back ? 'undo' : 'skip'))
    if (!result) return
    U(back ? '' : id)
    const next = back ? id : summary(result.state).next
    if (next) await open(next)
    else show('home')
  }
  function navigate(path, write = true) {
    const exam = Object.values(get().state.tests || {}).find((x) => !x.report)
    if (exam && path.replace(/^\//, '') !== 'tickets/' + exam.key)
      return show('tickets/' + exam.key, write)
    const p = path.replace(/^\//, '') || 'home'
    if (/^(theory|case)\//.test(p) && !Object.hasOwn(topics, p.split('/')[1]))
      return show('prep')
    if (p.startsWith('speed/')) return show('speed')
    if (p === 'today')
      return summary(get().state).next
        ? open(summary(get().state).next, false, write)
        : show('home', write)
    if (p.startsWith('lesson/')) return open(p.split('/')[1], false, write)
    show(p, write)
  }
  useEffect(() => {
    const observer = new ResizeObserver(() =>
      document.body.classList.toggle(
        'large',
        parseFloat(getComputedStyle(document.documentElement).fontSize) >= 25,
      ),
    )
    observer.observe(document.documentElement)
    watch(setData)
    async function init() {
      await act({ op: 'get' })
      await navigate(location.pathname, false)
      R(true)
      platform(navigate, act)
    }
    init()
    const refresh = async () => {
      if (!lock.current && !document.hidden && !get().logout)
        try {
          const r = await execute({ op: 'get' })
          if (
            !native &&
            !r.offline &&
            r.state?.prefs.device === device &&
            r.state?.prefs.channel === 'app' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            const p = r.state.prefs
            if (
              new Intl.DateTimeFormat('en-GB', {
                timeZone: p.zone,
                hour: '2-digit',
                minute: '2-digit',
                hourCycle: 'h23',
              }).format(new Date()) === p.time &&
              (await execute({ op: 'notify' })).send
            )
              new Notification('Dobromath', {
                body: 'Пора открыть сегодняшнее занятие.',
              })
          }
        } catch (e) {
          if (e.status !== 409) N(e.message)
        }
    }
    const timer = setInterval(refresh, 15000)
    addEventListener('online', refresh)
    addEventListener('focus', refresh)
    window.onpopstate = () => navigate(location.pathname, false)
    return () => {
      clearInterval(timer)
      removeEventListener('online', refresh)
      removeEventListener('focus', refresh)
    }
  }, [])
  useEffect(() => {
    document.documentElement.className =
      (projector ? 'projector ' : '') + (s.prefs.reduce ? 'reduced' : '')
  }, [projector, s.prefs.reduce])
  if (data.expired)
    return (
      <main className="panel page">
        <h1>Сессия истекла</h1>
        <p>Войди снова по одноразовому коду.</p>
        <button
          className="primary"
          onClick={async () => {
            await newSession()
            show('profile')
          }}
        >
          Войти
        </button>
      </main>
    )
  if (!ready)
    return (
      <section className="page">
        <Logo />
        <p>Загружаем занятие…</p>
      </section>
    )
  const props = {
    area,
    connected,
    ...data,
    s,
    t,
    go: navigate,
    open,
    skip,
    act,
    busy,
    id,
    projector,
    projectorMode,
  }
  const Page =
    {
      about: About,
      install: Install,
      tickets: Tickets,
      speed: Speed,
      theory: Topic,
      case: Topic,
      home: Home,
      practice: Generator,
      plan: Plan,
      profile: Profile,
      prep: Prep,
      notes: Notes,
      lesson: Lesson,
    }[area] || Home
  return (
    <>
      <a className="jump" href="#content">
        Перейти к содержимому
      </a>
      <nav>
        <Logo />
        <div className="links">
          {nav.map(([key, title, Icon]) => (
            <button
              key={key}
              onClick={() => navigate(key)}
              aria-current={key === active ? 'page' : undefined}
            >
              <Icon size={21} />
              {title}
            </button>
          ))}
        </div>
        <div className="navfoot">
          <BookOpen size={23} />
          <b>Матанализ</b>
          <small>ИУ5 · 1 семестр</small>
          <button
            onClick={() => navigate('profile')}
            aria-label="Открыть профиль"
          >
            {(s.name || 'Гость')[0].toUpperCase()}
          </button>
        </div>
      </nav>
      <main id="content" tabIndex="-1">
        <header>
          <Logo />
          <div className="crumb">
            <span>Математический анализ</span>
            <ChevronRight size={16} />
            <b>
              {names[id] ||
                {
                  about: 'О проекте',
                  install: 'Установка',
                  practice: 'Генератор задач',
                  home: 'ИУ5 · 1 семестр',
                  speed: 'На время',
                  tickets: 'Пробные РК',
                }[area] ||
                nav.find(([k]) => k === area)?.[1] ||
                'Подготовка'}
            </b>
          </div>
          {area === 'home' && (
            <button
              className="practiceShortcut"
              onClick={() => navigate('practice')}
            >
              <Shuffle size={17} />
              Генератор задач
            </button>
          )}
          <div className="series">
            <Fire on={t.passed(area === 'lesson' ? id : s.selected)} />
            <b aria-label={'Серия ' + daysText(t.count)}>{daysText(t.count)}</b>
          </div>
          {connected && (
            <button
              aria-label="Настроить напоминания"
              className="bell"
              onClick={() => {
                show('profile')
                requestAnimationFrame(() =>
                  document
                    .getElementById('reminders')
                    ?.scrollIntoView({ block: 'center' }),
                )
              }}
            >
              <Bell size={21} />
            </button>
          )}
        </header>
        {data.offline && (
          <div className="status">
            Без сети ·{' '}
            {data.queue.length
              ? 'Ждёт отправки · ' + data.queue.length
              : 'Доступны загруженные уроки'}
            <button onClick={() => act({ op: 'get' })}>
              Повторить отправку
            </button>
          </div>
        )}
        {(notice || undo) && (
          <div className="toast" role="status">
            {notice || (
              <>
                Урок пропущен ·{' '}
                <button onClick={() => skip(undo, true)}>Отменить</button>
              </>
            )}
            <button
              aria-label="Закрыть"
              onClick={() => {
                N('')
                U('')
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}
        {projector && (
          <button className="tag" onClick={projectorMode}>
            Выключить режим проектора
          </button>
        )}
        <Page key={page} {...props} daysText={daysText} />
      </main>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
