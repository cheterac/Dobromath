import { tutor } from '../shared/study.js'
import { controls } from '../shared/catalog.js'
export const modelEnabled = () =>
  !!(process.env.AI_TOKEN && process.env.AI_MODEL && process.env.AI_URL)
export function lessonReply(s, id, text, input) {
  const answer = tutor(s, id, text, input)
  const search = Object.entries(controls).filter(([title]) =>
    text.toLowerCase().includes(title.toLowerCase()),
  )
  answer.context.references = search.map(([, c]) => [c.file, c.pages, c.topics])
  return answer
}
export async function explain(reply, question) {
  const { context, ...data } = reply
  if (modelEnabled())
    try {
      const res = await fetch(process.env.AI_URL, {
        method: 'POST',
        signal: AbortSignal.timeout(14000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + process.env.AI_TOKEN,
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL,
          messages: [
            {
              role: 'system',
              content:
                'Ты репетитор по матанализу. Говори на ты. Дай короткую подсказку и вопрос по последнему шагу. Если есть лишь неверный итог, попроси предыдущую строку. Не выдумывай ошибку. Не выдавай ответ без явного запроса разбора. Не меняй расписание и оценки. Формулы пиши между знаками $. Источники добавит программа.',
            },
            { role: 'user', content: JSON.stringify({ question, context }) },
          ],
        }),
      })
      const text = (await res.json()).choices?.[0]?.message?.content
      if (res.ok && typeof text === 'string' && text.trim())
        return { ...data, text, mode: 'ИИ' }
    } catch {}
  return { ...data, mode: 'Подсказка урока' }
}
