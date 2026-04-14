import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';

export default function Milestones() {
  const { transactions, goals, addGoal, updateGoal, deleteGoal } = useFinance();
  const { theme } = useTheme();
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', target: '', saved: '0', emoji: '🎯', color: theme.accent1 });
  const [contributing, setContributing] = useState({});

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title || !form.target) return;
    addGoal(form);
    setForm({ title: '', target: '', saved: '0', emoji: '🎯', color: theme.accent1 });
    setShowForm(false);
  };

  const handleContribute = (id, goal) => {
    const amount = Number(contributing[id] || 0);
    if (!amount) return;
    const newSaved = Math.min(Number(goal.saved) + amount, Number(goal.target));
    updateGoal(id, { saved: newSaved });
    setContributing(p => ({ ...p, [id]: '' }));
  };

  const EMOJIS = ['🎯', '✈️', '💻', '🏠', '🚗', '📚', '💍', '🎮', '👗', '🏋️'];

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Goals & Milestones 🏆</div>
          <div className="page-subtitle">Track your saving goals</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(p => !p)}>
          {showForm ? '✕ Cancel' : '➕ New Goal'}
        </button>
      </div>

      {/* Add goal form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24, border: `1px solid ${theme.accent1}44` }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>🎯 Create a New Goal</div>
          <form onSubmit={handleAdd}>
            <div className="form-grid" style={{ marginBottom: 16 }}>
              <div className="input-group">
                <label className="input-label">Goal Title</label>
                <input className="input" placeholder="e.g. Europe Trip" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="input-label">Target Amount (₹)</label>
                <input className="input" type="number" placeholder="50000" value={form.target} onChange={e => setForm(p => ({ ...p, target: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="input-label">Already Saved (₹)</label>
                <input className="input" type="number" value={form.saved} onChange={e => setForm(p => ({ ...p, saved: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="input-label">Choose Emoji</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {EMOJIS.map(em => (
                    <button key={em} type="button"
                      style={{
                        fontSize: 22, padding: '4px 8px', borderRadius: 8,
                        border: `2px solid ${form.emoji === em ? theme.accent1 : 'var(--border)'}`,
                        background: form.emoji === em ? theme.accent1 + '22' : 'var(--bgSecondary)',
                        cursor: 'pointer',
                      }}
                      onClick={() => setForm(p => ({ ...p, emoji: em }))}>{em}</button>
                  ))}
                </div>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Create Goal 🎯</button>
          </form>
        </div>
      )}

      {/* Goals */}
      {goals.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🎯</div>
            <div className="empty-state-title">No goals yet</div>
            <div>Create a saving goal to get started!</div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {goals.map(g => {
            const pct = Number(g.target) > 0 ? Math.min(100, (Number(g.saved) / Number(g.target)) * 100) : 0;
            const remaining = Number(g.target) - Number(g.saved);
            const isDone = pct >= 100;
            return (
              <div key={g.id} className="card" style={{
                border: isDone ? '2px solid #22c55e' : `1px solid ${g.color || theme.accent1}44`,
                background: isDone ? '#22c55e0a' : 'var(--bgCard)',
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: 16, fontSize: 28,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: `${g.color || theme.accent1}22`,
                    flexShrink: 0,
                  }}>{g.emoji}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 17 }}>{g.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--textMuted)', marginTop: 2 }}>
                      {fmt(g.saved)} saved of {fmt(g.target)}
                      {isDone && <span style={{ marginLeft: 8, color: '#22c55e', fontWeight: 700 }}>✅ Complete!</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: 24, color: g.color || theme.accent1 }}>{pct.toFixed(0)}%</div>
                    <div style={{ fontSize: 12, color: 'var(--textMuted)' }}>{fmt(remaining)} left</div>
                  </div>
                  <button className="btn-icon" onClick={() => deleteGoal(g.id)} style={{ fontSize: 14 }}>🗑️</button>
                </div>

                <div className="progress-bar-wrap" style={{ height: 10, marginBottom: 14 }}>
                  <div className="progress-bar" style={{
                    width: `${pct}%`,
                    background: isDone ? '#22c55e' : `linear-gradient(90deg, ${g.color || theme.accent1}, ${theme.accent2})`,
                  }} />
                </div>

                {!isDone && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      type="number"
                      placeholder="Add ₹ to savings"
                      value={contributing[g.id] || ''}
                      onChange={e => setContributing(p => ({ ...p, [g.id]: e.target.value }))}
                      style={{ flex: 1 }}
                    />
                    <button className="btn btn-primary btn-sm" onClick={() => handleContribute(g.id, g)}>
                      + Contribute
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
