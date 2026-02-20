import { zeroServer } from '~/src/zero/server'

export async function POST(request: Request) {
  const { response } = await zeroServer.handleQueryRequest({
    authData: { id: 'anonymous' },
    request,
  })
  return Response.json(response)
}
