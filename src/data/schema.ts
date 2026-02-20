import { createSchema } from '@rocicorp/zero'
import { schema as todo } from './models/todo'
import { schema as beatCell } from './models/beatCell'

export const schema = createSchema({
  tables: [todo, beatCell],
  relationships: [],
})

export type Schema = typeof schema
