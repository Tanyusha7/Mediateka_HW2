# Spec: Sort the media list by rating

Roadmap task: "Sort the media list by rating" in `ROADMAP.md`. Decisions below come from `PRD.md` and the product owner's answers. Behavior only: how to build it is left to the plan.

## Goal

A user can see their list ordered by rating, best first or worst first, so they find what they liked most or least. The default order of the list stays newest first.

## Behavior

Done when:

1. `GET /media` without the `sort` parameter returns items newest first, exactly as before (PRD rule 17). Only the absence of `sort` gives this order: `rating` is the only allowed value of `sort`.
2. With `sort=rating`, the client may also send `order`: `desc` gives highest rating first, `asc` gives lowest rating first.
3. With `sort=rating` and no `order`, the order is `desc`: highest rating first.
4. Items without a rating come after all rated items, in both directions.
5. Items with the same rating, and the items without a rating, are ordered newest first among themselves.
6. `sort=rating` works together with the status filter and paging: the filter picks the items, the sort orders them, then the ordered list is split into pages. `page`, `perPage`, `totalItems` and `totalPages` keep their current meaning.
7. An unknown or empty value of `sort` or `order`, such as `sort=newest` or `sort=`, answers `400 { message, errors: { field: [messages] } }`, with the error under `sort` or `order`. Values are case-sensitive: `sort=Rating` or `order=DESC` is an unknown value.
8. `order` sent without `sort=rating` answers `400`, with the error under `order`.
9. Unknown query parameter names are still ignored.
10. `docs/openapi.yaml` describes both new parameters, their allowed values and defaults, and the new `400` cases on `GET /media`. The `desc` default of `order` is stated in its description, not as a schema `default`: Swagger UI fills a schema default into "Try it out", which would send `order` without `sort` and get `400`.

## Edge cases

- **Completed item without a rating.** Until PRD rule 7 is built, a completed item can have no rating. It counts as an item without a rating: it goes to the end (behavior 4).
- **Filter that leaves no rated items.** With `status=planned` or `status=in_progress` and sort by rating, no item has a rating, so the whole result is newest first (behaviors 4 and 5).
- **Another user's items.** Sorting never shows another user's items (PRD rule 13); only the user's own items are ordered.

## Out of scope

- Sorting by any other field: title, type, completion date or creation date.
- Sorting by several fields chosen by the client.
- An oldest-first order for the default list.
- Filter by type: a separate task in `ROADMAP.md`.

## Open questions

None.
