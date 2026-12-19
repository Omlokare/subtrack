# CodeZero usage

## Activity 1 — Architecture planning

**Task** — Asked CodeZero for a suggested MERN subscription tracker structure.

**Suggestion** — CodeZero proposed separate client and server folders, API routes, controllers, models and middleware. It also suggested authentication, payments and reminders.

**Decision** — The current plan keeps subscription management, spending and renewals. Authentication, payment processing and email reminders are outside the initial scope.

**Independent verification** — Add the specific checks you personally performed against the assessment requirements and the proposed structure.

**Outcome** — The initial client and server folders are in place. The server implementation is still pending.

## Activity 2 — Express health endpoint review

**Prompt** — Review server/src/app.js and server/src/server.js for the GET /api/health endpoint. Explain the request flow and any issues. Do not edit files or run commands.

**CodeZero feedback** — The endpoint should return HTTP 200. CodeZero suggested checking backend dependencies such as MongoDB and considering route separation as the API grows.

**Decision** — Keep this endpoint as a basic process health check for now. MongoDB integration is a later step, so a database readiness check can be added when the connection exists.

**Verification** — A local HTTP request returned 200 with `{"status":"ok","service":"subtrack-api"}`. Repeat the check yourself using the run instructions and record your observation.

**Outcome** — The basic endpoint responds successfully. CodeZero made no file edits during the review.

## Remaining activities

For each actual CodeZero interaction, record the task, prompt, suggestion, what you implemented, your independent verification and the outcome. Add entries as you work.
