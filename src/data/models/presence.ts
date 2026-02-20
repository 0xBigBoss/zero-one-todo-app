import { number, string, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'
import { parseCurrentPage, parseDisplayName } from '../modelValidation'

export const schema = table('presence')
  .columns({
    id: string(),
    displayName: string().from('display_name'),
    currentPage: string().from('current_page'),
    lastSeen: number().from('last_seen'),
  })
  .primaryKey('id')

export const permissions = serverWhere('presence', (_eb, auth) =>
  Boolean(auth?.id),
)

export const mutate = mutations(schema, permissions, {
  async join(ctx, props: { currentPage: string }) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for presence.join')
    }

    const displayName = parseDisplayName(ctx.authData.displayName ?? 'Anonymous')
    const currentPage = parseCurrentPage(props.currentPage)

    await ctx.tx.mutate.presence.upsert({
      id: ctx.authData.id,
      displayName,
      currentPage,
      lastSeen: Date.now(),
    })
  },

  async heartbeat(ctx, props: { currentPage: string }) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for presence.heartbeat')
    }

    const displayName = parseDisplayName(ctx.authData.displayName ?? 'Anonymous')
    const currentPage = parseCurrentPage(props.currentPage)

    await ctx.tx.mutate.presence.update({
      id: ctx.authData.id,
      displayName,
      currentPage,
      lastSeen: Date.now(),
    })
  },

  async leave(ctx) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for presence.leave')
    }

    await ctx.tx.mutate.presence.delete({ id: ctx.authData.id })
  },
})
