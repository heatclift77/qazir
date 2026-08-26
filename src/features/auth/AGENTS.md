# auth feature — `src/features/auth`

Client-side auth hooks (TanStack Query) for the current user + login/logout.

## Files
- `hooks.ts` — `useMe()`, `useLogin()`, `useLogout()`.

## API
- `useMe()` → `{ data: User, isLoading }` (current user from `/api/auth/me`).
- `useLogin()` → mutation `mutate({ username, password })`; on success the cookie `pos_session` is set by the server.
- `useLogout()` → mutation hitting `/api/auth/logout`.

## Notes
- All app pages are wrapped by `AppShell` which calls `useMe()` and redirects to `/login` when unauthenticated (guard also enforced server-side in `src/proxy.ts`).
- `User` shape: `{ id, name, username, role }`.
