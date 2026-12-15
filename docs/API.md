# Как клиенты обмениваются данными

В [типах запросов](../shared/api.d.ts) описан POST /api. Тело и ответ в JSON. В запросах после guest передаётся Authorization с типом Bearer и непрозрачным токеном из первого ответа. Сервер определяет профиль по хешу токена. В клиенте общий код вызова находится в web/client.js. В боте тот же обработчик принимает идентификатор уже привязанного профиля.

Пример из корня проекта для новой сессии, Node 24+. Скрипт создаёт локального гостя, решает первую задачу и принимает план.

```js
import {envelope,summary} from './shared/study.js'
let token='', state
async function api(event) {
  const res=await fetch('http://127.0.0.1:3170/api',{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify(event)
  })
  const data=await res.json()
  if(!res.ok) throw Error(data.error)
  state=data.state
  token=data.token||token
  return data
}
await api({op:'guest'})
const view=await api({op:'get'})
console.log(summary(view.state).n,view.widget)
await api(envelope(state,'square','open'))
const hint=await api(envelope(state,'square','hint'))
console.log(hint.state.runs.square)
await api(envelope(state,'square','direct'))
const attempt=envelope(state,'square','attempt','4')
await api(attempt)
console.log((await api(attempt)).duplicate)
await api(envelope(state,'square','open'))
console.log(state.runs.square.stage)
const {draft}=await api({op:'parse',text:'До РК-1 три дня. Сегодня 10 минут, завтра 20, потом 15'})
await api({op:'accept',draft:draft.id,base:draft.base})
console.log(state.done,state.mastered,state.plan.version,(await api({op:'get'})).widget)
```

Сервер возвращает актуальное состояние и один из результатов шага. format сообщает об ошибке ввода без записи математической ошибки. wrong оставляет текущий шаг. correct переводит дальше. finished открывает итог. duplicate означает повтор уже обработанного идентификатора. Повторять сетевую отправку нужно с прежним идентификатором.

401 требует нового входа. 403 означает истёкший или использованный код либо недоступную операцию. 409 сообщает о смене шага или версии плана. Получи get, сравни текущую версию с черновиком и пересобери его. При недоступной сети тренировки идут через shared/study.js с очередью в хранилище клиента. Сервер проверяет события повторно. В спорных случаях клиент показывает несинхронизированные строки в профиле. Контрольные требуют связи.

В базе server/001.sql хранятся профили, отдельные сессии, одноразовые коды, журнал ключей идемпотентности и отметки отправки напоминаний. Миграция выполняется при запуске. Попытки и состояния упражнений принадлежат конкретному профилю. Версия каталога 1. При изменении условия выпускай новую версию, сохраняя исходный tex и старый обработчик для офлайн-событий.
