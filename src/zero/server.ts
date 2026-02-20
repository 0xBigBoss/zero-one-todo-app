import { createZeroServer } from 'on-zero/server'
import { schema } from '~/src/data/schema'
import { models } from '~/src/data/generated/models'
import { queries } from '~/src/data/generated/syncedQueries'

const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  throw new Error('DATABASE_URL is required')
}

export const zeroServer = createZeroServer({
  schema,
  models,
  database: DATABASE_URL,
  queries,
  createServerActions: () => ({}),
})
