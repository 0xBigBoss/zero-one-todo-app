import type { TableInsertRow, TableUpdateRow } from 'on-zero'
import type * as schema from './tables'

export type Activity = TableInsertRow<typeof schema.activity>
export type ActivityUpdate = TableUpdateRow<typeof schema.activity>

export type BeatCell = TableInsertRow<typeof schema.beatCell>
export type BeatCellUpdate = TableUpdateRow<typeof schema.beatCell>

export type BeatState = TableInsertRow<typeof schema.beatState>
export type BeatStateUpdate = TableUpdateRow<typeof schema.beatState>

export type Pixel = TableInsertRow<typeof schema.pixel>
export type PixelUpdate = TableUpdateRow<typeof schema.pixel>

export type Presence = TableInsertRow<typeof schema.presence>
export type PresenceUpdate = TableUpdateRow<typeof schema.presence>

export type Todo = TableInsertRow<typeof schema.todo>
export type TodoUpdate = TableUpdateRow<typeof schema.todo>
