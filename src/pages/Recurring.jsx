import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';

export default function Recurring() {
  const { recurringTxns, addRecurring, deleteRecurring, categories } = useFinance();
  const [form, setForm] = useState({ type: 'expense', amount: '', category: 'bills', note: '', frequency: 'monthly' });
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount) return;
    addRecurring(form);
    setForm({ type: 'expense', amount: '', category: 'bills', note: '', frequency: 'monthly' });
  };

  const freqColors = { daily: '#ef9a9a', weekly: '#ffe082', monthly: '#80cbc4', yearly: '#b39ddb' };

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Recurring 🔄</div>
          <div className="page-subtitle">Set up automatic recurring transactions</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Add recurring */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>➕ New Recurring</div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {['expense', 'income'].map(t => (
                <button key={t} type="button"
                  onClick={() => set('type', t)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${form.type === t ? (t === 'income' ? '#22c55e' : '#ef4444') : 'var(--border)'}`,
                    background: form.type === t ? (t === 'income' ? '#22c55e22' : '#ef444422') : 'transparent',
                    color: form.type === t ? (t === 'income' ? '#22c55e' : '#ef4444') : 'var(--textMuted)',
                    cursor: 'pointer', fontWeight: 600, fontSize: 13,
                  }}>
                  {t === 'income' ? '📈 Income' : '📉 Expense'}
                </button>
              ))}
            </div>
            <div className="input-group">
              <label className="input-label">Amount (₹)</label>
              <input className="input" type="number" placeholder="0.00" value={form.amount} onChange={e => set('amount', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Note</label>
              <input className="input" placeholder="e.g. Netflix subscription" value={form.note} onChange={e => set('note', e.target.value)} />
            </div>
            <div className="form-grid">
              <div className="input-group">
                <label className="input-label">Category</label>
                <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Frequency</label>
                <select className="input" value={form.frequency} onChange={e => set('frequency', e.target.value)}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Set Recurring 🔄</button>
          </form>
        </div>

        {/* List */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Active Recurring ({recurringTxns.length})</div>
          {recurringTxns.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔄</div>
              <div className="empty-state-title">No recurring transactions</div>
              <div>Add one to track subscriptions, rent, etc.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recurringTxns.map(t => {
                const cat = categories.find(c => c.id === t.category);
                return (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 14px', background: 'var(--bgSecondary)', borderRadius: 'var(--radius-sm)',
                  }}>
                    <span style={{ fontSize: 22 }}>{cat?.emoji || '📦'}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{t.note || cat?.label}</div>
                      <span style={{
                        display: 'inline-block', padding: '2px 8px', borderRadius: 99,
                        background: freqColors[t.frequency] + '33', color: freqColors[t.frequency],
                        fontSize: 11, fontWeight: 700, marginTop: 2,
                      }}>{t.frequency}</span>
                    </div>
                    <span style={{ fontWeight: 700, color: t.type === 'income' ? '#22c55e' : '#ef4444' }}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </span>
                    <button className="btn-icon" onClick={() => deleteRecurring(t.id)}>🗑️</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
