# users feature — `src/features/users`

Client hooks for user management (admin). Pairs with `src/server/modules/users`.

## Files
- `hooks.ts` — `useUsers`, `useCreateUser`, `useUpdateUser`, `useDeleteUser`, `ManagedUser` type.

## API
- `useUsers()` → `ManagedUser[]` (all users, including inactive).
- `useCreateUser()` / `useUpdateUser()` / `useDeleteUser()` → mutations; on success they invalidate `["users"]`.

## Notes
- `ManagedUser`: `{ id, username, name, role, is_active }`.
- Only `admin` role can reach these (enforced by `ADMIN_ONLY_PAGES` in `src/proxy.ts` and `requireSession(["admin"])` on the API).
- Password is optional on update; omit to keep the existing password.
