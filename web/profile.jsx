import { Login, TelegramLink } from './account.jsx'
import { Select } from './select.jsx'
import React, { useState } from 'react'
import {
  GraduationCap,
  Monitor,
  Check,
  UserRoundPlus,
  KeyRound,
  Trophy,
  Flame,
  Target,
  Settings2,
  Volume2,
  Sparkles,
  RotateCcw,
  LogOut,
  CalendarDays,
  Smartphone,
  Info,
  Notebook,
  ChevronRight,
  Shuffle,
  BookOpenCheck,
  Clock3,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { native, device, permission } from './platform.js'
import { names, exercises } from '../shared/catalog.js'
import { daysText } from '../shared/study.js'
import { Raw } from './ui.jsx'
import { banner } from '../tmp/art.js'

function Head({ icon: Icon, children }) {
  return (
    <h2 className="cardHead">
      <span>
        <Icon size={20} />
      </span>
      {children}
    </h2>
  )
}
export function Profile({
  s,
  t,
  act,
  bot,
  telegramAuth,
  projector,
  projectorMode,
  ai,
  go,
  conflicts,
  busy,
  connected,
}) {
  const [code, C] = useState(''),
    [preview, P] = useState(''),
    [name, N] = useState(''),
    [shown, S] = useState(''),
    [link, L] = useState(''),
    [mode, setMode] = useState('new'),
    [feedback, F] = useState('')
  const [prefs, setPrefs] = useState(s.prefs)
  const patch = (k, v) => {
    setPrefs({ ...prefs, [k]: v })
    F('')
  }
  const field = (k) => ({
    value: prefs[k],
    onChange: (e) => patch(k, e.target.value),
  })
  const mastered = exercises.filter((k) => s.mastered[k])
  const progress = t.total ? Math.round((100 * t.n) / t.total) : 0
  const active = prefs.channel !== 'off'
  const privateSite = import.meta.env?.PRIVATE_SITE
  async function settings(e) {
    e.preventDefault()
    if (prefs.channel === 'app' && !(await permission())) {
      F('Разреши уведомления в настройках устройства или выключи напоминания.')
      return
    }
    if (await act({ op: 'settings', prefs: { ...prefs, device } }))
      F('Настройки сохранены')
  }
  const actions = [
    ['practice', 'Генератор задач', Shuffle],
    ['notes', 'Тетрадь ошибок', Notebook],
    ['plan', 'План занятий', CalendarDays],
    ['install', 'Установить на телефон', Smartphone],
    ['about', 'О проекте', Info],
    ...(!projector ? [['projector', 'Показ на проекторе', Monitor]] : []),
  ]
  return (
    <section className="page profile">
      <div className="identity">
        <span className="avatar">
          {s.demo ? (
            <GraduationCap size={43} />
          ) : (
            s.name.slice(0, 1).toUpperCase()
          )}
        </span>
        <div>
          <div className="eyebrow">ИУ5 · 1 семестр</div>
          <h1>{s.name || 'Профиль гостя'}</h1>
          <p>Математический анализ</p>
        </div>
        <Raw html={banner} cls="profilePlot" />
      </div>
      <div className="accountGrid">
        <article className="panel stats">
          <Head icon={Target}>Мой прогресс</Head>
          <div className="goalLabel">
            Цель на сегодня{' '}
            <b>
              {t.n} из {t.total}
            </b>
          </div>
          <div
            className="meter"
            role="progressbar"
            aria-label="Цель на сегодня"
            aria-valuenow={progress}
          >
            <i style={{ width: progress + '%' }} />
          </div>
          <div className="metrics">
            <div>
              <Flame />
              Серия<strong>{daysText(t.count)}</strong>
            </div>
            <div>
              <Trophy />
              Рекорд<strong>{daysText(t.best)}</strong>
            </div>
          </div>
          <div className="mastery">
            <div className="row">
              <b>Освоено тем</b>
              <strong>
                {mastered.length} из {exercises.length}
              </strong>
            </div>
            {mastered.length ? (
              <div className="badges">
                {mastered.map((k) => (
                  <span key={k}>
                    <Check size={15} />
                    {names[k]}
                  </span>
                ))}
              </div>
            ) : (
              <small>
                Реши второй пример без подсказок, чтобы освоить тему.
              </small>
            )}
          </div>
        </article>
        <article className="panel account">
          {s.telegramAccount ? (
            <>
              <Head icon={ShieldCheck}>Аккаунт Telegram</Head>
              <p>
                Для входа на другом устройстве используй логин {s.name} и пароль
                Dobromath.
              </p>
              <TelegramLink reset>Сменить пароль в Telegram</TelegramLink>
            </>
          ) : s.demo && (telegramAuth || import.meta.env?.HOSTED) ? (
            <>
              <Head icon={UserRound}>Вход в профиль</Head>
              <Login {...{ act, busy, go, s }} embedded />
            </>
          ) : s.demo ? (
            <>
              <Head icon={UserRound}>Учебный профиль</Head>
              <div className="accountTabs">
                <button
                  aria-pressed={mode === 'new'}
                  onClick={() => setMode('new')}
                >
                  Создать
                </button>
                <button
                  aria-pressed={mode === 'code'}
                  onClick={() => setMode('code')}
                >
                  Войти по коду
                </button>
              </div>
              {mode === 'new' ? (
                <>
                  <p>
                    Сохрани свои решения и продолжай занятия на других
                    устройствах.
                  </p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault()
                      if (
                        name.trim() &&
                        (await act({ op: 'register', name: name.trim() }))
                      ) {
                        P('')
                        N('')
                      }
                    }}
                  >
                    <label>
                      Твоё имя
                      <input
                        required
                        autoComplete="nickname"
                        value={name}
                        onChange={(e) => N(e.target.value)}
                        placeholder="Введи имя"
                        maxLength={40}
                      />
                    </label>
                    <button className="primary" disabled={busy || !name.trim()}>
                      <UserRoundPlus size={19} />
                      Создать профиль
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <p>
                    Получи код в профиле на другом устройстве. Он действует пять
                    минут.
                  </p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault()
                      const result = await act({ op: 'preview', code })
                      if (result) P(result.preview)
                    }}
                  >
                    <label>
                      Одноразовый код
                      <input
                        placeholder="8 цифр"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={8}
                        required
                        value={code}
                        onChange={(e) => {
                          C(e.target.value.replace(/[^0-9]/g, ''))
                          P('')
                        }}
                      />
                    </label>
                    {!preview && (
                      <button
                        className="primary"
                        disabled={busy || code.length !== 8}
                      >
                        <KeyRound size={18} />
                        Проверить код
                      </button>
                    )}
                  </form>
                  {preview && (
                    <>
                      <p>
                        Перенести попытки ({s.attempts.length}) в профиль «
                        {preview}»? Сохраним его расписание.
                      </p>
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={async () => {
                          const r = await act({
                            op: 'login',
                            code,
                            confirm: preview,
                          })
                          if (r) {
                            setPrefs(r.state.prefs)
                            P('')
                            C('')
                          }
                        }}
                      >
                        Объединить и войти
                      </button>
                    </>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <Head icon={KeyRound}>Вход на другом устройстве</Head>
              <p>
                {privateSite ? 'Войди через тот же аккаунт ChatGPT. ' : ''}В
                профиле на втором устройстве выбери «Войти по коду». Код
                действует пять минут.
              </p>
              {shown && <strong className="loginCode">{shown}</strong>}
              <button
                className="primary"
                disabled={busy}
                onClick={async () => S((await act({ op: 'code' }))?.code)}
              >
                <KeyRound size={18} />
                {shown ? 'Обновить код' : 'Получить код'}
              </button>
              {bot && (
                <div>
                  {' '}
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
                </div>
              )}
            </>
          )}
        </article>
      </div>
      <div className="accountGrid">
        <article className="panel preferences" id="reminders">
          <Head icon={Settings2}>Настройки</Head>
          <form onSubmit={settings}>
            {[
              ['sound', 'Звук при завершении', Volume2],
              ['reduce', 'Уменьшить движение', Sparkles],
            ].map(([k, title, I]) => (
              <label className="toggleRow" key={k}>
                <I size={19} />
                {title}
                <input
                  type="checkbox"
                  role="switch"
                  checked={prefs[k]}
                  onChange={(e) => patch(k, e.target.checked)}
                />
              </label>
            ))}
            <label className="reminder">
              <span>
                <Clock3 size={19} />
                Напоминания
              </span>
              <Select {...field('channel')}>
                <option value="off">Выключены</option>
                <option value="app">
                  {native ? 'На устройстве' : 'В браузере'}
                </option>
                {bot && s.linked && <option value="telegram">Telegram</option>}
              </Select>
            </label>
            {active && (
              <div className="notificationFields">
                <div className="fields">
                  <label>
                    Часовой пояс
                    <input required list="zones" {...field('zone')} />
                  </label>
                  <datalist id="zones">
                    {(
                      Intl.supportedValuesOf?.('timeZone') || ['Europe/Moscow']
                    ).map((z) => (
                      <option key={z}>{z}</option>
                    ))}
                  </datalist>
                  {['time', 'quietFrom', 'quietTo'].map((k, i) => (
                    <label key={k}>
                      {['Время', 'Тихие часы с', 'Тихие часы до'][i]}
                      <input required type="time" {...field(k)} />
                    </label>
                  ))}
                </div>
                <small>
                  {prefs.channel === 'app' && !native
                    ? 'Оставь вкладку открытой. '
                    : ''}
                  В тихие часы и после выполнения цели напоминаний нет.
                </small>
                {prefs.channel === s.prefs.channel && !connected && (
                  <small>Канал пока не подключён на этом устройстве.</small>
                )}
              </div>
            )}
            {!active && (
              <details className="zoneSettings">
                <summary>Часовой пояс · {prefs.zone}</summary>
                <label>
                  Часовой пояс
                  <input required list="zones" {...field('zone')} />
                </label>
                <datalist id="zones">
                  {(
                    Intl.supportedValuesOf?.('timeZone') || ['Europe/Moscow']
                  ).map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </datalist>
              </details>
            )}
            <button className="primary black" disabled={busy}>
              <Check size={18} />
              Сохранить
            </button>
            {feedback && <small role="status">{feedback}</small>}
          </form>
        </article>
        <article className="panel tools">
          <Head icon={BookOpenCheck}>Быстрый доступ</Head>
          {actions.map(([path, title, I]) => (
            <button
              key={path}
              className="toolRow"
              onClick={() =>
                path === 'projector' ? projectorMode() : go(path)
              }
            >
              <I size={19} />
              {title}
              <ChevronRight size={17} />
            </button>
          ))}
        </article>
      </div>
      {!!conflicts?.length && (
        <article className="panel">
          <h2>Ответы для сверки</h2>
          {conflicts.map((c) => (
            <p key={c.id}>
              {names[c.lesson]} · {c.value}
            </p>
          ))}
        </article>
      )}
      <article className="panel accountSafety">
        <div>
          <h2>{s.demo ? 'Данные гостя' : 'Текущий сеанс'}</h2>
          <small>
            {s.demo
              ? 'Сброс удалит попытки и план только этого гостя.'
              : s.telegramAccount
                ? 'Твой прогресс сохранится. Для входа понадобятся логин и пароль.'
                : 'Перед выходом получи код для повторного входа.'}
          </small>
        </div>
        <button
          className="danger"
          disabled={busy}
          onClick={async () => {
            if (
              !confirm(
                s.demo ? 'Сбросить демопрофиль?' : 'Выйти на этом устройстве?',
              )
            )
              return
            if (
              await act(
                s.demo ? { op: 'reset', confirm: true } : { op: 'logout' },
              )
            )
              go(s.demo ? 'home' : 'about')
          }}
        >
          {s.demo ? <RotateCcw size={17} /> : <LogOut size={17} />}
          {s.demo ? 'Сбросить демопрофиль' : 'Выйти'}
        </button>
      </article>
      <small className="availability">
        <ShieldCheck size={16} />
        {ai ? 'ИИ подключён' : 'Подсказки урока без ИИ'}
        {bot ? ' · Telegram подключён' : ''}
      </small>
    </section>
  )
}
