# PulseOps walkthrough (for your own preparation)

Read this alongside the code so you can explain every part without notes.

## How one request flows

`POST /api/incidents/:id/status` is the best one to trace:

1. `app.js` applies helmet, CORS and JSON parsing, then routes to `routes/incidents.js`.
2. `router.use(auth)` runs `middleware/auth.js`: reads the Bearer token, verifies the JWT, loads the user, sets `req.user`.
3. `validate(statusChangeSchema)` parses the body with Zod. Bad input becomes a 400 with field details.
4. `incidentController.changeStatus` loads the incident, asks `utils/incidentWorkflow.canTransition` whether the move is allowed (409 if not), updates `status` and `resolvedAt`, pushes a timeline entry, saves.
5. Any thrown error is caught by `asyncHandler` and shaped into JSON by `middleware/errorHandler.js`.

## Decisions you should be able to defend

- **Why Zod validation in middleware?** Controllers stay focused on logic, and every endpoint rejects bad input the same way.
- **Why is the workflow a plain object?** Pure data is trivial to unit test and the React page mirrors it.
- **Why store a timeline inside the incident?** It is always read with the incident and never queried alone, so embedding avoids a join.
- **How is MTTR computed?** A MongoDB aggregation averages `resolvedAt - createdAt` over resolved incidents (`dashboardController.js`). Reopening clears `resolvedAt`, so a reopened incident leaves the average until it is resolved again.
- **Why escape the search text?** A user typing `(*` would otherwise be treated as a regular expression and could crash the query or enable a slow pattern.
- **Why the same message for wrong email and wrong password?** It stops the API revealing which emails are registered.
- **Why block deleting a service with history?** It would orphan deployments and incidents.
- **Why bcryptjs?** Pure JavaScript, so no native build step on Windows or in Docker.

## Known limitations (be upfront about these)

- All signed-in users share the same data. There are no teams or roles.
- Tokens live in `localStorage`, which is simple but exposed to XSS. An httpOnly cookie would be safer.
- No rate limiting on login.
- Pagination is offset-based, which gets slower on very large collections.

## Changes to make yourself (to prove understanding)

Do at least two of these, ideally with Code0, and describe them in README section 10:

1. Add a `duration` filter or a `resolved` date range to `GET /api/incidents`.
2. Add an `assignee` field to incidents (model, schema, form, table).
3. Add a "failed deployments per service" chart to the dashboard.
4. Add a test for a case you think is missing.

## Questions to expect

- What happens if two people change the same incident at once? (Last write wins here. You could add optimistic concurrency with Mongoose's `__v` version key.)
- How would you add roles? (A `role` on User, a small `requireRole` middleware.)
- How would this scale? (Index on `createdAt`, cursor pagination, caching the dashboard summary.)
