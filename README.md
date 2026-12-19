# SubTrack

SubTrack is a subscription tracker for keeping recurring payments, monthly spending and renewal dates in one local workspace. It was built for the Frigga Cloud Software Developer Intern assessment.

![SubTrack overview with sample subscriptions](docs/screenshots/overview.png)

## Features

- Add, edit, pause, resume and delete subscriptions.
- View monthly spending by currency, active subscription counts and renewals due within 30 days.
- Explore spending by category and search or filter the subscription list.
- Review the renewal schedule and open any subscription for editing.
- Load optional sample records from the empty dashboard to demonstrate the interface.
- Validate API requests and return consistent error responses.

## Technology and architecture

React and Vite provide the interface. Express and Node.js expose the REST API. Mongoose validates and stores records in MongoDB.

```text
React interface → /api/subscriptions → Express routes → controllers
                                                        ↓
                                                  Mongoose model
                                                        ↓
                                                     MongoDB
```

```text
client/src/             React pages, components, API client and styles
client/scripts/         Browser workflow verification
server/src/config/      MongoDB connection
server/src/models/      Subscription schema and validation
server/src/routes/      REST route definitions
server/src/controllers/ Request handling and database operations
server/src/middleware/ Error responses
server/tests/           Backend tests
docs/                   Screenshot, CodeZero notes and code walkthrough
```

## Installation

Use Node.js 24 and npm, and install and start [MongoDB Community Server](https://www.mongodb.com/docs/manual/administration/install-community-windows/) or provide an Atlas connection string. On Windows, `Get-Service MongoDB` checks the local service.

From the repository root in PowerShell

```powershell
Set-Location server
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
Set-Location ../client
npm ci
Set-Location ..
```

Copy `.env.example` only when creating a new `.env`. The local default is `mongodb://127.0.0.1:27017/subtrack`. Set `MONGO_URI` and `PORT` in `server/.env` as needed. Keep credentials private.

## Run in development

Open two terminals from the repository root.

```powershell
# Terminal 1
Set-Location server
npm run dev
```

```powershell
# Terminal 2
Set-Location client
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`. Vite proxies `/api` to port 5000. If you change the API port, set `API_TARGET` in the client terminal to the matching URL before starting Vite.

For a single server serving the built interface, run `npm run build` in `client`, then `npm start` in `server`. Open `http://localhost:5000`.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | Process health |
| GET | `/api/subscriptions` | List subscriptions |
| POST | `/api/subscriptions` | Create a subscription |
| GET | `/api/subscriptions/:id` | Read one subscription |
| PATCH | `/api/subscriptions/:id` | Update supplied fields |
| DELETE | `/api/subscriptions/:id` | Delete a subscription |

Example request body

```json
{
  "name": "Spotify",
  "amount": 119,
  "currency": "INR",
  "billingCycle": "Monthly",
  "category": "Entertainment",
  "nextRenewalDate": "2027-01-10",
  "status": "Active"
}
```

Invalid input returns 400, missing records return 404, creation returns 201 and successful deletion returns 204. Supported currencies are INR, USD and EUR. Billing cycles are Monthly and Yearly.

## Testing

Run the backend unit and HTTP checks from `server`

```powershell
npm test
```

For the CRUD integration test, point `MONGO_TEST_URI` at a MongoDB instance. The test creates and removes a uniquely named test database.

```powershell
$env:MONGO_TEST_URI = 'mongodb://127.0.0.1:27017'
npm test
Remove-Item Env:MONGO_TEST_URI
```

From `client`, run `npm run build` for the production build. With Google Chrome and local MongoDB installed, `npm run test:ui` exercises the interface using a separate temporary database. Set `MONGO_TEST_URI` to use a different test instance. To regenerate the screenshot, set `CAPTURE_SCREENSHOT=1` before running the UI check.

## CodeZero experience

See [CodeZero usage](docs/code0-usage.md) for the prompts, feedback and verification notes. Review the entries and add your own observations before submission.

## Scope and limitations

This is a single workspace application for local use. It has no user accounts or access controls, so do not expose it publicly without adding authentication and authorization. Renewal dates are entered and edited manually. The dashboard estimates monthly cost by dividing yearly amounts by 12 and keeps currencies separate. It does not process payments or send reminders.

See the [code walkthrough](docs/walkthrough.md) for a guide to explaining the implementation.
