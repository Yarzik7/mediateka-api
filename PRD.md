# mediateka-api: product requirements

## Product

A REST API to keep a personal list of books, movies, series and games. There is no frontend.

Each user is one person who keeps their own list.

## Features

- **Account:** register, log in, log out, see the current user.
- **Media list:** add, view, change and delete items. An item has a title, a type, a status, a rating and a completion date.
- **Browsing:** page through the list, filter it by status and by type, and sort it by rating.

There are no other features.

## Business rules

### Confirmed by the product owner

- Users do not see each other's items.
- A rating is an integer from 1 to 5. Only completed items have a rating.
- The list can be sorted by rating, highest first or lowest first. Without this, the newest items come first. Items without a rating come last in both orders. Items with the same rating, and items without a rating, come newest first. The sort works together with the status filter and with paging. An unknown or repeated sort value is an error.
- The list can be filtered by one or more types, given in one comma-separated value without spaces, such as `book,series`. The list then holds the items of any chosen type. The type filter works together with the status filter (an item must match both), with the sort and with paging; the page totals count only the selected items. An unknown type, a type in a different letter case, a type given twice, an empty value, a value with spaces and a repeated type parameter are errors. The status filter takes one status.

### Taken from the code

The code works this way. The product owner has not confirmed each rule separately.

**Items**

- The type is `book`, `movie`, `series` or `game`. Source: `prisma/schema.prisma:11-16`, `src/media/media.schema.ts:4`.
- The status is `planned`, `in_progress` or `completed`. A new item is `planned` by default. Any status can change to any other. Source: `prisma/schema.prisma:18-22`, `prisma/schema.prisma:46`, `src/media/media.schema.ts:14`, `src/media/media.schema.ts:22`, `src/media/completion-rule.ts:20`.
- The server removes spaces, tabs and line breaks at the start and end of a title. After that, the title must have 1 to 100 characters. A title of only spaces is an error. Source: `src/media/media.schema.ts:7`.
- A rating is optional for a completed item. Source: `src/media/media.schema.ts:15`, `src/media/completion-rule.ts:43`.
- The server sets the completion date when an item becomes completed. The date does not change while the item stays completed. Source: `src/media/completion-rule.ts:35-43`.
- A request for another user's item gets the same "not found" answer as a request for an item that does not exist. Source: `src/media/media.service.ts:90-98`, `src/media/media.service.ts:143-149`.

**List**

- The newest items come first, unless the list is sorted by rating. The rules of that sort are under "Confirmed by the product owner". Source: `src/media/media.service.ts:46-60`.
- A page has 20 items by default and 100 at most. Source: `src/media/media.schema.ts:51`.

**Accounts**

- One account per email. Letter case in the email does not matter. Source: `prisma/schema.prisma:26`, `src/auth/auth.schema.ts:3`, `src/auth/auth.service.ts:47-53`.
- A password has at least 8 characters. Source: `src/auth/auth.schema.ts:7`.
- A session ends 7 days after login. Activity does not extend it. Source: `src/auth/auth.service.ts:9`, `src/auth/auth.service.ts:32`, `src/auth/auth.service.ts:91-95`.
- A user can have several sessions. Logout ends only the current one. Source: `src/auth/auth.service.ts:26-36`, `src/auth/auth.service.ts:69`, `src/auth/auth.service.ts:73-75`.

## Open questions

Current behavior is not a decision.

1. **Clearing a rating:** can a user remove a rating and keep the item completed? Currently not possible.
2. **Completion date:** can a user set it by hand, for example for a book finished last year? Currently not possible.
3. **Leaving `completed`:** should the rating and the completion date be erased, or is a history needed? Currently they are erased.
4. **More statuses:** is a status such as "dropped" needed? Currently there are three statuses.
5. **Duplicates:** can a user add the same title and type twice? Currently allowed.
6. **Finding items:** which other filters, search and sort orders are needed? Must search ignore letter case in Cyrillic titles? Currently there are the status filter, the type filter and the sort by rating. Sorting by rating and filtering by type were decided on 2026-12-21 and are done (see Confirmed by the product owner, `specs/sort-by-rating.md` and `specs/filter-by-type.md`). Other sort fields, sorting by several fields and a rating range filter are not decided.
7. **Time zone:** which time zone defines a period such as "completed this year"? Currently dates are stored and returned in UTC.
8. **Deletion:** is permanent deletion acceptable, or is undo needed? Currently deletion is permanent.
9. **Access:** will lists always be private, or are sharing or an administrator role needed? Currently neither exists.
10. **Deployment:** will the app be deployed, or stay a local learning project? Currently the README calls it a learning project.
