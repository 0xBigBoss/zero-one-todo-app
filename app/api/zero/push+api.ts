import { zeroServer } from '~/src/zero/server'
import { takeRateLimit } from '~/src/lib/rateLimit'
import { getAuthFromRequest, isTrustedOrigin } from '~/src/lib/serverAuth'

const MUTATION_LIMIT = 120
const MUTATION_WINDOW_MS = 60_000

function getClientAddress(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (!forwarded) return 'unknown'
  return forwarded.split(',')[0]?.trim() || 'unknown'
}

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return new Response('Forbidden origin', { status: 403 })
  }

  const auth = getAuthFromRequest(request)
  if (!auth) {
    return new Response('Unauthorized', { status: 401 })
  }

  const rateLimitKey = `${auth.id}:${getClientAddress(request)}`
  if (!takeRateLimit(rateLimitKey, MUTATION_LIMIT, MUTATION_WINDOW_MS)) {
    return new Response('Too many mutations', { status: 429 })
  }

  const { response } = await zeroServer.handleMutationRequest({
    authData: auth,
    request,
  })

  return Response.json(response)
}
