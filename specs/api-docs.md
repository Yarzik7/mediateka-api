# Spec: API documentation

Status: done (see `ROADMAP.md`).

## Goal

A developer can read what every endpoint accepts, returns and fails with, and can try the endpoints as the demo user from one page in the running app. The page is a developer tool, not a product feature, so `PRD.md` does not list it.

## Behavior

Done when:

1. `docs/openapi.yaml` holds an OpenAPI description of every endpoint the app has: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /media`, `POST /media`, `GET /media/{id}`, `PATCH /media/{id}`, `DELETE /media/{id}`.
2. For each endpoint the description states its input (body, query, path parameters, session cookie; the cookie is optional for `POST /auth/logout`), its success response and its error responses, with the same limits and rules the endpoint enforces.
3. The error responses of an endpoint are the ones its own rules produce (400, 401, 404, 409, as they apply). Errors any endpoint can return, such as 400 for malformed JSON or 500, are not listed.
4. Every request body, query parameter, path parameter and response body in the description carries example values.
5. Outside `production`, the app serves a Swagger UI page built from `docs/openapi.yaml` at `/docs`. `/docs` redirects (301) to `/docs/`, where the page is. The page opens without a session.
6. Outside `production`, the app serves the file `openapi.yaml` itself at `/docs/openapi.yaml`, so it can be downloaded or imported into another tool.
7. On the page, the example body of `POST /auth/login` is the demo user from `prisma/seed.ts`: `demo@example.com` / `password123`.
8. After "Try it out" and "Execute" on that login, the following requests from the page to `/auth/me` and `/media` run as the demo user.
9. The Docs section of `CLAUDE.md` has a line that says to update `docs/openapi.yaml` whenever an endpoint changes.

## Edge cases

- In `production`, `/docs`, `/docs/` and `/docs/openapi.yaml` return the same answer as any unknown route: 404 with `{"message": "Route not found"}`. Nothing tells the caller that documentation exists.
- When the database has no demo user (seed was not run), the demo login returns the normal 401 of `POST /auth/login`. The page shows no extra warning.

## Out of scope

- An automatic check that `docs/openapi.yaml` matches the code. The `CLAUDE.md` line is the only thing that keeps them in step.
- A separate "log in as demo" button or any other custom control on the page.
- Any change to `PRD.md`.
- Access to the page or the file in `production`.
- A description of `/docs` and `/docs/openapi.yaml` inside `docs/openapi.yaml`.

## Open questions

None.
