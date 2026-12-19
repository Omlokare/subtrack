const mongoose = require('mongoose');
const Subscription = require('../models/Subscription');

const fields = ['name', 'amount', 'currency', 'billingCycle', 'category', 'nextRenewalDate', 'status'];

function requestError(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return next(requestError('Invalid subscription ID'));
  }
  next();
}

function subscriptionData(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw requestError('A subscription object is required');
  }
  const keys = Object.keys(body);
  if (!keys.length || keys.some(key => !fields.includes(key))) {
    throw requestError('Provide valid subscription fields');
  }
  for (const key of keys) {
    const value = body[key];
    if (key === 'amount' ? !Number.isFinite(value) : typeof value !== 'string') {
      throw requestError(`Invalid value for ${key}`);
    }
  }
  if (body.nextRenewalDate !== undefined) {
    const value = body.nextRenewalDate;
    const iso = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z)?$/;
    const day = value.slice(0, 10);
    const calendarDate = new Date(`${day}T00:00:00Z`);
    if (!iso.test(value) || !Number.isFinite(Date.parse(value)) ||
      !Number.isFinite(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== day) {
      throw requestError('Use a valid ISO renewal date');
    }
  }
  return body;
}

async function listSubscriptions(req, res) {
  const subscriptions = await Subscription.find().sort({ nextRenewalDate: 1, name: 1 });
  res.json(subscriptions);
}

async function getSubscription(req, res) {
  const subscription = await Subscription.findById(req.params.id);
  if (!subscription) throw requestError('Subscription not found', 404);
  res.json(subscription);
}

async function createSubscription(req, res) {
  const subscription = await Subscription.create(subscriptionData(req.body));
  res.status(201).json(subscription);
}

async function updateSubscription(req, res) {
  const subscription = await Subscription.findByIdAndUpdate(req.params.id, subscriptionData(req.body), {
    returnDocument: 'after', runValidators: true
  });
  if (!subscription) throw requestError('Subscription not found', 404);
  res.json(subscription);
}

async function deleteSubscription(req, res) {
  const subscription = await Subscription.findByIdAndDelete(req.params.id);
  if (!subscription) throw requestError('Subscription not found', 404);
  res.status(204).end();
}

module.exports = { validateId, listSubscriptions, getSubscription, createSubscription, updateSubscription, deleteSubscription };
