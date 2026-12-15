import React, { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { topics } from '../shared/topics.js'
import { tickets } from '../shared/tickets.js'
import { tasks } from './library.jsx'
import { native } from './platform.js'
export function Install() {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
  return (
    <section className="panel">
      <h2>Как установить на смартфон</h2>
      <p>
        {native
          ? 'Нативное приложение уже установлено. Удерживай свободное место на рабочем столе и выбери виджет Dobromath.'
          : ios
            ? 'Открой сайт в Safari. Нажми «Поделиться» и «На экран Домой».'
            : 'Android · открой сайт в Chrome, в меню выбери «Установить приложение» или «Добавить на главный экран». На iPhone открой Safari → «Поделиться» → «На экран Домой».'}
      </p>
      <p>
        {import.meta.env?.PRIVATE_SITE
          ? 'Войди через ChatGPT. В открытой вкладке без сети доступны'
          : 'После первой загрузки без сети доступны'}
        конспекты, графики и тренировки. Планы, ИИ, вход и контрольные требуют
        сети.
      </p>
    </section>
  )
}
export function Share({ publicUrl }) {
  const [path, S] = useState('/lesson/square'),
    [qr, Q] = useState(''),
    [note, N] = useState('')
  const addr = new URL(
      publicUrl || (!native ? location.origin : 'http://127.0.0.1:3170'),
    ),
    url = new URL(path, addr.origin).href
  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 272,
      margin: 3,
      errorCorrectionLevel: 'M',
    }).then(Q)
    N('')
  }, [url])
  return (
    <section className="panel">
      <h2>Попробовать</h2>
      <div className="fields">
        <div>
          <label>
            Ссылка для демонстрации
            <select value={path} onChange={(e) => S(e.target.value)}>
              {Object.entries({
                '/lesson/square': 'Демоурок',
                '/about': 'О проекте',
                '/theory/series': 'Ряд Маклорена',
                '/practice': 'Генератор задач',
                '/case/square': 'Найди ошибку',
                '/tickets/rk1a': 'Билет РК-1',
              }).map(([v, n]) => (
                <option key={v} value={v}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <p>
            <a href={url}>{url}</a>
          </p>
          <button
            className="tag"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url)
                N('Ссылка скопирована')
              } catch {
                N('Выдели адрес над кнопкой для копирования.')
              }
            }}
          >
            Скопировать ссылку
          </button>
          <small>{note}</small>
          {import.meta.env?.PRIVATE_SITE && (
            <p>
              Открыть ссылку может только владелец сайта со своего аккаунта
              ChatGPT.
            </p>
          )}
          {((!publicUrl && native) ||
            ['localhost', '127.0.0.1', 'dobromath.local'].includes(
              addr.hostname,
            )) && (
            <p>
              Этот адрес работает только здесь. Для телефона задай доступный
              HTTPS-адрес в PUBLIC_URL на сервере.
            </p>
          )}
        </div>
        {qr && <img className="qr" src={qr} alt="QR-код выбранной страницы" />}
      </div>
    </section>
  )
}
export function About({
  publicUrl,
  go,
  open,
  projector,
  projectorMode,
  s,
  act,
}) {
  const n = Object.keys(topics).length
  return (
    <section className="page">
      <div className="panel yellow">
        <h1>О проекте</h1>
        <p>
          Dobromath помогает первокурсникам ИУ5 готовиться к РК по матанализу,
          находить первый неверный шаг, видеть его последствия на графике и
          закреплять приём на новой задаче.
        </p>
        <div className="actions">
          <button className="primary black" onClick={() => open('square')}>
            Открыть демоурок
          </button>
          <button aria-pressed={projector} onClick={projectorMode}>
            Режим проектора {projector ? '✓' : ''}
          </button>
        </div>
      </div>
      <div className="panel">
        <h2>Почему мы выбрали эту задачу</h2>
        <p>
          Из 84 анкет выделили 32 первокурсника разных вузов, которые сейчас
          изучают матанализ. 13 сообщили об ошибках в вычислениях, 22 выбрали
          проверку задач или подсказки. Поэтому мы показываем спорный шаг на
          графике и предлагаем исправить его до нового примера.
        </p>
        <small>
          Опрос 14–15 декабря 2026 года. Выводы относятся к этой группе и не
          описывают всех студентов ИУ5.
        </small>
      </div>
      <div className="panel">
        <h2>Что можно попробовать</h2>
        <p>
          {n} конспектов · {n} разборов «Найди ошибку» · {tasks.length}{' '}
          тренировок · {Object.keys(tickets).length} пробных билета.
        </p>
        <p>
          Основа — пределы первого семестра. Авторские билеты охватывают часть
          практики РК‑1 и РК‑2. Генератор предлагает по 12 вариантов для каждой
          темы. В каждом варианте две задачи.
        </p>
        <p>
          Интерфейс проверен в Chromium, на эмуляторе Android и симуляторе
          iPhone. Реальные телефоны пока не проверены. Гость хранит код сессии и
          очередь попыток на устройстве. Сервер хранит историю в SQLite.
          Устройства связываются по одноразовому коду.
        </p>
        <button className="link" onClick={() => go('practice')}>
          Открыть генератор задач
        </button>
      </div>
      <div className="panel">
        <h2>Как использовали ИИ</h2>
        <p>
          ИИ помог подготовить код, задания и автоматические проверки. Ответы
          сверяются математическими правилами. Учебная модель подключается
          отдельно и может объяснить текущий шаг. Без ключа доступны локальные
          подсказки. Для учебных материалов нужна проверка преподавателем.
        </p>
        <h2>Проверка на студентах</h2>
        <p>
          Очное тестирование ещё не проведено. Здесь появятся наблюдения и
          сравнение экранов до и после доработок.
        </p>
      </div>
      <Share publicUrl={publicUrl} />
      <Install />
      {s.demo && (
        <button
          className="link"
          onClick={async () => {
            if (confirm('Очистить только этот демонстрационный профиль?')) {
              await act({ op: 'reset', confirm: true })
              go('home')
            }
          }}
        >
          Сбросить демосессию
        </button>
      )}
    </section>
  )
}
