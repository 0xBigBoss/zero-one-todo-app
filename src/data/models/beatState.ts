import { number, string, boolean, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'

export const schema = table('beat_state')
  .columns({
    id: string(),
    bpm: number(),
    isPlaying: boolean().from('is_playing'),
    startedAt: number().from('started_at'),
    startStep: number().from('start_step'),
  })
  .primaryKey('id')

export const permissions = serverWhere('beat_state', (_eb, auth) =>
  Boolean(auth?.id),
)

export const mutate = mutations(schema, permissions, {
  async play(ctx, props: { bpm: number; startedAt: number }) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for beatState.play')
    }

    await ctx.tx.mutate.beat_state.update({
      id: 'global',
      isPlaying: true,
      bpm: props.bpm,
      startedAt: props.startedAt,
      startStep: 0,
    })
  },

  async stop(ctx) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for beatState.stop')
    }

    await ctx.tx.mutate.beat_state.update({
      id: 'global',
      isPlaying: false,
    })
  },

  async changeBpm(
    ctx,
    props: { bpm: number; startedAt: number; startStep: number },
  ) {
    if (!ctx.authData?.id) {
      throw new Error('Authenticated user required for beatState.changeBpm')
    }

    await ctx.tx.mutate.beat_state.update({
      id: 'global',
      bpm: props.bpm,
      startedAt: props.startedAt,
      startStep: props.startStep,
    })
  },
})
