const call = async (method, body = {}) => {
  const r = await fetch(
    'https://api.telegram.org/bot' + process.env.TELEGRAM_TOKEN + '/' + method,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    },
  )
  if (!r.ok) throw Error(method + ' HTTP ' + r.status)
  const { ok, result } = await r.json()
  if (!ok) throw Error(method + ' failed')
  return result
}
try {
  const me = await call('getMe')
  if (
    me.username !== 'dobromath_bot' ||
    me.username !== process.env.TELEGRAM_NAME
  )
    throw Error('Неверный бот')
  const hook = await call('getWebhookInfo')
  const old = hook.url && new URL(hook.url)
  const target = process.env.PUBLIC_URL + '/telegram'
  if (process.argv.includes('--menu')) {
    if (
      ![
        'https://art14st.clodocd.com/dobromath/telegram',
        'https://dobromath.online/telegram',
      ].includes(target)
    )
      throw Error('Unexpected public URL')
    await call('setChatMenuButton', {
      menu_button: {
        type: 'web_app',
        text: 'Аккаунт',
        web_app: { url: target },
      },
    })
  }
  const menu = await call('getChatMenuButton')
  console.log({
    bot: me.username,
    webhook: old?.hostname || 'off',
    pending: hook.pending_update_count,
    menu: menu.web_app?.url?.split('?')[0],
  })
  if (process.argv.includes('--activate')) {
    if (old && old.hostname !== 'dobromath.affablenote64.chatgpt.site')
      throw Error('Webhook другого проекта')
    if (old) await call('deleteWebhook', { drop_pending_updates: false })
    console.log('Telegram polling enabled')
  }
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
}
