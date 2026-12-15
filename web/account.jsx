import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Send,
} from 'lucide-react'
import { Logo } from './ui.jsx'
const bot = 'https://t.me/dobromath_bot'
export function TelegramLink({ reset = false, children }) {
  return (
    <a
      className="telegramLink"
      target="_blank"
      rel="noopener noreferrer"
      href={bot + '?start=' + (reset ? 'reset' : 'register')}
    >
      <Send size={18} />
      {children}
    </a>
  )
}
function Password({ name = 'password', title = 'Пароль', create = false }) {
  const [shown, show] = useState(false)
  return (
    <label>
      {title}
      <span className="password">
        <input
          required
          name={name}
          type={shown ? 'text' : 'password'}
          minLength={create ? 12 : 1}
          maxLength={128}
          placeholder={create ? 'Не менее 12 символов' : 'Пароль Dobromath'}
          autoComplete={create ? 'new-password' : 'current-password'}
        />
        <button
          type="button"
          className="seePassword"
          aria-label={shown ? 'Скрыть пароль' : 'Показать пароль'}
          aria-pressed={shown}
          onClick={() => show(!shown)}
        >
          {shown ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </span>
    </label>
  )
}
function Shell({ go, children }) {
  return (
    <div className="loginPage">
      <button className="brandLink" onClick={() => go('about')}>
        <Logo />
      </button>
      <section className="panel loginCard">{children}</section>
    </div>
  )
}
export function Login({
  s,
  act,
  busy,
  go,
  embedded = false,
  error,
  clearError,
}) {
  const [forgot, setForgot] = useState(false)
  const form = forgot ? (
    <>
      <h2>Восстановление пароля</h2>
      <p>
        Открой @dobromath_bot с того же аккаунта Telegram, нажми «Старт» и
        выбери «Сменить пароль». После смены пароля войди заново.
      </p>
      <TelegramLink reset>Открыть бота</TelegramLink>
      <button className="plainLink" onClick={() => setForgot(false)}>
        <ArrowLeft size={16} />
        Ко входу
      </button>
    </>
  ) : (
    <>
      {!embedded && <h1>Вход в Dobromath</h1>}
      <form
        className="authForm"
        onSubmit={async (e) => {
          e.preventDefault()
          const fields = new FormData(e.currentTarget)
          const r = await act({
            op: 'passwordLogin',
            username: fields.get('username'),
            password: fields.get('password'),
            keepGuest: fields.has('keepGuest'),
          })
          if (r) go('home')
        }}
      >
        <label>
          Имя пользователя Telegram
          <input
            required
            type="text"
            name="username"
            placeholder="@username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={33}
          />
        </label>
        <Password />
        {s?.demo && !!(s.plan || s.attempts.length) && (
          <label className="keepGuest">
            <input name="keepGuest" type="checkbox" />
            Перенести мои гостевые решения в профиль
          </label>
        )}
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <button className="primary" disabled={busy}>
          Войти <ArrowRight size={18} />
        </button>
      </form>
      <button
        className="plainLink"
        onClick={() => {
          clearError?.()
          setForgot(true)
        }}
      >
        Забыли пароль?
      </button>
      <div className="loginDivider">Впервые здесь?</div>
      <TelegramLink>Регистрация в Telegram</TelegramLink>
    </>
  )
  if (embedded) return <div className="loginCard">{form}</div>
  return (
    <Shell go={go}>
      {s.telegramAccount ? (
        <>
          <h1>{s.name}</h1>
          <p>Ты уже вошёл в аккаунт.</p>
          <button className="primary" onClick={() => go('profile')}>
            Открыть профиль
          </button>
        </>
      ) : (
        form
      )}
      <button className="plainLink" onClick={() => go('home')}>
        {s.demo ? 'Продолжить как гость' : 'К занятиям'}
      </button>
    </Shell>
  )
}

export function TelegramSetup({ act, busy, go, id, error, clearError }) {
  const [data] = useState(() =>
    new URLSearchParams(location.hash.slice(1)).get('tgWebAppData'),
  )
  const [reset, mode] = useState(id === 'reset')
  const [saved, save] = useState('')
  const [note, setNote] = useState('')
  useEffect(() => {
    if (!data) return
    history.replaceState(null, '', location.pathname)
    window.TelegramWebviewProxy?.postEvent('web_app_ready', '{}')
    window.TelegramWebviewProxy?.postEvent('web_app_expand', '{}')
  }, [data])
  return (
    <Shell go={go}>
      {saved ? (
        <>
          <Check size={36} />
          <h1>{reset ? 'Пароль изменён' : 'Аккаунт создан'}</h1>
          <p>
            Войди на сайте по логину <b>@{saved}</b> и новому паролю.
          </p>
          <button
            className="primary"
            onClick={() => {
              clearError()
              go('login')
            }}
          >
            Войти в Dobromath
          </button>
        </>
      ) : !data ? (
        <>
          <h1>Подтверди свой Telegram</h1>
          <p>
            Открой бота и нажми «Аккаунт» в меню чата. Если форма уже
            открывалась, закрой её и открой снова.
          </p>
          <TelegramLink reset={reset}>Открыть @dobromath_bot</TelegramLink>
        </>
      ) : (
        <>
          <KeyRound size={30} />
          <h1>{reset ? 'Смена пароля' : 'Создай аккаунт'}</h1>
          <p>
            {reset
              ? 'Изменится пароль только для твоего Telegram ID. Занятия и план сохранятся.'
              : 'Логином станет твоё имя пользователя Telegram. Задай отдельный пароль для Dobromath.'}
          </p>
          <form
            className="authForm"
            key={String(reset)}
            onSubmit={async (e) => {
              e.preventDefault()
              const fields = new FormData(e.currentTarget)
              const password = fields.get('password')
              if (password !== fields.get('repeat'))
                return setNote('Пароли не совпадают.')
              setNote('')
              const r = await act({
                op: reset ? 'telegramReset' : 'telegramRegister',
                data,
                password,
              })
              if (r) save(r.username)
            }}
          >
            <Password create title="Новый пароль" />
            <Password create title="Повтори пароль" name="repeat" />
            {(note || error) && (
              <div className="error" role="alert">
                {note || error}
              </div>
            )}
            <button className="primary" disabled={busy}>
              {reset ? 'Сохранить новый пароль' : 'Создать аккаунт'}
            </button>
          </form>
          <button
            className="plainLink"
            onClick={() => {
              clearError()
              setNote('')
              mode(!reset)
            }}
          >
            {reset ? 'Зарегистрироваться' : 'Забыли пароль?'}
          </button>
        </>
      )}
    </Shell>
  )
}
