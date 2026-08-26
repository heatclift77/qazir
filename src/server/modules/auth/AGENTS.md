# auth module — `src/server/modules/auth`

Handles authentication only (not user CRUD — see `users` module).

## Files
- `auth.service.ts` — `createAuthService(userRepository)` → `{ login, verifyToken, getSessionRole }`.
- (No repository: reads users via `UserRepository` passed in deps.)

## Public API (`AuthService`)
- `login(username, password)` → `{ token, user }` (jose HS256, `AUTH_SECRET`). Throws `HttpError(401)` on bad credentials.
- `verifyToken(token)` → `{ sub, role, name } | null`.
- `getSessionRole(token)` → `{ valid, role }` used by `src/proxy.ts`.

## Notes
- Passwords verified with `bcryptjs` (hashes stored in `users.password_hash`).
- The signed JWT is set as an httpOnly cookie `pos_session` by the `/api/auth/login` route.
- `AUTH_SECRET` defaults to `qazir-dev-secret-change-me` when env not set.
