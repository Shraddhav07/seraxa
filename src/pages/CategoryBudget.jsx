import { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';

export default function CategoryBudget() {
  const { budgets, updateBudget, categorySpend, categories, dataLoading } = useFinance();
  const { theme } = useTheme();
  const [edits, setEdits] = useState({ ...budgets.categories });

  useEffect(() => {
    setEdits({ ...budgets.categories });
  }, [budgets.categories]);

  if (dataLoading) return <LoadingScreen message="Loading category budgets..." />;

  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  const save = () => {
    updateBudget({ categories: edits });
  };

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Category Targets 🗂️</div>
          <div className="page-subtitle">Set granular spending limits for each category.</div>
        </div>
        <button className="btn btn-primary" style={{ background: '#3b82f6' }} onClick={save}>
          Apply Changes 💾
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {categories.map(cat => {
          const budget = Number(edits[cat.id] || 0);
          const spent = Number(categorySpend[cat.id] || 0);
          const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
          const isOver = spent > budget && budget > 0;

          return (
            <div key={cat.id} className="card" style={{ padding: '20px 24px', borderLeft: `4px solid ${budget > 0 ? (isOver ? '#ef4444' : '#3b82f6') : 'var(--border)'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{ 
                  width: 48, height: 48, borderRadius: '12px', background: 'var(--bgSecondary)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                  border: '1px solid var(--border)'
                }}>
                  {cat.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--text)' }}>{cat.label}</div>
                  <div style={{ fontSize: 13, color: 'var(--textMuted)', marginTop: 2 }}>
                    {fmt(spent)} utilized {budget > 0 ? `of ${fmt(budget)}` : '(uncapped)'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <span style={{
                      fontSize: 14, fontWeight: 800,
                      color: isOver ? '#ef4444' : pct > 80 ? '#f59e0b' : '#3b82f6',
                    }}>
                      {budget > 0 ? `${pct.toFixed(0)}%` : 'Unlimited'}
                    </span>
                    {isOver && <span style={{ fontSize: 10, color: '#ef4444', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>Over Budget!</span>}
                  </div>
                  <div className="input-group" style={{ marginBottom: 0 }}>
                    <input
                      className="input"
                      type="number"
                      value={edits[cat.id] || ''}
                      onChange={e => setEdits(p => ({ ...p, [cat.id]: e.target.value }))}
                      placeholder="Amt"
                      style={{ width: 100, textAlign: 'right', fontWeight: 700 }}
                    />
                  </div>
                </div>
              </div>
              {budget > 0 && (
                <div className="progress-bar-wrap" style={{ height: 8 }}>
                  <div className="progress-bar" style={{
                    width: `${pct}%`,
                    background: isOver
                      ? 'linear-gradient(90deg, #ef4444, #ff6b6b)'
                      : pct > 80
                        ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                        : `linear-gradient(90deg, #3b82f6, #60a5fa)`,
                  }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
