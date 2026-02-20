# Security Notes

This project is a public toy app built on One + Zero + on-zero. Anyone can open the app and start syncing.

## Scope

The app is intentionally open to anonymous users. Security work here focuses on preventing easy abuse and avoiding obvious trust-boundary mistakes, not implementing account-based access control.

## Current Security Model

- Browser gets a signed anonymous session from `GET /api/session`.
- Browser sends that token in Zero requests.
- Server verifies auth on `POST /api/zero/push` and `POST /api/zero/pull`.
- Mutations derive identity from `ctx.authData`, not client-provided user fields.
- Mutation inputs are validated and mutation ingress is rate-limited.
- `/api/statz` requires explicit password and trusted origin.

## Zero-Specific Rules

- Do not trust mutator args for credentials or identity.
- Resolve auth at server endpoints and pass verified `authData` into Zero handlers.
- Return `401` or `403` for unauthorized mutate/query requests.
- Treat `userID` as a client partition key, not an auth boundary.
- If using cookie-only auth, configure zero-cache forwarding:
`ZERO_QUERY_FORWARD_COOKIES` and `ZERO_MUTATE_FORWARD_COOKIES`.

## Public Toy vs Production

Public toy mode (this repo):

- Anonymous session issuance is allowed.
- Shared global data is expected.
- Abuse resistance is lightweight (validation + rate limits + cleanup recommendations).

Production mode (recommended pattern):

- Replace anonymous session issuance with real login/session identity.
- Add stronger edge rate limits and abuse controls.
- Add durable auditability and stricter per-user/per-tenant authorization.

## References

- https://zero.rocicorp.dev/docs/auth
- https://zero.rocicorp.dev/docs/mutators
- https://zero.rocicorp.dev/docs/zero-cache-config
