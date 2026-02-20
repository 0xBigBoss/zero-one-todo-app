import type { TableInsertRow, TableUpdateRow } from 'on-zero'
import type * as schema from './tables'

export type BeatCell = TableInsertRow<typeof schema.beatCell>
export type BeatCellUpdate = TableUpdateRow<typeof schema.beatCell>

export type Todo = TableInsertRow<typeof schema.todo>
export type TodoUpdate = TableUpdateRow<typeof schema.todo>
