import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import * as v from 'valibot'
import { generateDisplayName } from '~/src/lib/displayName'

const DEFAULT_DEV_SESSION_SECRET = 'bop-dev-session-secret'

export const SESSION_COOKIE_NAME = 'bop_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30

const MAX_TOKEN_BYTES = 2048

const SessionClaimsSchema = v.object({
  userId: v.pipe(v.string(), v.uuid()),
  displayName: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
  iat: v.pipe(v.number(), v.integer()),
  exp: v.pipe(v.number(), v.integer()),
})

type SessionClaims = v.InferOutput<typeof SessionClaimsSchema>

export type AuthData = {
  id: string
  displayName: string
}

function getSessionSecret(): string {
  const configured = process.env.BOP_SESSION_SECRET?.trim()
  if (configured) return configured

  if (process.env.NODE_ENV === 'production') {
    throw new Error('BOP_SESSION_SECRET must be set in production')
  }

  return DEFAULT_DEV_SESSION_SECRET
}

function toBase64Url(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url')
}

function fromBase64Url(value: string): string {
  return Buffer.from(value, 'base64url').toString('utf8')
}

function signPayload(payloadB64: string): string {
  return createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url')
}

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8')
  const bBuf = Buffer.from(b, 'utf8')
  if (aBuf.length !== bBuf.length) return false
  return timingSafeEqual(aBuf, bBuf)
}

export function createSessionToken(auth: AuthData): string {
  const now = Math.floor(Date.now() / 1000)
  const claims: SessionClaims = {
    userId: auth.id,
    displayName: auth.displayName,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  }

  const payloadB64 = toBase64Url(JSON.stringify(claims))
  const signature = signPayload(payloadB64)
  return `${payloadB64}.${signature}`
}

export function verifySessionToken(token: string): AuthData | null {
  if (token.length === 0 || token.length > MAX_TOKEN_BYTES) return null

  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [payloadB64, signature] = parts
  if (!payloadB64 || !signature) return null
  if (!safeEqual(signPayload(payloadB64), signature)) return null

  try {
    const claimsValue = JSON.parse(fromBase64Url(payloadB64))
    const claims = v.parse(SessionClaimsSchema, claimsValue)
    const now = Math.floor(Date.now() / 1000)
    if (claims.exp <= now) return null

    return {
      id: claims.userId,
      displayName: claims.displayName,
    }
  } catch {
    return null
  }
}

function parseCookieHeader(header: string): Record<string, string> {
  const pairs = header.split(';')
  const out: Record<string, string> = {}

  for (const pair of pairs) {
    const trimmed = pair.trim()
    if (!trimmed) continue
    const separator = trimmed.indexOf('=')
    if (separator <= 0) continue
    const key = trimmed.slice(0, separator).trim()
    const value = trimmed.slice(separator + 1).trim()
    if (key) out[key] = value
  }

  return out
}

export function getSessionTokenFromCookie(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie')
  if (!cookieHeader) return null
  const cookies = parseCookieHeader(cookieHeader)
  return cookies[SESSION_COOKIE_NAME] ?? null
}

export function getSessionTokenFromAuthorization(
  request: Request,
): string | null {
  const authorization = request.headers.get('authorization')
  if (!authorization) return null

  if (authorization.startsWith('Bearer ')) {
    return authorization.slice('Bearer '.length).trim() || null
  }

  return authorization.trim() || null
}

export function getAuthFromRequest(request: Request): AuthData | null {
  const bearer = getSessionTokenFromAuthorization(request)
  if (bearer) {
    return verifySessionToken(bearer)
  }

  const cookieToken = getSessionTokenFromCookie(request)
  if (cookieToken) {
    return verifySessionToken(cookieToken)
  }

  return null
}

export function createDefaultAuthData(): AuthData {
  return {
    id: randomUUID(),
    displayName: generateDisplayName(),
  }
}

export function createSessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === 'production'
  const attributes = [
    `${SESSION_COOKIE_NAME}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ]
  if (secure) attributes.push('Secure')
  return attributes.join('; ')
}

export function isTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true

  const configured = process.env.BOP_ALLOWED_ORIGIN?.trim()
  if (configured) {
    return origin === configured
  }

  try {
    const reqUrl = new URL(request.url)
    const sameOrigin = `${reqUrl.protocol}//${reqUrl.host}`
    return origin === sameOrigin
  } catch {
    return false
  }
}

function getStatsPassword(): string {
  return (
    process.env.BOP_STATS_PASSWORD?.trim() ||
    process.env.ZERO_ADMIN_PASSWORD?.trim() ||
    ''
  )
}

export function hasValidStatsPassword(request: Request): boolean {
  const expected = getStatsPassword()
  if (!expected) return false

  const provided = request.headers.get('x-bop-stats-password')?.trim()
  if (!provided) return false

  return safeEqual(provided, expected)
}
