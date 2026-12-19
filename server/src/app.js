const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'subtrack-api' });
});

app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found' }));

const clientBuild = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientBuild)) app.use(express.static(clientBuild));

app.use(errorHandler);

module.exports = app;
