# Code walkthrough

## Request flow

1. `client/src/App.jsx` renders the current workspace view and loads subscriptions through `api.js`.
2. The form in `SubscriptionForm.jsx` collects and checks values before sending them to the API.
3. Express routes select a controller function. The controller validates IDs and allowed fields before calling Mongoose.
4. The `Subscription` schema checks required fields, allowed values and amounts. MongoDB stores the document.
5. The API returns JSON. The interface refreshes its records and recalculates the dashboard.
6. The error middleware converts validation and request errors into HTTP responses.

## Important decisions

- `server.js` loads the environment and waits for the database connection before listening.
- `app.js` exports the Express app so HTTP tests can start it on a temporary port.
- Yearly prices are divided by 12 for monthly estimates. Each currency is calculated separately.
- The renewal view includes active subscriptions due today through 30 days from today.
- `runValidators` checks updates through the schema. The API also rejects unknown fields and invalid IDs.
- The browser tests use a separate database and verify the main editing workflow.

## Practice explaining

Trace a new subscription from the form to MongoDB. Then explain what happens when the amount is negative, when a record does not exist and when MongoDB is unavailable. Run the tests and inspect the responses yourself.
