import { zeroServer } from '~/src/zero/server'
import { getAuthFromRequest, isTrustedOrigin } from '~/src/lib/serverAuth'

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return new Response('Forbidden origin', { status: 403 })
  }

  const auth = getAuthFromRequest(request)
  if (!auth) {
    return new Response('Unauthorized', { status: 401 })
  }

  const { response } = await zeroServer.handleQueryRequest({
    authData: auth,
    request,
  })

  return Response.json(response)
}
