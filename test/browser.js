import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const base = 'http://127.0.0.1:3179'
mkdirSync('tmp', { recursive: true })
const dbfile = 'tmp/test-' + crypto.randomUUID() + '.db'
const server = spawn(process.execPath, ['server/index.js'], {
  env: {
    ...process.env,
    PORT: '3179',
    DB_FILE: dbfile,
    TELEGRAM_TOKEN: '',
    AI_TOKEN: '',
    PUBLIC_URL: base,
  },
  stdio: 'inherit',
})
mkdirSync('docs/screens', { recursive: true })
const b = await chromium.launch()
try {
  const page = await b.newPage({
    viewport: { width: 1216, height: 816 },
    reducedMotion: 'reduce',
  })
  const p = page
  p.on('pageerror', (e) => console.error('UI', e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  p.setDefaultTimeout(3800)
  const click = (name) =>
    p.getByRole('button', { name, exact: true }).first().click()
  const shot = async (n) => {
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: 'docs/screens/' + n + '.png', fullPage: true })
  }
  const check = async (str) =>
    p.getByText(str, { exact: false }).first().waitFor({ state: 'visible' })
  const answer = async (n) => {
    await p.locator('.answer input').fill(String(n))
    await p.locator('.answer input').press('Enter')
  }
  await p.goto(base)
  await check('План на сегодня')
  await shot('home-1216')
  await p.locator('.map .node').nth(1).click()
  await check('Твой ответ')
  await shot('lesson-1216')
  await click('Не знаю, с чего начать')
  await p.locator('.choices button').nth(1).click()
  await check('Как разложить')
  await p.locator('.choices button').nth(1).click()
  await check('Свободный член')
  await click('Сравнить на графике')
  await check('3,9')
  await shot('graph')
  await click('Сохранить в тетрадь')
  await p.locator('.choices button').first().click()
  await check('Что останется')
  await p.locator('.choices button').nth(2).click()
  await answer('4')
  await check('Реши самостоятельно')
  await answer('−6')
  await check('Урок пройден')
  await p.locator('.links button').nth(2).click()
  await check('Получилось самостоятельно')
  await p.reload()
  await check('Получилось самостоятельно')
  await p.getByText('Сравнить на графике').first().click()
  await check('3,9')
  console.log('График, тетрадь и освоение проверены')
  await p.goto(base + '/about')
  await check('Попробовать')
  const qr = await p.locator('.qr').getAttribute('src')
  const png = PNG.sync.read(Buffer.from(qr.split(',')[1], 'base64'))
  const decoded = jsQR(
    new Uint8ClampedArray(png.data),
    png.width,
    png.height,
  ).data
  assert.equal(decoded, base + '/lesson/square')
  const fresh = await b.newPage()
  await fresh.goto(decoded)
  await fresh.getByText('Вычисли предел').waitFor({ timeout: 4000 })
  await fresh.close()
  await click('Режим проектора')
  await p.setViewportSize({ width: 1440, height: 950 })
  await p.goto(base + '/theory/series')
  await check('Ряд Маклорена')
  await shot('projector-1440')
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    1440,
  )
  await click('Выключить режим проектора')
  console.log('QR и проектор')
  await p.goto(base + '/lesson/root')
  await check('Твой ответ')
  await p.locator('.answer input').fill('−')
  await click('Спросить')
  await p.locator('.help input').fill('Почему здесь минус?')
  await p.locator('.help form button').click()
  await check('оба знака')
  await click('К задаче')
  assert.equal(await p.locator('.answer input').inputValue(), '−')
  await click('Теория')
  await check('Разбор примера')
  await click('К текущей строке')
  assert.equal(await p.locator('.answer input').inputValue(), '−')
  await p.goto(base + '/lesson/square')
  await click('Ещё вариант')
  await check('Твой ответ')
  for (const w of [360, 380, 390, 768, 1024, 1216, 1440]) {
    await p.setViewportSize({ width: w, height: 816 })
    for (const path of ['/lesson/root', '/', '/lesson/square']) {
      await p.goto(base + path)
      await p.locator('header').waitFor()
      if (path !== '/') await check('Твой ответ')
      await p.evaluate(() => document.fonts.ready)
      const size = await p.evaluate(() => [
        document.documentElement.scrollWidth,
        ...Array.from(document.querySelectorAll('.question>.math')).map(
          (el) => el.scrollWidth - el.clientWidth,
        ),
      ])
      assert((size[1] || 0) <= 2, JSON.stringify({ w, path, size }))
      assert(size[0] <= w)
      if (path === '/lesson/root' || w === 380 || w === 1216)
        await shot((path === '/' ? 'home' : path.split('/').pop()) + '-' + w)
    }
  }
  await p.setViewportSize({ width: 360, height: 816 })
  await p.goto(base + '/lesson/root')
  await check('Твой ответ')
  await p.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  await p.waitForTimeout(100)
  await shot('large-360')
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    360,
  )
  console.log('Адаптация')
  const phone = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  phone.setDefaultTimeout(5000)
  await phone.goto(base)
  await phone.locator('.hero .skip').tap()
  await phone.locator('.answer input').waitFor()
  assert.equal(new URL(phone.url()).pathname, '/lesson/square')
  await phone.getByText('Отменить', { exact: true }).tap()
  await phone.waitForURL('**/lesson/sub')
  const mobileNumber = async (keys) => {
    for (const k of keys)
      await phone.getByRole('button', { name: k, exact: true }).tap()
    await phone.locator('.answer .primary').tap()
  }
  await mobileNumber('5')
  await phone.getByText('Реши самостоятельно').waitFor()
  await mobileNumber('−5')
  await phone.locator('.final').waitFor()
  await phone.locator('.final .primary').tap()
  await phone.getByText('1 из 3').first().waitFor()
  await phone.locator('.map .node').nth(1).tap()
  await phone.locator('.answer input').waitFor()
  await phone.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await phone.context().setOffline(true)
  await phone.reload()
  await phone.locator('.answer input').waitFor()
  await mobileNumber('4')
  await phone.getByText('Реши самостоятельно').waitFor()
  await mobileNumber('−6')
  await phone.locator('.final').waitFor()
  await phone.context().setOffline(false)
  await phone.locator('.status').waitFor({ state: 'hidden', timeout: 10000 })
  await phone.goto(base)
  await phone.getByText('2 из 3').first().waitFor()
  await phone.reload()
  await phone.getByText('2 из 3').first().waitFor()
  await phone.getByText('1 день', { exact: true }).waitFor()
  await phone.close()
  console.log('Сенсорный ввод, отмена пропуска, цель 2/3, офлайн')
  await p.setViewportSize({ width: 1216, height: 816 })
  await p.goto(base + '/case/chain')
  await check('Найди первый')
  await p.locator('.line').nth(1).click()
  await check('Почему этот шаг')
  await p.locator('.line').nth(4).click()
  await check('Исправь только строку')
  await p.locator('.line').nth(3).click()
  await check('Твой ответ')
  await answer('24')
  await p.locator('.final').waitFor()
  await p.goto(base + '/tickets/rk1a')
  await click('Начать билет')
  await p.locator('.page form input').fill('5')
  await click('Сохранить ответ')
  await check('Ответ сохранён')
  await p.reload()
  await check('Сохранить ответ')
  assert.equal(await p.locator('.page form input').inputValue(), '5')
  await shot('ticket')
  p.once('dialog', (d) => d.accept())
  await click('Сдать билет')
  await check('3 из 16 баллов')
  await p.goto(base + '/speed')
  await click('Старт')
  await p.locator('.page form input').waitFor()
  await p.waitForTimeout(1100)
  await p.reload()
  await check('задача 1/5')
  for (const a of [3, -9, 8, 10, 6]) {
    await p.locator('.page form input').fill(String(a))
    await click('Ответить')
  }
  await check('Точность 100%')
  await p.reload()
  await check('Рекорд · 5/5')
  console.log('Кейс, черновик билета, сдача, рекорд')
  await p.goto(base + '/tickets/rk2b')
  await click('Начать билет')
  await p.locator('.page form input').fill('3')
  await click('Сохранить ответ')
  await check('Ответ сохранён')
  const db = new DatabaseSync(dbfile)
  db.prepare(
    "UPDATE profiles SET body=json_set(body,'$.tests.rk2b.end',?) WHERE json_extract(body,'$.tests.rk2b.start') IS NOT NULL",
  ).run(Date.now() + 1800)
  await p.reload()
  await check('6 из 16 баллов')
  await p.reload()
  await check('6 из 16 баллов')
  db.close()
  console.log('Автосдача после сокращения срока в тестовой БД')
  await p.goto(base + '/profile')
  await p.locator('input[maxlength="40"]').fill('Учебный профиль')
  await click('Создать профиль')
  await click('Получить код')
  const code = await p.getByText(/^[0-9]{8}$/).innerText()
  const second = await b.newPage({
    viewport: { width: 380, height: 816 },
    hasTouch: true,
    isMobile: true,
  })
  second.setDefaultTimeout(5000)
  await second.goto(base + '/profile')
  await second.getByRole('button', { name: 'Войти по коду' }).click()
  await second.locator('input[inputmode=numeric]').fill(code)
  await second.getByRole('button', { name: 'Проверить код' }).click()
  await second.getByRole('button', { name: 'Объединить и войти' }).click()
  await second.getByText('Вход на другом устройстве').waitFor()
  await second.goto(base + '/notes')
  await second
    .getByText('Получилось самостоятельно', { exact: false })
    .first()
    .waitFor()
  await second.close()
  console.log('Перенос между двумя раздельными сессиями')
  await p.goto(base + '/plan')
  await p
    .getByLabel('Запрос планировщику')
    .fill('До РК-1 три дня. Сегодня есть 10 минут, завтра 20, потом 15')
  await click('Предложить план')
  await click('Принять')
  await check('Текущий план')
  await p.getByLabel('Запрос планировщику').fill('Завтра смогу только 5 минут')
  await click('Предложить план')
  await check('20 → 5')
  await click('Отмена')
  await check('20 мин')
  await p.goto(base + '/')
  await p.reload()
  await check('План на сегодня')
  await click('Генератор задач')
  await check('Все темы')
  await shot('practice')
  await p.goto(base + '/profile')
  await check('Мой прогресс')
  assert.equal(await p.locator('.bell').count(), 0)
  console.log('План, отмена и новые упражнения')
  const clean = await b.newPage({
    viewport: { width: 380, height: 816 },
    hasTouch: true,
  })
  clean.setDefaultTimeout(4000)
  await clean.goto(base)
  await clean.locator('header').waitFor()
  await clean.screenshot({ path: 'docs/screens/start-mobile.png' })
  await clean.goto(base + '/profile')
  await clean.locator('.accountTabs').waitFor()
  await clean.screenshot({
    path: 'docs/screens/profile-mobile.png',
    fullPage: true,
  })
  await clean.goto(base)
  await clean.locator('header').waitFor()
  const keys = async (v) => {
    await clean.locator('.answer input').fill(v)
    await clean.locator('.answer input').press('Enter')
  }
  for (const [idx, a1, a2] of [
    [0, '5', '−5'],
    [1, '4', '−6'],
    [2, '-1', '2'],
    [3, '10', '−8'],
  ]) {
    await clean.locator('.map .node').nth(idx).click()
    await keys(a1)
    await clean.getByText('Реши самостоятельно').waitFor()
    await keys(a2)
    await clean.locator('.final').waitFor()
    await clean.locator('.final .primary').click()
    await clean
      .getByText(Math.min(idx + 1, 3) + ' из 3')
      .first()
      .waitFor()
  }
  await clean.locator('.map .node').nth(4).click()
  assert.equal(await clean.getByText('Я знаю!').count(), 0)
  await keys('3')
  await clean.getByText('Задача 2', { exact: true }).first().waitFor()
  await clean.waitForTimeout(100)
  await keys('12')
  await clean.getByRole('button', { name: 'Сдать мини-РК' }).click()
  await clean.locator('.final').waitFor()
  await clean.locator('.final .primary').click()
  await clean.getByText('3 из 3').first().waitFor()
  await clean
    .getByRole('button', { name: 'Повторить', exact: true })
    .first()
    .waitFor()
  await clean.close()
  console.log('Полный маршрут · 0/3 → 3/3 и две дополнительные темы')
} finally {
  await b.close()
  server.kill()
}
