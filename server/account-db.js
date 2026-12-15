import { accountRepo } from './account.js'
export function localAccounts(db) {
  return accountRepo(
    {
      prepare(sql) {
        const stmt = db.prepare(sql)
        return {
          bind(...params) {
            return {
              first: () => stmt.get(...params),
              run: () => ({ meta: stmt.run(...params) }),
            }
          },
        }
      },
      batch(queries) {
        db.exec('BEGIN IMMEDIATE')
        try {
          const out = queries.map((q) => q.run())
          db.exec('COMMIT')
          return out
        } catch (e) {
          db.exec('ROLLBACK')
          throw e
        }
      },
    },
    false,
  )
}
