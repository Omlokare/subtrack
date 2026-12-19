const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = require('./app');
const connectDB = require('./config/db');

const port = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`SubTrack API listening on port ${port}`);
    });
  } catch (error) {
    console.error(`Startup failed: ${error.message === 'MONGO_URI is required' ? error.message : error.name}`);
    process.exitCode = 1;
  }
}

start();
