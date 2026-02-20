const ZERO_CACHE_URL = process.env.ZERO_CACHE_URL || 'http://localhost:4848'
const ZERO_ADMIN_PASSWORD = process.env.ZERO_ADMIN_PASSWORD || ''

export async function GET(): Promise<Response> {
  if (!ZERO_ADMIN_PASSWORD) {
    return new Response('ZERO_ADMIN_PASSWORD not configured', { status: 503 })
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
    headers: { 'Content-Type': 'text/plain' },
  })
}
