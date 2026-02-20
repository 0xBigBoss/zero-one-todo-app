import { hasValidStatsPassword, isTrustedOrigin } from '~/src/lib/serverAuth'

const ZERO_CACHE_URL = process.env.ZERO_CACHE_URL || 'http://localhost:4848'
const ZERO_ADMIN_PASSWORD = process.env.ZERO_ADMIN_PASSWORD || ''

export async function GET(request: Request): Promise<Response> {
  if (!ZERO_ADMIN_PASSWORD) {
    return new Response('ZERO_ADMIN_PASSWORD not configured', { status: 503 })
  }

  if (!isTrustedOrigin(request)) {
    return new Response('Forbidden origin', { status: 403 })
  }

  if (!hasValidStatsPassword(request)) {
    return new Response('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'x-bop-stats-password' },
    })
  }

  const auth = Buffer.from(`admin:${ZERO_ADMIN_PASSWORD}`).toString('base64')

  const res = await fetch(`${ZERO_CACHE_URL}/statz`, {
    headers: { Authorization: `Basic ${auth}` },
  })

  if (!res.ok) {
    return new Response(`zero-cache statz returned ${res.status}`, {
      status: res.status,
    })
  }

  const text = await res.text()
  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'no-store',
    },
  })
}
