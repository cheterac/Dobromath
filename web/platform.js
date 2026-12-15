import { Capacitor, registerPlugin } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { summary } from '../shared/study.js'
import { App } from '@capacitor/app'
export const os = Capacitor.getPlatform()
export const native = Capacitor.isNativePlatform()
export const device =
  localStorage.device || (localStorage.device = crypto.randomUUID())
export async function permission() {
  if (native)
    return (await LocalNotifications.requestPermissions()).display === 'granted'
  return (
    'Notification' in window &&
    (await Notification.requestPermission()) === 'granted'
  )
}
let noticeKey = ''
export async function schedule(state) {
  if (!native) return
  const p = state?.prefs,
    t = state && summary(state)
  const key = JSON.stringify([p, t?.day, t?.all, t?.ids])
  if (key === noticeKey) return
  noticeKey = key
  const id = 3170
  if ((await LocalNotifications.checkPermissions()).display !== 'granted')
    return
  await LocalNotifications.cancel({ notifications: [{ id }] })
  if (p?.channel !== 'app' || p.device !== device || t.all || !t.ids.length)
    return
  const { time, quietFrom: a, quietTo: b } = p
  if (a < b ? time >= a && time < b : a !== b && (time >= a || time < b)) return
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: p.zone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  })
  let at = new Date(Math.ceil(Date.now() / 60000) * 60000)
  for (let n = 0; n < 1500; n++, at.setMinutes(at.getMinutes() + 1)) {
    if (clock.format(at) !== time) continue
    if (
      new Intl.DateTimeFormat('sv-SE', { timeZone: p.zone }).format(at) ===
      t.day
    )
      await LocalNotifications.schedule({
        notifications: [
          {
            id,
            title: 'Dobromath',
            body: 'Пора открыть сегодняшнее занятие',
            schedule: { at },
          },
        ],
      })
    break
  }
}
const plugin = registerPlugin('StudyWidget')
let last = ''
export function snapshot(w) {
  if (!native) return
  const k = JSON.stringify({ ...w, updated: 0 })
  if (last !== k) {
    last = k
    plugin.sync({ value: w ? JSON.stringify(w) : '' }).catch(() => {
      last = ''
    })
  }
}
export const prefix = native ? '' : import.meta.env?.BASE_PATH || ''
export const appPath = () => location.pathname.slice(prefix.length) || '/'
export const api = native
  ? process.env.MOBILE_API ||
    (os === 'android' ? 'http://10.0.2.2:3170' : 'http://127.0.0.1:3170')
  : prefix
export async function platform(go, launch) {
  if (native) {
    const open = ({ url }) => {
      const u = new URL(url)
      go(u.protocol === 'dobromath:' ? u.host + u.pathname : u.pathname)
    }
    App.addListener('appUrlOpen', open)
    App.addListener('backButton', () =>
      history.length > 1 ? history.back() : App.minimizeApp(),
    )
    const url = await App.getLaunchUrl()
    if (url?.url) open(url)
    LocalNotifications.addListener('localNotificationActionPerformed', () =>
      go('today'),
    )
  }
  if (
    appPath().startsWith('/telegram') ||
    !location.hash.includes('tgWebAppData')
  )
    return
  const script = document.createElement('script')
  script.src = 'https://telegram.org/js/telegram-web-app.js'
  script.onload = async () => {
    const app = window.Telegram.WebApp
    app.ready()
    app.expand()
    app.BackButton.show()
    app.BackButton.onClick(() =>
      appPath() === '/' ? app.close() : history.back(),
    )
    const height = () =>
      document.documentElement.style.setProperty(
        '--tg-height',
        app.viewportHeight + 'px',
      )
    height()
    app.onEvent('viewportChanged', height)
    const r = await launch({ op: 'mini', data: app.initData })
    if (r) go(appPath())
  }
  document.head.appendChild(script)
}

export async function hasReminders(prefs, bot, linked) {
  if (prefs.channel === 'telegram') return !!(bot && linked)
  if (prefs.channel !== 'app' || prefs.device !== device) return false
  if (!native)
    return 'Notification' in window && Notification.permission === 'granted'
  try {
    return (await LocalNotifications.checkPermissions()).display === 'granted'
  } catch {
    return false
  }
}
