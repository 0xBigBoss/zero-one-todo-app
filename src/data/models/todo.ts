import { number, string, boolean, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'

export const schema = table('todo')
  .columns({
    id: string(),
    title: string(),
    completed: boolean(),
    createdAt: number().from('created_at'),
  })
  .primaryKey('id')

export const permissions = serverWhere('todo', () => {
  // toy app: no auth, allow everything
  return true
})

export const mutate = mutations(schema, permissions, {
  async add(ctx, props: { id: string; title: string }) {
    await ctx.tx.mutate.todo.insert({
      id: props.id,
      title: props.title,
      completed: false,
      createdAt: Date.now(),
    })
  },

  async toggle(ctx, props: { id: string; completed: boolean }) {
    await ctx.tx.mutate.todo.update({
      id: props.id,
      completed: props.completed,
    })
  },

  async remove(ctx, props: { id: string }) {
    await ctx.tx.mutate.todo.delete({ id: props.id })
  },
})
