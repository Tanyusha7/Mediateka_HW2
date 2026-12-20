# Spec: Filter the media list by type

Roadmap task: "Filter the media list by type" in `ROADMAP.md`. Decisions below come from `PRD.md` (rule 19) and the product owner's answers. Behavior only: how to build it is left to the plan.

## Goal

A user can see only the books, only the movies, only the series or only the games in their list, so they find items of one kind without paging through the rest.

## Behavior

Done when:

1. `GET /media` accepts a `type` query parameter with one value: `book`, `movie`, `series` or `game`. The answer holds only the user's items of that type.
2. `GET /media` without `type` returns items of all types, exactly as before.
3. `type` works together with `status`, `sort`, `order`, `page` and `perPage`. Both filters apply at once: `type=book&status=completed` returns only completed books. The filters pick the items, the sort orders them, then the ordered list is split into pages. `totalItems` and `totalPages` count only the filtered items.
4. An unknown or empty value of `type`, such as `type=comic` or `type=`, answers `400 { message, errors: { field: [messages] } }`, with the error under `type`. Values are case-sensitive: `type=Book` is an unknown value.
5. `type` sent more than once, such as `type=book&type=game`, answers `400`, with the error under `type`.
6. When `type` and other parameters are invalid in one request, such as `type=comic&status=done`, the `400` lists an error under each invalid field.
7. Unknown query parameter names are still ignored.
8. `docs/openapi.yaml` describes the `type` parameter, its allowed values, that it is optional, and the new `400` cases on `GET /media`.

## Edge cases

- **No items of the chosen type.** The answer is `200` with an empty `items`, `totalItems: 0` and `totalPages: 0`, the same as any filter that matches nothing today.
- **Item whose type changed.** PRD rule 3 lets a client change an item's type. The filter uses the item's current type.
- **Repeated identical value.** `type=book&type=book` is a repeated `type` and answers `400` (behavior 5).
- **Invalid `sort` together with `order`.** `sort=newest&order=asc` answers `400` with the error under `sort` only: `order` itself is a valid value, and the only problem is the `sort` value. `order` without any `sort` still gets its own error next to the errors of other fields, such as `type=comic&order=asc` (behavior 6).
- **Another user's items.** The filter never shows another user's items (PRD rule 13); only the user's own items are filtered.

## Out of scope

- Several types in one request.
- Excluding a type, such as "everything except games".
- A count of items per type in the answer.
- Search by title, and sorting by any field other than rating.
- Changes to any endpoint other than `GET /media`.

## Open questions

None.
