import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';

export default function AddTransaction() {
  const { addTransaction, categories, addCustomCategory, dataLoading } = useFinance();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    type: 'expense', amount: '', category: 'food',
    note: '', date: new Date().toISOString().slice(0, 10),
  });
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCat, setNewCat] = useState({ emoji: '⭐', label: '' });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) e.amount = 'Enter a valid amount';
    if (!form.date) e.date = 'Pick a date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    addTransaction(form);
    navigate('/history');
  };

  const handleAddCat = () => {
    if (!newCat.label) return;
    addCustomCategory(newCat);
    setShowAddCat(false);
    setNewCat({ emoji: '⭐', label: '' });
  };

  if (dataLoading) return <LoadingScreen message="Syncing categories..." />;

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">New Transaction ➕</div>
          <div className="page-subtitle">Track your income or expenses to see where your money goes.</div>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {/* Type toggle */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
            {['expense', 'income'].map(t => (
              <button key={t} type="button"
                onClick={() => set('type', t)}
                style={{
                  flex: 1, padding: '16px', borderRadius: 'var(--radius)',
                  border: `2px solid ${form.type === t ? (t === 'income' ? '#22c55e' : '#ef4444') : 'var(--border)'}`,
                  background: form.type === t ? (t === 'income' ? '#22c55e1a' : '#ef44441a') : 'var(--bgSecondary)',
                  color: form.type === t ? (t === 'income' ? '#22c55e' : '#ef4444') : 'var(--textLight)',
                  fontWeight: 700, fontSize: 16, cursor: 'pointer', transition: 'all 0.2s',
                  boxShadow: form.type === t ? (t === 'income' ? '0 4px 12px rgba(34, 197, 94, 0.2)' : '0 4px 12px rgba(239, 68, 68, 0.2)') : 'none',
                }}>
                {t === 'income' ? '📈 Income' : '📉 Expense'}
              </button>
            ))}
          </div>

          <div className="form-grid" style={{ marginBottom: 24 }}>
            <div className="input-group">
              <label className="input-label">Amount (₹) *</label>
              <input className="input" type="number" placeholder="0.00" value={form.amount}
                onChange={e => set('amount', e.target.value)} min="0" step="0.01" style={{ fontSize: 18, fontWeight: 700 }} />
              {errors.amount && <span style={{ color: '#ef4444', fontSize: 12, fontWeight: 600 }}>{errors.amount}</span>}
            </div>
            <div className="input-group">
              <label className="input-label">Date *</label>
              <input className="input" type="date" value={form.date}
                onChange={e => set('date', e.target.value)} />
              {errors.date && <span style={{ color: '#ef4444', fontSize: 12, fontWeight: 600 }}>{errors.date}</span>}
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: 24 }}>
            <label className="input-label">Description / Note (optional)</label>
            <input className="input" placeholder="e.g. Weekly grocery shopping" value={form.note}
              onChange={e => set('note', e.target.value)} />
          </div>

          {/* Category picker */}
          <div className="input-group" style={{ marginBottom: 30 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <label className="input-label">Select Category</label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAddCat(p => !p)}>
                ✨ Add Custom
              </button>
            </div>
            <div className="category-grid">
              {categories.map(cat => (
                <div key={cat.id}
                  className={`category-chip${form.category === cat.id ? ' selected' : ''}`}
                  onClick={() => set('category', cat.id)}
                  style={form.category === cat.id ? { 
                    '--accent1': cat.color,
                    background: `${cat.color}22`,
                    border: `1px solid ${cat.color}44`
                  } : {}}>
                  <span className="category-chip-emoji">{cat.emoji}</span>
                  {cat.label}
                </div>
              ))}
            </div>

            {showAddCat && (
              <div style={{
                display: 'flex', gap: 10, marginTop: 16, padding: 16,
                background: 'var(--bgSecondary)', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', animation: 'slideDown 0.3s ease'
              }}>
                <input className="input" placeholder="Emoji" value={newCat.emoji}
                  onChange={e => setNewCat(p => ({ ...p, emoji: e.target.value }))} style={{ width: 70, textAlign: 'center' }} />
                <input className="input" placeholder="Category name" value={newCat.label}
                  onChange={e => setNewCat(p => ({ ...p, label: e.target.value }))} />
                <button type="button" className="btn btn-primary btn-sm" onClick={handleAddCat}>Save</button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
            <button type="submit" className="btn btn-primary btn-lg" style={{ 
              flex: 1, 
              background: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
              boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)'
            }}>
              Confirm Transaction 💾
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate(-1)} style={{ flex: 1 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
