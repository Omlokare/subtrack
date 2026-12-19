import React, { useState } from 'react';
import Dialog from './Dialog';
import { categories, currencies, cycles, dateInput } from '../utils';

export default function SubscriptionForm({ item, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: item?.name || '', amount: item?.amount ?? '', currency: item?.currency || 'INR',
    billingCycle: item?.billingCycle || 'Monthly', category: item?.category || 'Entertainment',
    nextRenewalDate: dateInput(item?.nextRenewalDate || new Date()), status: item?.status || 'Active'
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  function change(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  async function submit(event) {
    event.preventDefault();
    if (!form.name.trim() || !Number.isFinite(Number(form.amount)) || Number(form.amount) < 0.01) {
      setError('Enter a name and an amount greater than zero.'); return;
    }
    setSaving(true); setError('');
    try { await onSave({ ...form, name: form.name.trim(), amount: Number(form.amount) }); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  const select = (label, name, values) => <label>{label}<select name={name} value={form[name]} onChange={change}>
    {values.map(value => <option key={value}>{value}</option>)}
  </select></label>;
  return <Dialog title={item ? 'Edit subscription' : 'Add subscription'} subtitle="Keep your recurring payment details up to date." onClose={() => { if (!saving) onClose(); }}>
    <form onSubmit={submit} className="subscription-form">
      <label>Subscription name<input name="name" value={form.name} onChange={change} maxLength={100} placeholder="e.g. Spotify" required /></label>
      <div className="form-row"><label>Amount<input type="number" name="amount" min="0.01" step="0.01" value={form.amount} onChange={change} placeholder="0.00" required /></label>
        {select('Currency', 'currency', currencies)}</div>
      <div className="form-row">{select('Billing cycle', 'billingCycle', cycles)}{select('Category', 'category', categories)}</div>
      <div className="form-row"><label>Next renewal<input type="date" name="nextRenewalDate" value={form.nextRenewalDate} onChange={change} required /></label>
        {select('Status', 'status', ['Active', 'Paused'])}</div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose} disabled={saving}>Cancel</button>
        <button className="button primary" disabled={saving}>{saving ? 'Saving…' : item ? 'Save changes' : 'Add subscription'}</button></div>
    </form>
  </Dialog>;
}
