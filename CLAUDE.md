# mediateka-api

## Docs

- `PRD.md`: product scope, business rules and open questions. Read it before you add or change a feature, an endpoint, a validation limit or a product rule. If the task depends on an open question there, ask the user.
- `specs/`: one spec per feature, `specs/<feature>.md`. Read the feature's spec before you build or change that feature.
- `docs/openapi.yaml`: the OpenAPI description of every endpoint. When you add, change or remove an endpoint, update it in the same change.
- `ROADMAP.md`: planned tasks in priority order. Read it when you choose the next task or when the user asks what to work on.

## Checks

Run all three after every change. They write nothing.

- `npm run lint`
- `npm run typecheck`
- `npm run format:check`

## Reuse these

Extend these before you write a new helper or schema.

**Requests**

- `validate({ body, query, params })` in `src/middleware/validate.ts`: every endpoint that takes input.
- `authenticate` and `getAuthUser(res)` in `src/middleware/authenticate.ts`: protect a route, then read the current user. `mediaRouter` already applies `authenticate` to all its routes.
- `readSessionToken`, `setSessionCookie`, `clearSessionCookie` in the same file: all session cookie access.
- `hashToken` in `src/helpers/hash-token.ts`: the database stores only the hash of a session token.

**Media**

- `applyCompletionRule` in `src/media/completion-rule.ts`: the only place that computes `status`, `rating` and `completedAt`. Every write of these fields goes through it.
- `mediaSelect` and the `MediaItem` type in `src/media/media.service.ts`: the response shape of an item.

**Schemas**

- `src/media/media.schema.ts`: `mediaTypeSchema`, `mediaStatusSchema`, `ratingSchema`, `titleSchema` (not exported) are the field schemas. `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema` are the request schemas. Enum values come from `prisma/schema.prisma`.
- `src/auth/auth.schema.ts`: `registerSchema`, `loginSchema`, `emailSchema` (not exported).
- `src/config/env.ts`: `envSchema` (not exported). Read settings from `env`, and add a new variable to both `envSchema` and `.env.example`.

**Errors**

- Throw, and let `errorHandler` in `src/middleware/error-handler.ts` build the response. Use `createError(status, message)` from `http-errors` for 401, 404 and 409.
- For a 400 about one field, throw a `ZodError` with `path: [field]`, as `applyCompletionRule` does. `createError(400, ...)` reports the problem under the key `body`.

## Pitfalls

- Read validated query and params from `res.locals.query` and `res.locals.params`. `req.query` and `req.params` keep the raw strings. Only the body is replaced in place, in `req.body`.
- `listMediaQuerySchema` silently drops unknown query parameters; body schemas reject unknown keys. A new list parameter must be added in the schema, in the `list` controller (it passes fields one by one) and in `ListParams` in the service. If you miss the schema, the request returns 200 without the filter.
- Put `userId` in the `where` of every media query. This is the only thing that separates users. Another user's item returns 404.
- The database does not enforce the rating range, the enum values or the completion rule. `prisma/seed.ts` writes rows directly, so keep its data consistent with `applyCompletionRule` by hand.
- In `applyCompletionRule`, `changes.rating ?? current.rating` treats `null` as "not changed". Allowing `rating: null` in the schema is not enough to clear a rating.
- `generated/` is gitignored and comes from `prisma/schema.prisma`. After a schema change, the types stay old until the Prisma client is generated again.
- `npm run db:reset` deletes all data in the database that `DATABASE_URL` points to, not only in `dev.db`. Ask the user before you run it.
- All test files share one database, `test.db`, so they run one at a time (`fileParallelism: false`). The test run deletes and recreates it.
