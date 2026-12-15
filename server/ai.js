import { tutor } from '../shared/study.js'
import { controls, readNumber } from '../shared/catalog.js'
import { acceptsQuestion, outside, policy, readReply } from './tutor-policy.js'

function endpoint() {
  const { AI_TOKEN, AI_MODEL, AI_URL } = process.env
  if (!AI_TOKEN?.trim() || !AI_MODEL?.trim() || !AI_URL?.trim()) return
  try {
    const url = new URL(AI_URL)
    if (
      !['https:', 'http:'].includes(url.protocol) ||
      url.username ||
      url.password
    )
      return
    if (/\/v1\/?$/.test(url.pathname))
      url.pathname = url.pathname.replace(/\/?$/, '/chat/completions')
    return url
  } catch {
    return
  }
}
export const modelEnabled = () => !!endpoint()

export function lessonReply(s, id, text, input) {
  // The answer field accepts numeric expressions, never free-form instructions.
  const value =
    typeof input === 'string' && !readNumber(input).error ? input : undefined
  const answer = tutor(s, id, text, value)
  const search = Object.entries(controls).filter(([title]) =>
    text.toLowerCase().includes(title.toLowerCase()),
  )
  answer.context.references = search.map(([, c]) => [c.file, c.pages, c.topics])
  return answer
}

// Bound concurrent work and the number of paid calls across all guest sessions and the bot.
let active = 0
const calls = []
function reserve() {
  const now = Date.now()
  while (calls.length && calls[0] <= now - 60_000) calls.shift()
  if (active >= 5 || calls.length >= 30) return false
  calls.push(now)
  active++
  return true
}
export async function explain(reply, question) {
  if (!acceptsQuestion(question)) return outside()
  const { context, text, source, lines = [] } = reply
  const fallback = { mode: 'Подсказка урока', text, lines, source }
  const url = endpoint()
  if (!url || !reserve()) return fallback
  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(14000),
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.AI_TOKEN,
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        max_tokens: 800,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: policy },
          { role: 'user', content: JSON.stringify({ question, context }) },
        ],
      }),
    })
    if (!res.ok) {
      console.warn('Dobromath AI · HTTP', res.status)
      return fallback
    }
    const choice = (await res.json()).choices?.[0]
    if (choice?.finish_reason !== 'stop') return fallback
    const safe = readReply(choice.message)
    if (!safe) return fallback
    return safe.mode === 'ИИ' ? { ...safe, source, lines } : safe
  } catch {
    return fallback
  } finally {
    active--
  }
}
