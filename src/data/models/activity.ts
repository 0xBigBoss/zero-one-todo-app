import { number, string, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'
import {
  parseActivityAction,
  parseDisplayName,
  parseModelId,
} from '../modelValidation'

export const schema = table('activity')
  .columns({
    id: string(),
    userId: string().from('user_id'),
    displayName: string().from('display_name'),
    action: string(),
    createdAt: number().from('created_at'),
  })
  .primaryKey('id')

export const permissions = serverWhere('activity', (_eb, auth) =>
  Boolean(auth?.id),
)

export const mutate = mutations(schema, permissions, {
  async log(ctx, props: { id: string; action: string }) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for activity.log')
    }

    const id = parseModelId(props.id)
    const action = parseActivityAction(props.action)
    const displayName = parseDisplayName(ctx.authData.displayName ?? 'Anonymous')

    await ctx.tx.mutate.activity.insert({
      id,
      userId: ctx.authData.id,
      displayName,
      action,
      createdAt: Date.now(),
    })
  },
})
