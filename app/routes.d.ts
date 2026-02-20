// deno-lint-ignore-file
/* eslint-disable */
// biome-ignore: needed import
import type { OneRouter } from 'one'

declare module 'one' {
  export namespace OneRouter {
    export interface __routes<T extends string = string> extends Record<string, unknown> {
      StaticRoutes: 
        | `/`
        | `/_sitemap`
        | `/beats`
        | `/canvas`
        | `/components/ActivityPanel`
        | `/components/ConnectionStatus`
        | `/components/OnlineCount`
        | `/components/PresenceTracker`
        | `/components/RateLimitToast`
        | `/stats`
      DynamicRoutes: never
      DynamicRouteTemplate: never
      IsTyped: true
      
    }
  }
}