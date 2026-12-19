import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, CalendarDays, Check, ChevronRight, CircleDollarSign, Database, Layers3,
  LayoutDashboard, List, Pause, Pencil, Play, Plus, Repeat2, Search, Trash2, Wallet, X
} from 'lucide-react';
import { api } from './api';
import Dialog from './components/Dialog';
import SubscriptionForm from './components/SubscriptionForm';
import { categories, currencies, dateInput, daysUntil, displayDate, money, monthlyAmount, sampleSubscriptions } from './utils';

const navigation = [
  { id: 'Overview', icon: LayoutDashboard },
  { id: 'Subscriptions', icon: Layers3 },
  { id: 'Renewals', icon: CalendarDays }
];
const categoryColors = {
  Entertainment: '#7661df', Fitness: '#32a891', Education: '#e7a34c', Productivity: '#5e9ce5', Other: '#a39ab5'
};

function Brand() {
  return <div className="brand"><span className="brand-mark"><Layers3 size={24} strokeWidth={2.2} /></span>
    <span>SubTrack<span className="brand-dot">.</span></span></div>;
}

function Sidebar({ page, setPage, online }) {
  return <aside className="sidebar">
    <Brand />
    <div className="nav-label">WORKSPACE</div>
    <nav className="navigation" aria-label="Main navigation">{navigation.map(({ id, icon: Icon }) =>
      <button key={id} className={page === id ? 'nav-item selected' : 'nav-item'} onClick={() => setPage(id)} aria-label={id} title={id} aria-current={page === id ? 'page' : undefined}>
        <Icon size={19} /><span>{id}</span>
      </button>)}
    </nav>
    <div className="sidebar-bottom"><div className="workspace-icon"><Database size={19} /></div>
      <div><strong>Local workspace</strong><span><i className={online ? 'online' : 'offline'} />{online ? 'API connected' : 'API offline'}</span></div>
    </div>
  </aside>;
}

function Metrics({ active, upcoming, currency, setCurrency }) {
  const total = active.filter(item => item.currency === currency).reduce((sum, item) => sum + monthlyAmount(item), 0);
  return <section className="metrics" aria-label="Subscription metrics">
    <div className="metric spending">
      <div className="spend-top"><span className="metric-icon spend-icon"><Wallet size={20} /></span>
        <select aria-label="Spending currency" value={currency} onChange={event => setCurrency(event.target.value)}>{currencies.map(c => <option key={c}>{c}</option>)}</select></div>
      <span className="metric-label">Monthly spending</span><strong className="spend-value">{money(total, currency)}</strong>
      <span className="spend-caption">Active subscriptions · monthly equivalent</span>
    </div>
    <div className="metric light-metric"><span className="metric-icon violet"><Repeat2 size={20} /></span>
      <span className="metric-label">Active subscriptions</span><strong>{active.length}</strong><span className="metric-caption">Currently active</span></div>
    <div className="metric light-metric"><span className="metric-icon amber"><CalendarDays size={20} /></span>
      <span className="metric-label">Upcoming renewals</span><strong>{upcoming.length}</strong><span className="metric-caption">In the next 30 days</span></div>
  </section>;
}

