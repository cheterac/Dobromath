export type Lesson =
  | 'sub'
  | 'square'
  | 'root'
  | 'review'
  | 'exam'
  | 'cancel'
  | 'chain'
  | 'hospital'
  | 'area'
  | 'order'
  | 'continuity'
  | 'product'
  | 'asymptote'
  | 'series'
export interface Prefs {
  zone: string
  channel: 'app' | 'off' | 'telegram'
  device: string
  time: string
  quietFrom: string
  quietTo: string
  reduce: boolean
  sound: boolean
}
export interface Block {
  id: Lesson
  date: string
  min: number
  title: string
  criterion: string
}
export interface Draft {
  id: string
  base: number
  deadline: string
  zone: string
  target: string
  days: Array<{ date: string; limit: number; blocks: Block[] }>
  why: string
  missing: string[]
  budgets: number[]
  topic?: Lesson
}
export interface Widget {
  updated: number
  days: string
  selected: string
  lit: boolean
  goal: string
  finished: boolean
  title: string
  detail: string
}
export interface Progress {
  name: string
  demo: boolean
  rev: number
  prefs: Prefs
  done: Partial<Record<Lesson, string[]>>
  skipped: Lesson[]
  dates: string[]
  selected: Lesson
  mastered: Partial<Record<Lesson, { day: string; tex: string; time: number }>>
  runs: Partial<
    Record<
      Lesson,
      {
        stage: number
        index: number
        round: number
        extra: number
        guided: boolean
        help: boolean
        finished?: boolean
        skill: Lesson
      }
    >
  >
  attempts: Array<
    Event & {
      answer: string
      day: string
      ok: boolean
      tex: string
      note: string
      help: boolean
      skill: string
    }
  >
  plan: (Draft & { version: number }) | null
  draft: Draft | null
  linked: boolean
}
export interface Event {
  id: string
  lesson: Lesson
  task?: string
  version: 1
  time: number
  zone?: string
  step?: string | number
  value?: number | string | Record<string, number>
}
export type Request =
  | {
      op: 'guest' | 'get' | 'code' | 'logout' | 'telegram' | 'unlink' | 'notify'
    }
  | { op: 'register'; name: string }
  | { op: 'reset'; confirm: true }
  | { op: 'preview'; code: string }
  | { op: 'login'; code: string; confirm: string }
  | { op: 'mini'; data: string }
  | { op: 'settings'; prefs: Partial<Prefs> }
  | (Event & {
      op:
        | 'open'
        | 'again'
        | 'variant'
        | 'attempt'
        | 'skip'
        | 'undo'
        | 'hint'
        | 'direct'
        | 'support'
        | 'ask'
        | 'graph'
        | 'case'
        | 'examSave'
        | 'submit'
      text?: string
      input?: string
      index?: number
    })
  | {
      op: 'draft'
      deadline: string
      target: string
      budgets: number[]
      topic?: Lesson
    }
  | { op: 'parse'; text: string }
  | { op: 'accept'; draft: string; base: number }
  | { op: 'reject'; draft: string }
  | {
      op: 'begin' | 'ticketAnswer' | 'handin'
      key: 'rk1a' | 'rk1b' | 'rk2a' | 'rk2b'
      start?: number
      index?: number
      value?: string
    }
  | {
      op: 'raceStart' | 'raceAnswer' | 'raceStop'
      subject: 'math'
      level: 1 | 2
      start?: number
      value?: string
      index?: number
    }
export type Response =
  | {
      state: Progress
      now: number
      widget: Widget
      token?: string
      ai: boolean
      bot: boolean
      publicUrl: string
      code?: string
      link?: string
      preview?: string
      duplicate?: boolean
      draft?: Draft
      question?: string
      format?: string
      wrong?: string
      correct?: string
      finished?: boolean
      reply?: { mode: string; text: string; lines: string[]; source: string }
    }
  | { error: string }
  | { logout: true }
