# mediateka-api

REST API for a personal list of books, movies, series and games. Express 5, Prisma 7 with SQLite, Zod 4, ESM TypeScript run directly by Node 24 (no build step).

## Docs

- `PRD.md`: product scope and business rules. Read it before you change how media items, statuses, ratings or sessions behave, and before you write tests for those rules. Where `PRD.md` and the code disagree, `PRD.md` is the target and its "Differs from code" notes say what is not built yet.
- `ROADMAP.md`: planned tasks in priority order. Read it before you pick the next task or plan new work.
- `specs/`: one spec per feature. Read the feature's spec before you plan, build or test that feature.
- `docs/openapi.yaml`: the API description served at `/docs`. Update it in the same change when you add, remove or change an endpoint, its fields or its status codes. `npm test` catches only method and path drift; fields and status codes are on you.

## Reuse before you write

Layout is one folder per feature: `src/<feature>/` holds `*.router.ts`, `*.controller.ts`, `*.service.ts`, `*.schema.ts`. Add new features in the same shape.

Helpers:

- `validate({ body, query, params })` (`src/middleware/validate.ts`): the only place requests are parsed. Parsed body replaces `req.body`; parsed query and params land in `res.locals.query` and `res.locals.params`, so controllers read them from there.
- `authenticate` and `getAuthUser(res)` (`src/middleware/authenticate.ts`): protect a route and read the current user. Session cookie helpers live in the same file.
- `errorHandler` (`src/middleware/error-handler.ts`): turns a `ZodError` into `400 { message, errors: { field: [messages] } }` and an `http-errors` error into its status. Throw; let it shape the response.
- `applyCompletionRule` (`src/media/completion-rule.ts`): the single source of truth for `status`, `rating` and `completedAt`. Both `create` and `update` in `src/media/media.service.ts` go through it; change the rule there, not in the service.
- `hashToken` (`src/helpers/hash-token.ts`), `env` (`src/config/env.ts`), `prisma` (`src/db/prisma.ts`), `logger` (`src/logger.ts`).

Schemas (extend these rather than writing parallel ones):

- `src/media/media.schema.ts`: `mediaTypeSchema`, `mediaStatusSchema` (built from the Prisma enums), `ratingSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`, plus inferred types.
- `src/auth/auth.schema.ts`: `registerSchema`, `loginSchema`.

## Checks

Run all three after a change; all three passed on 2026-12-20:

```sh
npm run lint
npm run typecheck
npm run format:check
```

## Traps

- Business-rule errors that belong to a field: throw `new ZodError([{ code: "custom", path: ["field"], message }])`, as `src/media/completion-rule.ts` does, so the client gets the same 400 shape as schema errors. Other errors: `createError(status, message)` from `http-errors`.
- Scope every media query by `userId`. Another user's item answers 404, never 403 (`src/media/media.service.ts`).
- Request bodies use `z.strictObject` (unknown keys give 400); the list query uses `z.object` (unknown keys ignored). Keep new schemas consistent with their neighbours.
- Imports of local files end in `.ts` (`rewriteRelativeImportExtensions`). `erasableSyntaxOnly` is on: write union types and `as const` objects instead of TS `enum`, `namespace` or constructor parameter properties.
- Prisma enums and types come from the generated client: `generated/prisma/enums.ts` and `generated/prisma/client.ts`. The folder is gitignored and rebuilt by `prisma generate`, so a schema change needs a new migration and a regenerated client.
- `npm run db:reset` wipes `dev.db` and reseeds it. Ask before you run it or any `prisma migrate` command.
- `NODE_ENV` is read by `src/config/env.ts` and drives the cookie `secure` flag and silent test logs, but `.env.example` does not list it.
- `src/media/media.router.test.ts:127` creates a completed item without a rating. That breaks once the required-rating rule from `PRD.md` is built; update the test with the rule.