function SubscriptionTable({ items, onEdit, onDelete, onToggle, emptyAction, compact = false }) {
  if (!items.length) return <div className="empty-state"><span className="empty-icon"><Layers3 size={24} /></span>
    <strong>No subscriptions to show</strong><p>Try another filter or add a subscription to get started.</p>{emptyAction}</div>;
  return <div className="table-scroll"><table><thead><tr><th>Subscription</th><th>Amount</th><th>Renewal</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{items.map(item => <tr key={item._id}>
      <td><div className="name-cell"><span className="initial" style={{ '--item-color': categoryColors[item.category] }}>{item.name.slice(0, 2).toUpperCase()}</span>
        <span><strong>{item.name}</strong><small><i style={{ background: categoryColors[item.category] }} />{item.category}</small></span></div></td>
      <td><strong>{money(item.amount, item.currency)}</strong><small> / {item.billingCycle === 'Yearly' ? 'year' : 'month'}</small></td>
      <td className="date-cell">{displayDate(item.nextRenewalDate, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
      <td><span className={`status ${item.status.toLowerCase()}`}><i />{item.status}</span></td>
      <td><div className="row-actions">
        <button className="icon-button" title={`Edit ${item.name}`} aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}><Pencil size={16} /></button>
        {!compact && <><button className="icon-button" title={item.status === 'Active' ? 'Pause' : 'Resume'} aria-label={`${item.status === 'Active' ? 'Pause' : 'Resume'} ${item.name}`} onClick={() => onToggle(item)}>{item.status === 'Active' ? <Pause size={16} /> : <Play size={16} />}</button>
          <button className="icon-button danger-icon" title={`Delete ${item.name}`} aria-label={`Delete ${item.name}`} onClick={() => onDelete(item)}><Trash2 size={16} /></button></>}
      </div></td>
    </tr>)}</tbody></table></div>;
}

function RenewalList({ items, onEdit, onViewAll, full = false }) {
  const visible = full ? items : items.slice(0, 4);
  return <section className="panel renewals-panel"><div className="panel-heading"><div><h2>{full ? 'Renewal schedule' : 'Upcoming renewals'}</h2>
    <p>{full ? 'Active subscriptions renewing in the next 30 days.' : 'Payments due in the next 30 days.'}</p></div><span className="section-icon"><CalendarDays size={19} /></span></div>
    {visible.length ? <div className="renewal-list">{visible.map(item => {
      const days = daysUntil(item.nextRenewalDate);
      return <button className="renewal-item" key={item._id} onClick={() => onEdit(item)}>
        <span className="date-tile"><strong>{displayDate(item.nextRenewalDate, { day: '2-digit' })}</strong><small>{displayDate(item.nextRenewalDate, { month: 'short' })}</small></span>
        <span className="renewal-name"><strong>{item.name}</strong><small>{days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`}</small></span>
        <span className="renewal-price">{money(item.amount, item.currency)}</span>
      </button>;
    })}</div> : <p className="panel-empty">No renewals due in the next 30 days.</p>}
    {!full && <button className="text-link" onClick={onViewAll}>View renewal schedule <ArrowRight size={16} /></button>}
  </section>;
}

function Breakdown({ active, currency }) {
  const values = categories.map(category => ({ category, amount: active.filter(item => item.currency === currency && item.category === category)
    .reduce((sum, item) => sum + monthlyAmount(item), 0) })).filter(item => item.amount > 0).sort((a, b) => b.amount - a.amount);
  const total = values.reduce((sum, item) => sum + item.amount, 0);
  return <section className="panel breakdown"><div className="panel-heading"><div><h2>Spending breakdown</h2><p>Monthly equivalent by category · {currency}</p></div>
    <span className="section-icon"><CircleDollarSign size={19} /></span></div>
    {values.length ? <div className="breakdown-list">{values.map(({ category, amount }) => <div key={category}>
      <div className="bar-label"><span><i style={{ background: categoryColors[category] }} />{category}</span><strong>{money(amount, currency)}</strong></div>
      <div className="bar-track"><span style={{ width: `${amount / total * 100}%`, background: categoryColors[category] }} /></div>
    </div>)}</div> : <p className="panel-empty">No active spending in {currency} yet.</p>}
  </section>;
}

export default function App() {
  const [page, setPage] = useState('Overview');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState(undefined);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [status, setStatus] = useState('All statuses');
  const [currency, setCurrency] = useState('INR');

  async function refresh() {
    setLoading(true);
    try { const data = await api.list(); setItems(data); setOnline(true); setError(''); }
    catch { setOnline(false); setError('Cannot load subscriptions. Check that the API and MongoDB are running, then retry.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer); }, [notice]);
  const active = useMemo(() => items.filter(item => item.status === 'Active'), [items]);
  const upcoming = useMemo(() => active.filter(item => { const days = daysUntil(item.nextRenewalDate); return days >= 0 && days <= 30; })
    .sort((a, b) => dateInput(a.nextRenewalDate).localeCompare(dateInput(b.nextRenewalDate))), [active]);
  const filtered = items.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (category === 'All categories' || item.category === category) && (status === 'All statuses' || item.status === status));
  async function save(data) {
    if (editor) await api.update(editor._id, data); else await api.create(data);
    setEditor(undefined); setNotice(editor ? 'Subscription updated' : 'Subscription added'); await refresh();
  }
  async function toggle(item) {
    try { await api.update(item._id, { status: item.status === 'Active' ? 'Paused' : 'Active' });
      setNotice(item.status === 'Active' ? 'Subscription paused' : 'Subscription resumed'); await refresh(); }
    catch (err) { setError(err.message); }
  }
  async function remove() {
    setBusy(true);
    try { await api.remove(deleting._id); setDeleting(null); setNotice('Subscription deleted'); await refresh(); }
    catch (err) { setError(err.message); setDeleting(null); }
    finally { setBusy(false); }
  }
  async function loadSamples() {
    setBusy(true); setError('');
    try { for (const item of sampleSubscriptions) await api.create(item); await refresh(); setNotice('Sample subscriptions added'); }
    catch (err) { await refresh(); setError(`Could not finish adding sample data. ${err.message}`); }
    finally { setBusy(false); }
  }
  const addButton = <button className="button primary" onClick={() => setEditor(null)}><Plus size={18} /> Add subscription</button>;
  const tableProps = { onEdit: setEditor, onDelete: setDeleting, onToggle: toggle };
  return <div className="shell"><Sidebar page={page} setPage={setPage} online={online} />
    <main className="main"><header className="topbar"><div className="breadcrumb"><span>Workspace</span><ChevronRight size={15} /><strong>{page}</strong></div>
      <div className="today"><CalendarDays size={16} />{displayDate(new Date(), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div></header>
      <div className="content"><div className="page-heading"><div><div className="eyebrow">SUBTRACK WORKSPACE</div>
        <h1>{page === 'Overview' ? 'Subscription overview' : page}</h1>
        <p>{page === 'Overview' ? 'Your recurring spending and renewals at a glance.' : page === 'Subscriptions' ? 'Manage your recurring payments in one place.' : 'Keep track of the payments coming up next.'}</p></div>{addButton}</div>
      {error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={refresh}>Retry</button><button aria-label="Dismiss error" onClick={() => setError('')}><X size={16} /></button></div>}
      {loading ? <div className="panel panel-empty">Loading workspace…</div> : <>
        {page === 'Overview' && <><Metrics active={active} upcoming={upcoming} currency={currency} setCurrency={setCurrency} />
          <div className="dashboard-grid"><div className="dashboard-primary"><section className="panel">
            <div className="panel-heading"><div><h2>Subscriptions</h2><p>Your latest recurring payments.</p></div>
              <button className="text-link" onClick={() => setPage('Subscriptions')}>View all <ArrowRight size={16} /></button></div>
            <SubscriptionTable items={items.slice(0, 5)} {...tableProps} compact emptyAction={<div className="empty-actions">{addButton}<button className="button secondary" onClick={loadSamples} disabled={busy}>Load sample data</button></div>} />
          </section><Breakdown active={active} currency={currency} /></div>
          <RenewalList items={upcoming} onEdit={setEditor} onViewAll={() => setPage('Renewals')} /></div></>}
        {page === 'Subscriptions' && <section className="panel"><div className="panel-heading"><div><h2>All subscriptions</h2><p>{filtered.length} of {items.length} subscriptions</p></div><span className="section-icon"><List size={19} /></span></div>
          <div className="filters"><label className="search"><Search size={17} /><input aria-label="Search subscriptions" placeholder="Search subscriptions" value={query} onChange={e => setQuery(e.target.value)} /></label>
            <select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}>{['All categories', ...categories].map(c => <option key={c}>{c}</option>)}</select>
            <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}>{['All statuses', 'Active', 'Paused'].map(s => <option key={s}>{s}</option>)}</select></div>
          <SubscriptionTable items={filtered} {...tableProps} emptyAction={!items.length && <button className="button secondary" onClick={loadSamples} disabled={busy}>Load sample data</button>} />
        </section>}
        {page === 'Renewals' && <RenewalList items={upcoming} onEdit={setEditor} full />}
      </>}
      </div>
    </main>
    {editor !== undefined && <SubscriptionForm item={editor} onClose={() => setEditor(undefined)} onSave={save} />}
    {deleting && <Dialog title="Delete subscription?" subtitle={`This will permanently remove ${deleting.name}.`} onClose={() => { if (!busy) setDeleting(null); }}>
      <div className="dialog-actions"><button className="button secondary" onClick={() => setDeleting(null)} disabled={busy}>Cancel</button>
        <button className="button destructive" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete subscription'}</button></div>
    </Dialog>}
    {notice && <div className="toast" role="status"><Check size={17} />{notice}</div>}
  </div>;
}
