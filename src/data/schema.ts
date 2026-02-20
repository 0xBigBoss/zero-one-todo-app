import { createSchema } from '@rocicorp/zero'
import { schema as todo } from './models/todo'
import { schema as beatCell } from './models/beatCell'
import { schema as presence } from './models/presence'
import { schema as activity } from './models/activity'

export const schema = createSchema({
  tables: [todo, beatCell, presence, activity],
  relationships: [],
})

export type Schema = typeof schema
