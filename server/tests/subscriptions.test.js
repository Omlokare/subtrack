const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const app = require('../src/app');
const Subscription = require('../src/models/Subscription');

const valid = {
  name: 'Spotify', amount: 119, billingCycle: 'Monthly', category: 'Entertainment', nextRenewalDate: '2027-01-10'
};

test('schema applies defaults and trims names', async () => {
  const document = new Subscription({ ...valid, name: '  Spotify  ' });
  await document.validate();
  assert.equal(document.name, 'Spotify');
  assert.equal(document.status, 'Active');
  assert.equal(document.currency, 'INR');
});

test('schema rejects invalid fields', async () => {
  for (const [field, value] of [
    ['name', ''], ['amount', -1], ['amount', Infinity], ['billingCycle', 'Weekly'],
    ['category', 'Unknown'], ['nextRenewalDate', 'invalid'], ['status', null], ['currency', null]
  ]) {
    await assert.rejects(new Subscription({ ...valid, [field]: value }).validate(), error => Boolean(error.errors[field]));
  }
});

async function listen() {
  const server = await new Promise(resolve => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}

test('health and invalid API requests', async () => {
  const { server, base } = await listen();
  try {
    assert.equal((await fetch(`${base}/api/health`)).status, 200);
    assert.equal((await fetch(`${base}/api/subscriptions/not-an-id`)).status, 400);
    const response = await fetch(`${base}/api/subscriptions`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...valid, amount: -1 })
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'Validation failed');
    for (const date of ['12/31/2027', '2027-02-31']) {
      const invalidDate = await fetch(`${base}/api/subscriptions`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...valid, nextRenewalDate: date })
      });
      assert.equal(invalidDate.status, 400);
    }
    assert.equal((await fetch(`${base}/api/unknown`)).status, 404);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('subscription CRUD with an isolated MongoDB database', { skip: !process.env.MONGO_TEST_URI }, async () => {
  const dbName = `subtrack_test_${randomUUID().replaceAll('-', '')}`;
  await mongoose.connect(process.env.MONGO_TEST_URI, { dbName, serverSelectionTimeoutMS: 5000 });
  const { server, base } = await listen();
  const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  try {
    const createdResponse = await fetch(`${base}/api/subscriptions`, json('POST', valid));
    assert.equal(createdResponse.status, 201);
    const created = await createdResponse.json();
    assert.equal((await (await fetch(`${base}/api/subscriptions`)).json()).length, 1);
    assert.equal((await fetch(`${base}/api/subscriptions/${created._id}`)).status, 200);
    const updated = await fetch(`${base}/api/subscriptions/${created._id}`, json('PATCH', { status: 'Paused' }));
    assert.equal((await updated.json()).status, 'Paused');
    assert.equal((await fetch(`${base}/api/subscriptions/${created._id}`, json('PATCH', { amount: -1 }))).status, 400);
    assert.equal((await fetch(`${base}/api/subscriptions/${created._id}`, { method: 'DELETE' })).status, 204);
    assert.equal((await fetch(`${base}/api/subscriptions/${created._id}`)).status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
