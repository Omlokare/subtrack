# CodeZero usage

These entries record the CodeZero interactions used while preparing the project. Some reviews and checks were performed with coding assistance. Before submitting, run the application and tests yourself and add your own observations to each entry.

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

## Activity 3 — Local MongoDB connection review

**Prompt** — Review server/src/config/db.js and server/src/server.js for local MongoDB startup. Explain the connection flow and identify errors or improvements. Do not edit files or run commands.

**CodeZero feedback** — CodeZero suggested considering retries for transient connection failures and ensuring the process terminates on fatal startup errors.

**Decision** — Startup waits for Mongoose and reports failure with a nonzero exit code. Automatic retries can be considered when deploying the application.

**Verification** — A local startup check reported a successful MongoDB connection and the health endpoint returned HTTP 200. Repeat the check on your device and record your own observation.

**Outcome** — The API starts after connecting to the local MongoDB service.

## Activity 4 — API validation review

**Prompt** — Review the subscription controller and routes for API validation and error handling issues. Explain findings only. Do not edit files or run commands.

**CodeZero feedback** — The controller accepted ambiguous date formats such as `12/31/2026`. CodeZero also checked that ID validation and error middleware were wired into the request flow.

**Decision** — The implementation now accepts ISO dates and checks that the calendar day exists. Ambiguous dates are rejected.

**Verification** — Automated HTTP checks cover ambiguous and invalid calendar dates. The browser workflow and MongoDB CRUD checks also pass. Review these checks and repeat them yourself to record your observations.

**Outcome** — API date handling is more predictable across clients.

## Remaining activities

For each actual CodeZero interaction, record the task, prompt, suggestion, what you implemented, your independent verification and the outcome. Add entries as you work.

## Local run observations — 20 December 2026

The following checks were performed with coding assistance on the local device.

- The API at `http://localhost:5000/api/health` returned HTTP 200 and `{"status":"ok","service":"subtrack-api"}`.
- The Vite interface at `http://localhost:5173` loaded the Subscription overview and displayed “API connected”.
- The subscription list returned zero records, so the dashboard displayed its empty state.
- The Subscriptions view displayed its search control, and the Renewals view displayed the renewal schedule heading.
- A headless Chrome check reported zero page errors during navigation.

The running application was inspected without changing its records. To independently verify these observations, open the two development servers using the README instructions and check the same views in your browser. Add your own observations here after doing so.
