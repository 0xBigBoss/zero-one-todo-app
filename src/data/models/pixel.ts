import { number, string, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'
import { parseModelId } from '../modelValidation'

export const schema = table('pixel')
  .columns({
    id: string(),
    rowIdx: number().from('row_idx'),
    colIdx: number().from('col_idx'),
    color: string(),
  })
  .primaryKey('id')

export const permissions = serverWhere('pixel', (_eb, auth) =>
  Boolean(auth?.id),
)

export const mutate = mutations(schema, permissions, {
  async paint(ctx, props: { id: string; color: string }) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for pixel.paint')
    }

    const id = parseModelId(props.id)

    await ctx.tx.mutate.pixel.update({
      id,
      color: props.color,
    })
  },
})
