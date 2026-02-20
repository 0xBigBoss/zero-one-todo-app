import { Slot, usePathname } from 'one'
import { Platform } from 'react-native'
import { ProvideZero } from '~/src/zero/client'
import ConnectionStatus from './components/ConnectionStatus'
import OnlineCount from './components/OnlineCount'
import PresenceTracker from './components/PresenceTracker'
import ActivityPanel from './components/ActivityPanel'

const getCacheURL = () => {
  if (typeof window !== 'undefined') {
    // Behind reverse proxy (HTTPS): zero-cache is on same origin via /sync/* route
    if (window.location.protocol === 'https:') {
      return window.location.origin
    }
    // Local dev: zero-cache on port 4848
    return `http://${window.location.hostname}:4848`
  }
  return 'http://localhost:4848'
}

const NAV_ITEMS = [
  { href: '/', label: 'Todos' },
  { href: '/beats', label: 'Beats' },
  { href: '/stats', label: 'Stats' },
] as const

function Nav() {
  const pathname = usePathname()

  return (
    <nav style={styles.nav}>
      <div style={styles.navInner}>
        <div style={styles.navLinks}>
          {NAV_ITEMS.map(({ href, label }) => {
            const isActive = pathname === href
            return (
              <a
                key={href}
                href={href}
                style={{
                  ...styles.navLink,
                  ...(isActive ? styles.navLinkActive : {}),
                }}
              >
                {label}
              </a>
            )
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <OnlineCount />
          <ConnectionStatus />
        </div>
      </div>
    </nav>
  )
}

export default function Layout() {
  const content = (
    <ProvideZero
      cacheURL={getCacheURL()}
      userID="anonymous"
      auth=""
      authData={{ id: 'anonymous' }}
    >
      <Nav />
      <PresenceTracker />
      <Slot />
      <ActivityPanel />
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
          <title>bop</title>
          <style
            dangerouslySetInnerHTML={{
              __html: `
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #1a1a2e; }
              a { text-decoration: none; }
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

const styles: Record<string, React.CSSProperties> = {
  nav: {
    backgroundColor: '#16213e',
    borderBottom: '1px solid #2a2a4a',
    padding: '0 20px',
  },
  navInner: {
    maxWidth: 900,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
  },
  navLinks: {
    display: 'flex',
    gap: 4,
  },
  navLink: {
    color: '#888',
    fontSize: 14,
    fontWeight: 600,
    padding: '8px 16px',
    borderRadius: 6,
    transition: 'color 0.15s, background-color 0.15s',
  },
  navLinkActive: {
    color: '#fff',
    backgroundColor: '#2a2a4a',
  },
}
