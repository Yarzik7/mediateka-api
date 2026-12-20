# Spec: Sort the media list by rating

Status: done (see `ROADMAP.md`).

## Goal

A user can see their list ordered by rating, highest first or lowest first, to find their best or worst rated items. The rules come from open question 6 in `PRD.md`, decided on 2026-12-21.

## Behavior

Done when:

1. A client can ask `GET /media` for one of two orders with the query parameter `sort`: `sort=rating_desc` puts the highest rating first, `sort=rating_asc` puts the lowest rating first.
2. Without that request, the list order stays as it is now: newest items first.
3. Items without a rating come after all rated items, in both directions. This covers items that are not completed and completed items with no rating.
4. Items with the same rating come newest first, in both directions. The same holds for the items without a rating at the end of the list.
5. The same request always returns the items in the same order, so paging does not skip or repeat items while the data does not change.
6. The sort works together with the status filter and with paging: the status filter selects the items, the sort orders them, then the ordered list is split into pages. `totalItems` and `totalPages` count the same items as without the sort.
7. An unknown sort value gets a 400 error that names the sort parameter.
8. Users still see only their own items.
9. `docs/openapi.yaml` describes the new query input of `GET /media`, its allowed values and its 400 error.
10. `PRD.md` describes the feature: the Features section lists sorting by rating, "Confirmed by the product owner" states both orders and the rules above, and the List rule on the default order points to them.

## Edge cases

- With the status filter set to `planned` or `in_progress`, no item has a rating, so a sort by rating returns the items newest first.
- With the status filter set to `completed`, completed items without a rating come after the rated ones.
- A list with no rated items returns the same order in both directions.
- A request that gives the sort parameter more than once gets a 400 error that names the sort parameter, even when the values are equal.
- An empty list or a page past the end returns no items, as it does now.
- An invalid sort value together with an invalid status or page value gets one 400 error that reports every invalid parameter, as other invalid query parameters do now.

## Out of scope

- Sorting by any other field: title, completion date, oldest first by date added.
- Sorting by several fields that the client chooses.
- The filter by type. It is a separate task in `ROADMAP.md`.
- A filter by rating range, such as "only 4 and 5".
- Any change to how a rating is set or cleared.

## Open questions

None.
