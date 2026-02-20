import { number, string, boolean, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'

export const schema = table('beat_cell')
  .columns({
    id: string(),
    rowIdx: number().from('row_idx'),
    colIdx: number().from('col_idx'),
    active: boolean(),
  })
  .primaryKey('id')

export const permissions = serverWhere('beat_cell', () => true)

export const mutate = mutations(schema, permissions, {
  async toggle(ctx, props: { id: string; active: boolean }) {
    await ctx.tx.mutate.beat_cell.update({
      id: props.id,
      active: props.active,
    })
  },
})
