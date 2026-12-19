# SubTrack

SubTrack is a MERN subscription tracker for monitoring recurring costs and renewal dates. It is being developed for the Frigga Cloud internship assessment.

## Planned features

- Add, view, edit, pause and delete subscriptions.
- Show monthly spending and upcoming renewals.
- Search and filter subscriptions by category and status.

## Architecture

React will call the Express REST API over HTTP. Express will use Mongoose to read and write subscription records in MongoDB.

```text
client/                 React frontend dependencies
server/
  src/
    config/             Database connection
    controllers/        Request handlers
    models/             MongoDB schemas
    routes/             API routes
    middleware/         Error handling
    app.js              Express app configuration
    server.js           Server entry point
docs/code0-usage.md      CodeZero development notes
```

## Setup

Install Node.js and npm. From the project root, install the dependencies for each package.

```powershell
Set-Location client
npm install
Set-Location ../server
npm install
Set-Location ..
```

## Development status

The Express API connects to MongoDB before starting and exposes a basic health endpoint. The React app still needs a Vite entry point. Subscription APIs are pending.

Next, add subscription APIs and build the React interface. Then test the workflows and add screenshots.

## Run the API

Install and start MongoDB Community Server locally. On Windows, check the service with `Get-Service MongoDB`. Copy `server/.env.example` to `server/.env` if you have not created it yet. The example points to the local `subtrack` database.

From the project root, run

```powershell
Set-Location server
npm run dev
```

Open `http://localhost:5000/api/health` to see the health response. Stop the server with `Ctrl+C`. Set `PORT` in the server environment to use another port.

## CodeZero experience

See [CodeZero usage](docs/code0-usage.md) for the architecture discussion and the verification notes to complete. Record 3–5 actual activities during development.

## Configuration

Keep the MongoDB connection string in a local server `.env` file. The Git ignore rules exclude `.env` files and `node_modules`.
