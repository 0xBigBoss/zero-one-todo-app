import { number, string, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'

export const schema = table('presence')
  .columns({
    id: string(),
    displayName: string().from('display_name'),
    currentPage: string().from('current_page'),
    lastSeen: number().from('last_seen'),
  })
  .primaryKey('id')

export const permissions = serverWhere('presence', () => true)

export const mutate = mutations(schema, permissions, {
  async upsert(
    ctx,
    props: { id: string; displayName: string; currentPage: string },
  ) {
    await ctx.tx.mutate.presence.upsert({
      id: props.id,
      displayName: props.displayName,
      currentPage: props.currentPage,
      lastSeen: Date.now(),
    })
  },

  async leave(ctx, props: { id: string }) {
    await ctx.tx.mutate.presence.delete({ id: props.id })
  },
})
