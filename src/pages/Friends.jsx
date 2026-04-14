import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';

export default function Friends() {
  const { friends, setFriends, showToast } = useFinance();
  const { theme } = useTheme();
  const [newFriend, setNewFriend] = useState({ name: '', avatar: '👤' });
  const [sharedExpenses, setSharedExpenses] = useState([
    { id: '1', desc: 'Dinner at Olive', amount: 2400, splitWith: '1', paidBy: 'me', settled: false },
    { id: '2', desc: 'Movie tickets', amount: 800, splitWith: '2', paidBy: 'friend', settled: true },
  ]);
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
  const AVATARS = ['👩', '👨', '🧑', '👧', '👦', '🧔', '👩‍💼', '👨‍💼'];
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [expForm, setExpForm] = useState({ desc: '', amount: '', splitWith: friends[0]?.id || '', paidBy: 'me' });

  const addFriend = () => {
    if (!newFriend.name) return;
    setFriends(prev => [...prev, { ...newFriend, id: Date.now().toString(), balance: 0 }]);
    setNewFriend({ name: '', avatar: '👤' });
    showToast('Friend added! 👥');
  };

  const removeFriend = (id) => {
    setFriends(prev => prev.filter(f => f.id !== id));
    showToast('Friend removed', 'info');
  };

  const addSharedExpense = () => {
    if (!expForm.desc || !expForm.amount || !expForm.splitWith) return;
    const half = Number(expForm.amount) / 2;
    setSharedExpenses(prev => [...prev, { ...expForm, id: Date.now().toString(), settled: false }]);
    setFriends(prev => prev.map(f => f.id === expForm.splitWith
      ? { ...f, balance: f.balance + (expForm.paidBy === 'me' ? half : -half) }
      : f
    ));
    setExpForm({ desc: '', amount: '', splitWith: friends[0]?.id || '', paidBy: 'me' });
    setShowAddExpense(false);
    showToast('Shared expense added! 🤝');
  };

  const settle = (id) => {
    setSharedExpenses(prev => prev.map(e => e.id === id ? { ...e, settled: true } : e));
    showToast('Expense settled ✅');
  };

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Friends & Family 👥</div>
          <div className="page-subtitle">Track shared expenses and balances</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddExpense(p => !p)}>
          🤝 Split Expense
        </button>
      </div>

      {/* Add shared expense */}
      {showAddExpense && (
        <div className="card" style={{ marginBottom: 20, border: `1px solid ${theme.accent1}44` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Split a New Expense</div>
          <div className="form-grid" style={{ marginBottom: 12 }}>
            <div className="input-group">
              <label className="input-label">Description</label>
              <input className="input" placeholder="e.g. Dinner, Movie" value={expForm.desc} onChange={e => setExpForm(p => ({ ...p, desc: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Total Amount (₹)</label>
              <input className="input" type="number" value={expForm.amount} onChange={e => setExpForm(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Split With</label>
              <select className="input" value={expForm.splitWith} onChange={e => setExpForm(p => ({ ...p, splitWith: e.target.value }))}>
                {friends.map(f => <option key={f.id} value={f.id}>{f.avatar} {f.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Paid By</label>
              <select className="input" value={expForm.paidBy} onChange={e => setExpForm(p => ({ ...p, paidBy: e.target.value }))}>
                <option value="me">Me</option>
                <option value="friend">Friend</option>
              </select>
            </div>
          </div>
          <button className="btn btn-primary" onClick={addSharedExpense}>Add Split 🤝</button>
        </div>
      )}

      <div className="grid-2">
        {/* Friends list */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Your Circle ({friends.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {friends.map(f => (
              <div key={f.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 14px', background: 'var(--bgSecondary)', borderRadius: 'var(--radius-sm)',
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%', fontSize: 22,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: `${theme.accent1}22`,
                }}>{f.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{f.name}</div>
                  <div style={{ fontSize: 12, color: f.balance > 0 ? '#22c55e' : f.balance < 0 ? '#ef4444' : 'var(--textMuted)' }}>
                    {f.balance > 0 ? `Owes you ${fmt(f.balance)}` : f.balance < 0 ? `You owe ${fmt(Math.abs(f.balance))}` : 'All settled ✅'}
                  </div>
                </div>
                <button className="btn-icon" onClick={() => removeFriend(f.id)}>🗑️</button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            {AVATARS.map(a => (
              <button key={a} type="button"
                style={{
                  fontSize: 20, padding: '4px 8px', borderRadius: 8, border: `2px solid ${newFriend.avatar === a ? theme.accent1 : 'var(--border)'}`,
                  background: newFriend.avatar === a ? theme.accent1 + '22' : 'var(--bgSecondary)', cursor: 'pointer',
                }}
                onClick={() => setNewFriend(p => ({ ...p, avatar: a }))}>{a}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input" placeholder="Friend's name" value={newFriend.name} onChange={e => setNewFriend(p => ({ ...p, name: e.target.value }))} />
            <button className="btn btn-primary btn-sm" onClick={addFriend}>Add</button>
          </div>
        </div>

        {/* Shared expenses */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Shared Expenses</div>
          {sharedExpenses.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">🤝</div><div>No shared expenses</div></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sharedExpenses.map(exp => {
                const friend = friends.find(f => f.id === exp.splitWith);
                return (
                  <div key={exp.id} style={{
                    padding: '12px 14px', background: exp.settled ? 'var(--bgSecondary)' : `${theme.accent1}0d`,
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${exp.settled ? 'var(--border)' : theme.accent1 + '33'}`,
                    opacity: exp.settled ? 0.7 : 1,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{exp.desc}</div>
                      <div style={{ fontWeight: 700 }}>{fmt(exp.amount)}</div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--textMuted)', marginBottom: exp.settled ? 0 : 8 }}>
                      With {friend?.avatar} {friend?.name || 'Unknown'} • {exp.paidBy === 'me' ? 'You paid' : 'They paid'} • Each: {fmt(Number(exp.amount) / 2)}
                    </div>
                    {!exp.settled && (
                      <button className="btn btn-secondary btn-sm" onClick={() => settle(exp.id)}>✓ Settle</button>
                    )}
                    {exp.settled && <span style={{ fontSize: 12, color: '#22c55e', fontWeight: 700 }}>✅ Settled</span>}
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
