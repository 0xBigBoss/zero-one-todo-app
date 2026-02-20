import {
  createDefaultAuthData,
  createSessionCookie,
  createSessionToken,
  getSessionTokenFromCookie,
  verifySessionToken,
} from '~/src/lib/serverAuth'

export async function GET(request: Request): Promise<Response> {
  const existingToken = getSessionTokenFromCookie(request)
  const existingAuth = existingToken ? verifySessionToken(existingToken) : null
  const auth = existingAuth ?? createDefaultAuthData()
  const token = existingToken && existingAuth ? existingToken : createSessionToken(auth)

  return Response.json(
    {
      userId: auth.id,
      displayName: auth.displayName,
      token,
    },
    {
      headers: {
        'Set-Cookie': createSessionCookie(token),
        'Cache-Control': 'no-store',
      },
    },
  )
}
