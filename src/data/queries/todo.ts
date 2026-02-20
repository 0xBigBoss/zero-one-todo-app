import { zql } from 'on-zero'

export const allTodos = () => {
  return zql.todo.orderBy('createdAt', 'desc')
}
