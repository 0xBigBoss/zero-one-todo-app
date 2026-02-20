import { number, string, boolean, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'
import { parseModelId } from '../modelValidation'

export const schema = table('beat_cell')
  .columns({
    id: string(),
    rowIdx: number().from('row_idx'),
    colIdx: number().from('col_idx'),
    active: boolean(),
  })
  .primaryKey('id')

export const permissions = serverWhere('beat_cell', (_eb, auth) =>
  Boolean(auth?.id),
)

export const mutate = mutations(schema, permissions, {
  async toggle(ctx, props: { id: string; active: boolean }) {
    const id = parseModelId(props.id)

    await ctx.tx.mutate.beat_cell.update({
      id,
      active: props.active,
    })
  },
})
