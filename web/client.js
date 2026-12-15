import { names } from '../shared/catalog.js'
import {
  apply,
  mathState,
  freshState,
  widget,
  summary,
} from '../shared/study.js'
import { native, api, snapshot, schedule } from './platform.js'
import { CapacitorHttp } from '@capacitor/core'
export { native }
export const base = window.DOBRO_API || api
// The installed apps already store this VPS's sessions and offline work
// under its original URL. Keep that key across the production domain change.
const storageBase =
  native && base === 'https://dobromath.online'
    ? 'https://art14st.clodocd.com/dobromath'
    : base
const cache = 'dobromath.v1' + (storageBase ? ':' + storageBase : '')
let data = JSON.parse(localStorage.getItem(cache) || 'null') || {
  state: freshState(),
  queue: [],
}
mathState(data.state)
if (data.conflicts)
  data.conflicts = data.conflicts.filter(
    (e) => !e.lesson || Object.hasOwn(names, e.lesson),
  )
data.queue = data.queue.filter(
  (e) => !e.lesson || Object.hasOwn(names, e.lesson),
)
export const get = () => data
let watching = () => {},
  busy = Promise.resolve()
export function watch(fn) {
  watching = fn
}
function update(value) {
  data = { ...data, ...value }
  localStorage.setItem(cache, JSON.stringify(data))
  schedule(data.logout || data.expired ? null : data.state).catch(() => {})
  snapshot(data.logout || data.expired ? null : widget(data.state))
  watching(data)
}
class ConnectionError extends Error {}

async function request(e) {
  const slow = [
    'ask',
    'passwordLogin',
    'telegramRegister',
    'telegramReset',
  ].includes(e.op)
  if (native) {
    const r = await CapacitorHttp.post({
      url: base + '/api',
      data: e,
      headers: {
        Authorization: 'Bearer ' + (data.token || ''),
        'Content-Type': 'application/json',
      },
      // On iOS Capacitor uses connectTimeout for the entire URL request.
      connectTimeout: slow ? 18000 : 6000,
      readTimeout: 20000,
    }).catch(() => {
      throw new ConnectionError('Нет связи')
    })
    if (r.status === 401) update({ expired: true })
    if (r.status !== 200)
      throw Object.assign(Error(r.data?.error || 'Ошибка соединения'), {
        status: r.status,
      })
    return r.data
  }
  const res = await fetch(base + '/api', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + (data.token || ''),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(e),
    signal: AbortSignal.timeout(slow ? 18000 : 5000),
  }).catch(() => {
    throw new ConnectionError('Нет связи')
  })
  const json = await res.json().catch((err) => {
    if (err instanceof SyntaxError) throw err
    throw new ConnectionError('Нет связи')
  })
  if (!res.ok) {
    if (res.status === 401) update({ expired: true })
    throw Object.assign(Error(json.error), { status: res.status })
  }
  return json
}
export function drafts(clear = false) {
  if (clear)
    for (const k of Object.keys(localStorage))
      if (k.startsWith('input.')) localStorage.removeItem(k)
}
async function online(e) {
  if (e.op === 'telegramRegister' || e.op === 'telegramReset') {
    const result = await request(e)
    if (
      e.op === 'telegramReset' &&
      data.state.telegramAccount &&
      data.state.name === '@' + result.username
    ) {
      drafts(true)
      update({
        token: null,
        state: freshState(),
        expired: false,
        logout: true,
        queue: [],
        conflicts: [],
      })
    }
    return result
  }
  if (!data.token) {
    const r = await request({ op: 'guest' })
    update(
      data.queue.length
        ? { token: r.token, logout: false }
        : { ...r, logout: false },
    )
  }
  while (data.queue.length) {
    const [first, ...rest] = data.queue
    try {
      const out = await request(first)
      update(
        rest.length ? { queue: rest } : { ...out, queue: rest, offline: false },
      )
    } catch (err) {
      if (err.status === 409) {
        const latest = await request({ op: 'get' })
        const rejected = data.queue.filter((x) => x.lesson === first.lesson)
        const queue = data.queue.filter((x) => x.lesson !== first.lesson)
        update({
          ...latest,
          queue,
          conflicts: [...(data.conflicts || []), ...rejected],
          offline: false,
        })
        throw Error(
          'Урок изменился на другом устройстве. Ответы сохранены в профиле для сверки.',
          { cause: err },
        )
      }
      throw err
    }
  }
  if (e.op === 'passwordLogin') {
    const { token } = await request(e)
    localStorage.removeItem('speed')
    drafts(true)
    update({
      token,
      state: freshState(),
      queue: [],
      conflicts: [],
      expired: false,
      logout: false,
    })
    e = { op: 'get' }
  }
  const out = await request(e)
  if (out.logout) {
    localStorage.removeItem('speed')
    drafts(true)
    update({
      state: freshState(),
      token: null,
      queue: [],
      conflicts: [],
      logout: true,
      expired: false,
    })
    return out
  }
  if (e.op === 'reset' || e.op === 'login') localStorage.removeItem('speed')
  if (['login', 'reset'].includes(e.op)) {
    drafts(true)
    update({ conflicts: [] })
  }
  const { state, token, ai, bot, publicUrl, now } = out
  update({
    state,
    publicUrl,
    offset: now - Date.now(),
    token: token || data.token,
    ai,
    bot,
    telegramAuth: out.telegramAuth,
    offline: false,
    logout: false,
    expired: false,
  })
  return out
}
export function execute(e) {
  const run = async () => {
    try {
      return await online(e)
    } catch (err) {
      if (!(err instanceof ConnectionError)) throw err
      update({ offline: true })
      if (e.op === 'get') return data
      if (
        e.lesson === 'exam' ||
        ![
          'open',
          'again',
          'variant',
          'attempt',
          'skip',
          'undo',
          'support',
          'case',
          'graph',
          'direct',
          'hint',
          'ask',
        ].includes(e.op)
      )
        throw Error('Для этого действия нужно подключение к сети.')
      const state = structuredClone(data.state)
      const result = apply(state, e)
      update({ state, queue: [...data.queue, e] })
      return { state, ...result }
    }
  }
  busy = busy.then(run, run)
  return busy
}
export function newSession() {
  if (data.queue.length)
    localStorage.setItem('pending.' + Date.now(), JSON.stringify(data.queue))
  drafts(true)
  update({
    state: freshState(),
    token: null,
    queue: [],
    conflicts: [],
    logout: true,
    expired: false,
  })
  return execute({ op: 'get' })
}
if (!native && 'serviceWorker' in navigator)
  navigator.serviceWorker.register(api + '/sw.js').catch(() => {})
