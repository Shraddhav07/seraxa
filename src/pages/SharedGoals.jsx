import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';

const SAMPLE_SHARED_GOALS = [
  { id: 'sg1', title: 'Family Vacation 🏖️', target: 100000, contributions: [{ name: 'You', amount: 25000 }, { name: 'Priya', amount: 20000 }, { name: 'Rohan', amount: 15000 }], color: '#b39ddb', emoji: '🏖️' },
  { id: 'sg2', title: 'New Home Fund 🏠', target: 500000, contributions: [{ name: 'You', amount: 80000 }, { name: 'Priya', amount: 60000 }], color: '#80cbc4', emoji: '🏠' },
];

export default function SharedGoals() {
  const { theme } = useTheme();
  const { showToast, friends } = useFinance();
  const [goals, setGoals] = useState(SAMPLE_SHARED_GOALS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', target: '', emoji: '🎯', color: theme.accent1 });
  const [contributing, setContributing] = useState({});
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  const addGoal = () => {
    if (!form.title || !form.target) return;
    const newGoal = { ...form, id: Date.now().toString(), contributions: [{ name: 'You', amount: 0 }] };
    setGoals(prev => [...prev, newGoal]);
    setForm({ title: '', target: '', emoji: '🎯', color: theme.accent1 });
    setShowForm(false);
    showToast('Shared goal created! 🎯');
  };

  const contribute = (goalId, name) => {
    const amount = Number(contributing[`${goalId}-${name}`] || 0);
    if (!amount) return;
    setGoals(prev => prev.map(g => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        contributions: g.contributions.map(c => c.name === name ? { ...c, amount: c.amount + amount } : c),
      };
    }));
    setContributing(p => ({ ...p, [`${goalId}-${name}`]: '' }));
    showToast('Contribution added! 💰');
  };

  const EMOJIS = ['🏖️', '🏠', '🚗', '✈️', '🎉', '💍', '📱', '🎓'];

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Shared Goals 🎯</div>
          <div className="page-subtitle">Save together, achieve together</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(p => !p)}>
          ➕ New Shared Goal
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24, border: `1px solid ${theme.accent1}44` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Create Shared Goal</div>
          <div className="form-grid" style={{ marginBottom: 12 }}>
            <div className="input-group">
              <label className="input-label">Goal Title</label>
              <input className="input" placeholder="e.g. Family Trip" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Target (₹)</label>
              <input className="input" type="number" value={form.target} onChange={e => setForm(p => ({ ...p, target: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
            {EMOJIS.map(em => (
              <button key={em} type="button"
                style={{
                  fontSize: 22, padding: '4px 8px', borderRadius: 8,
                  border: `2px solid ${form.emoji === em ? theme.accent1 : 'var(--border)'}`,
                  background: form.emoji === em ? theme.accent1 + '22' : 'var(--bgSecondary)', cursor: 'pointer',
                }}
                onClick={() => setForm(p => ({ ...p, emoji: em }))}>{em}</button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={addGoal}>Create 🎯</button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {goals.map(g => {
          const totalSaved = g.contributions.reduce((s, c) => s + c.amount, 0);
          const pct = Number(g.target) > 0 ? Math.min(100, (totalSaved / Number(g.target)) * 100) : 0;
          const members = [{ name: 'You' }, ...friends.filter((_, i) => i < 2)];
          const allMembers = [...new Set([...g.contributions.map(c => c.name), ...members.map(m => m.name)])];

          return (
            <div key={g.id} className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 16, fontSize: 26,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: `${g.color}22`, flexShrink: 0,
                }}>{g.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>{g.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--textMuted)' }}>
                    {fmt(totalSaved)} of {fmt(g.target)} saved
                  </div>
                </div>
                <div style={{ fontWeight: 800, fontSize: 28, color: g.color }}>{pct.toFixed(0)}%</div>
              </div>

              <div className="progress-bar-wrap" style={{ height: 10, marginBottom: 20 }}>
                <div className="progress-bar" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${g.color}, ${theme.accent2})` }} />
              </div>

              {/* Contributions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {g.contributions.map(c => {
                  const cPct = totalSaved > 0 ? (c.amount / totalSaved) * 100 : 0;
                  return (
                    <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontWeight: 600, fontSize: 13, width: 80, flexShrink: 0 }}>
                        {c.name === 'You' ? '🙋 You' : friends.find(f => f.name === c.name)?.avatar + ' ' + c.name || c.name}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ height: 8, background: 'var(--bgSecondary)', borderRadius: 99, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${cPct}%`, background: g.color, borderRadius: 99, transition: 'width 0.6s ease' }} />
                        </div>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: 13, width: 80, textAlign: 'right' }}>{fmt(c.amount)}</span>
                    </div>
                  );
                })}
              </div>

              {/* Add contribution */}
              <div style={{ display: 'flex', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <input
                  className="input"
                  type="number"
                  placeholder="Add your contribution (₹)"
                  value={contributing[`${g.id}-You`] || ''}
                  onChange={e => setContributing(p => ({ ...p, [`${g.id}-You`]: e.target.value }))}
                />
                <button className="btn btn-primary btn-sm" onClick={() => contribute(g.id, 'You')}>
                  + Contribute
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
