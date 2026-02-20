import { number, string, boolean, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'
import { parseModelId, parseTodoTitle } from '../modelValidation'

export const schema = table('todo')
  .columns({
    id: string(),
    title: string(),
    completed: boolean(),
    createdAt: number().from('created_at'),
  })
  .primaryKey('id')

export const permissions = serverWhere('todo', (_eb, auth) => Boolean(auth?.id))

export const mutate = mutations(schema, permissions, {
  async add(ctx, props: { id: string; title: string }) {
    const id = parseModelId(props.id)
    const title = parseTodoTitle(props.title)

    await ctx.tx.mutate.todo.insert({
      id,
      title,
      completed: false,
      createdAt: Date.now(),
    })
  },

  async toggle(ctx, props: { id: string; completed: boolean }) {
    const id = parseModelId(props.id)

    await ctx.tx.mutate.todo.update({
      id,
      completed: props.completed,
    })
  },

  async remove(ctx, props: { id: string }) {
    const id = parseModelId(props.id)
    await ctx.tx.mutate.todo.delete({ id })
  },
})
