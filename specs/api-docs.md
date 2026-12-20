# Spec: API docs

Roadmap task: "API docs" in `ROADMAP.md`. Decisions below come from `PRD.md` and the product owner's answers. Behavior only: how to build it is left to the plan.

## Goal

A client developer can learn every endpoint of the API, and try it, from one page served by the API itself. The description lives in `docs/openapi.yaml` (OpenAPI format) and stays in step with the code: an endpoint change ships together with its description.

## Behavior

Done when:

1. `GET /docs` redirects (`301`) to `/docs/`, which shows a Swagger UI page built from `docs/openapi.yaml`.
2. `GET /docs/openapi.yaml` returns the raw description file.
3. Both addresses answer without a session cookie and in every environment, `NODE_ENV=production` included.
4. `GET /docs` works fully without internet access: the page loads nothing from outside the API.
5. The description covers every endpoint the app serves under `/auth` and `/media`, and no endpoint the app does not serve.
6. The description matches the **current code**, not the target rules in `PRD.md`. A rule marked "Differs from code" in `PRD.md` is described as the code behaves today. Example: moving an item to `completed` without a rating succeeds (PRD rule 7 is not built).
7. For each endpoint, the description gives: the request body, query and path parameters with their limits; the success status and response body; and every error status that endpoint actually returns.
8. Every `400` is described with the shape `{ message, errors: { field: [messages] } }` and an example. Every other error status is described with the shape `{ message }`.
9. `500` is mentioned once, in the general part of the description, and not on each endpoint.
10. Endpoints that need a session are marked as such and list `401`.
11. "Try it out" sends real requests to the API. A reader can call `POST /auth/login` from the page, and the following calls to `/media` from the same page run as that user through the `session` cookie.
12. The description explains these "Try it out" steps and names the demo user from `README.md`.
13. `npm test` fails when the method and path pairs under `/auth` and `/media` in the app and in `docs/openapi.yaml` differ, in either direction: an endpoint in the code with no description, or a description of an endpoint the code no longer has.
14. All text in the description is in English.
15. `README.md` has a short section that links to `http://localhost:3000/docs`.
16. The "Features" section of `PRD.md` has one line about the API docs.
17. The "Docs" section of `CLAUDE.md` has one line saying that `docs/openapi.yaml` is updated whenever an endpoint changes.

## Edge cases

- **Secure cookie in production.** With `NODE_ENV=production` the `session` cookie is `secure`, so "Try it out" login works only over HTTPS. This is accepted; cookie behavior does not change.
- **Rating on a not-completed item.** The `400` for a rating sent with a status other than `completed` is described as its own case on `POST /media` and `PATCH /media/{id}`.
- **Malformed JSON body.** Endpoints that take a body also answer `400` for a body that is not valid JSON, with the error under `errors.body`. This counts as a real error status (behavior 7). Endpoints without a body (`POST /auth/logout`, `GET /auth/me`, `GET` and `DELETE` on `/media`) do not list this `400`.
- **Body too large or in an unsupported charset.** Any endpoint answers `413` for a JSON body over 100 kB and `415` for a JSON body whose charset is not a UTF charset. Like `500`, both are described once, in the general part of the description, and not on each endpoint.
- **Another user's item.** It answers `404`, never `403` (PRD rule 13); the description lists `404` only.
- **Login failure.** Wrong email and wrong password give the same `401` (PRD rule 16); the description presents them as one case.
- **Unknown address under `/docs`.** Only the page's own files (Swagger UI scripts, styles and icons) and `openapi.yaml` are served under `/docs/`. Any other address, such as `/docs/anything`, answers the app's usual `404 { message: "Route not found" }`.
- **Future rule changes.** When PRD rule 7 (or any other rule) is built, its description changes in the same change as the code.

## Out of scope

- Any change to API behavior, PRD rule 7 included.
- Generating `docs/openapi.yaml` from the Zod schemas: the file is written by hand.
- API versioning.
- Describing `/docs` and `/docs/openapi.yaml` in `docs/openapi.yaml`.
- Tests that compare request and response fields with the description. Postponed for now: they would need yet another package.

## Open questions

None.
