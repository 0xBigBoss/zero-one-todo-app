import { defineConfig } from 'vite'
import { one } from 'one/vite'

export default defineConfig({
  plugins: [
    one({
      web: {
        defaultRenderMode: 'spa',
      },
    }),
  ],
  ssr: {
    external: ['pg', 'on-zero', 'on-zero/server', '@rocicorp/zero', '@rocicorp/zero/pg', '@rocicorp/zero/server'],
  },
})
