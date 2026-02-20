import { Slot } from 'one'
import { Platform } from 'react-native'
import { ProvideZero } from '~/src/zero/client'

export default function Layout() {
  const content = (
    <ProvideZero
      cacheURL="http://localhost:4848"
      userID="anonymous"
      auth=""
      authData={{ id: 'anonymous' }}
    >
      <Slot />
    </ProvideZero>
  )

  if (Platform.OS === 'web') {
    return (
      <html lang="en-US">
        <head>
          <meta charSet="utf-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1, maximum-scale=5"
          />
          <title>Todo App</title>
          <style
            dangerouslySetInnerHTML={{
              __html: `
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; }
            `,
            }}
          />
        </head>
        <body>{content}</body>
      </html>
    )
  }

  return content
}
