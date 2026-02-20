import * as v from 'valibot'

const IdSchema = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(128))
const DisplayNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(40),
)
const TodoTitleSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(160),
)
const ActivityActionSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(200),
)
const CurrentPageSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(120),
  v.startsWith('/'),
)

export function parseModelId(value: string): string {
  return v.parse(IdSchema, value)
}

export function parseDisplayName(value: string): string {
  return v.parse(DisplayNameSchema, value)
}

export function parseTodoTitle(value: string): string {
  return v.parse(TodoTitleSchema, value)
}

export function parseActivityAction(value: string): string {
  return v.parse(ActivityActionSchema, value)
}

export function parseCurrentPage(value: string): string {
  return v.parse(CurrentPageSchema, value)
}
