# Spec: Filter the media list by type

Status: in progress (see `ROADMAP.md`).

## Goal

A user can see only the items of the types they choose, for example only books, or books and series together. The rules come from open question 6 in `PRD.md`, decided on 2026-12-21.

## Behavior

Done when:

1. A client can ask `GET /media` for one or more types from `book`, `movie`, `series`, `game` with the query parameter `type`. Several types come in one comma-separated value, such as `type=book,series`. The list then holds only the items whose type is one of the chosen types.
2. Without that request, the list holds items of all types, as it does now.
3. The type filter works together with the status filter: an item is listed only when it matches both. For example, the chosen types `book` and `series` with the status `completed` list completed books and completed series.
4. The type filter works together with the sort by rating and with paging: the filters select the items, the sort orders them, then the ordered list is split into pages.
5. `totalItems` and `totalPages` count only the items that the filters select.
6. A type that is not one of the four types gets a 400 error that names the `type` parameter. This holds when the other chosen types are valid: the request returns no list. Letter case matters: `Book` is not a known type.
7. A type given more than once in one value, such as `type=book,book`, gets a 400 error that names the `type` parameter.
8. A `type` parameter with an empty value gets a 400 error that names the `type` parameter.
9. A value with spaces, such as `type=book, series`, gets a 400 error that names the `type` parameter.
10. A request that gives the `type` parameter more than once, such as `type=book&type=series`, gets a 400 error that names the `type` parameter, even when the values are equal.
11. Users still see only their own items.
12. `docs/openapi.yaml` describes the new query input of `GET /media`, its allowed values, how to give several types, and its 400 errors.
13. `PRD.md` describes the feature: the Features section lists filtering by type, "Confirmed by the product owner" states the rules above, and open question 6 records that the type filter is decided.

## Edge cases

- When no item matches the filters, the list is empty and the request succeeds, as an empty list does now.
- A page past the end returns no items, as it does now.
- Choosing all four types lists the same items as giving no type.
- An empty item in the comma-separated value, such as `book,` or `book,,series`, is not one of the four types, so it gets a 400 error that names the `type` parameter.
- An invalid type value together with an invalid status, sort or page value gets one 400 error that reports every invalid parameter, as other invalid query parameters do now.

## Out of scope

- Several statuses in one request. The status filter keeps taking one value.
- Search by title.
- A filter by rating range or by completion date.
- Sorting by any field other than rating.
- Any change to the list of types.

## Open questions

None.
