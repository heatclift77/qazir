# users module — `src/server/modules/users`

User accounts, roles, and password management. Auth logic lives in the `auth` module.

## Files
- `user.repository.ts` — `createUserRepository(db)` → `UserRepository` (DB access).
- `user.service.ts` — `createUserService(repo)` → `UserService`.
- `user.schema.ts` — Zod schemas: `createUserSchema`, `updateUserSchema`, `userRoleSchema`.

## Public API (`UserService`)
- `list()`, `findById(id)`, `findByUsername(name)`, `create(input)`, `update(id, input)`, `setActive(id, isActive)`, `delete(id)`.

## Notes
- Roles: `admin` | `kasir` (validated by `userRoleSchema` → `UserRole`).
- Passwords hashed with `bcryptjs`; `create`/`update` accept plaintext `password` (optional on update).
- Soft-delete is **not** used — `delete` removes the row. Prevent deleting the last admin if needed at route layer.
- `is_active` controls login; `setActive(false)` disables an account.
