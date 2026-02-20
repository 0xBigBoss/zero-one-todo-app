import { number, string, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'

export const schema = table('activity')
  .columns({
    id: string(),
    userId: string().from('user_id'),
    displayName: string().from('display_name'),
    action: string(),
    createdAt: number().from('created_at'),
  })
  .primaryKey('id')

export const permissions = serverWhere('activity', () => true)

export const mutate = mutations(schema, permissions, {
  async log(
    ctx,
    props: {
      id: string
      userId: string
      displayName: string
      action: string
    },
  ) {
    await ctx.tx.mutate.activity.insert({
      id: props.id,
      userId: props.userId,
      displayName: props.displayName,
      action: props.action,
      createdAt: Date.now(),
    })
  },
})
