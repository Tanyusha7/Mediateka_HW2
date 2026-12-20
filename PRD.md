# PRD: mediateka-api

## Product

A REST API where a person keeps a private list of books, movies, series and games they plan to start, are in the middle of, or have finished, and rates what they finished. Each user sees only their own list. There is no frontend: clients call the API over HTTP with a session cookie. This is a learning project with fictional data.

## Users

- Each user is one person who keeps their own personal list of books, movies, series and games.
- Users never see each other's items.
- No roles, sharing or admin features.

## Features

- Account: register (logs the user in), log in, log out, get the current user.
- Media items: create, get one, change some fields, delete.
- List: the user's own items, newest first, optional filter by status, optional filter by type, optional sort by rating, paged.
- API docs: an OpenAPI description at `/docs/openapi.yaml` and a Swagger UI page at `/docs`, open without login.

## Business rules

Notes marked **Differs from code** describe target behavior that is not built yet.

### Media item

1. An item has a title, a type, a status, a rating and a completion date.
2. Title: 1 to 100 characters after trimming spaces.
3. Type: `book`, `movie`, `series` or `game`. The type can be changed after creation.
4. Duplicates are allowed: one user can have two items with the same title and type.

### Status, rating and completion date

5. Status: `planned`, `in_progress` or `completed`. A new item is `planned` unless the client says otherwise. Any status can change to any other status.
6. Rating: an integer from 1 to 5. Only completed items have a rating.
7. A completed item must have a rating. Moving an item to `completed` without a rating is rejected with 400. **Differs from code:** a rating is optional today.
8. The rating of a completed item can be changed to another value from 1 to 5. It cannot be removed: `rating: null` is rejected with 400.
9. Sending a rating for an item that is not completed is rejected with 400.
10. Only the server sets the completion date: the moment the item becomes `completed`. Clients cannot set or change it.
11. When an item leaves `completed`, its rating and completion date are deleted (set to `null`).
12. When an item becomes `completed` again, it gets a new completion date and needs a new rating (rule 7).

### Access and sessions

13. Each user sees and changes only their own items; users never see each other's items. Another user's item answers 404.
14. Email is unique, case-insensitive (stored in lower case). A taken email answers 409.
15. Password: at least 8 characters.
16. A session lasts 7 days. Wrong email and wrong password give the same 401 answer.

### List

17. Order: newest first. Page size is 1 to 100, default 20. Pages start at 1.
18. The client can sort the list by rating instead, highest or lowest first; highest first is the default direction. Items without a rating always come last. Items with the same rating, and items without a rating, are newest first. Sorting works together with the status filter and paging. An unknown sort or direction value, or a direction without sort by rating, is rejected with 400. Details: `specs/sort-by-rating.md`.
19. The client can filter the list by one type. Without the filter, the list holds all types. The type filter works together with the status filter, the sort by rating and paging. An unknown, empty or repeated type value is rejected with 400. **Differs from code:** there is no type filter today. Details: `specs/filter-by-type.md`.

## Scope

The features and rules above are the complete set. The product has no other rules or features: no filter by several types at once, search or sort by any field other than rating, no password change, account deletion or log out from all devices, no rate limiting and no bulk session cleanup.
