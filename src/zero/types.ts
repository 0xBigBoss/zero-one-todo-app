import type { Schema } from '~/src/data/schema'

declare module 'on-zero' {
  interface Config {
    schema: Schema
    authData: { id: string; displayName: string }
  }
}
