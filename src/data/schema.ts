import { createSchema } from '@rocicorp/zero'
import { schema as todo } from './models/todo'

export const schema = createSchema({
  tables: [todo],
  relationships: [],
})

export type Schema = typeof schema
