# SubTrack

SubTrack is a subscription tracker being built with the MERN stack for the Frigga Cloud internship assessment. The goal is to track recurring subscriptions, spending and renewal dates.

## Current progress

- Created the Git repository and connected the GitHub remote.
- Installed React and React DOM in `client`.
- Added Express, Mongoose, dotenv and CORS to the root package.
- Created the initial server folder structure.
- Reviewed the architecture with CodeZero. Additional CodeZero activities and verification notes still need to be documented as they happen.

## Project structure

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
```

## Setup

Install Node.js and npm. From the project root, run the following commands to install the existing dependencies.

```powershell
npm install
Set-Location client
npm install
Set-Location ..
```

## Next steps

1. Initialize the React app with Vite.
2. Implement the Express app and health endpoint.
3. Connect MongoDB and validate subscription data.
4. Implement subscription CRUD endpoints and the frontend dashboard.
5. Test the workflows and document CodeZero activities with independent verification.
6. Add screenshots and complete the setup and run instructions.

The server source files currently contain the folder structure only. The application is not runnable yet.

Keep database credentials in a local `.env` file. Do not commit secrets or `node_modules`.
