import { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';

export default function MonthlyLimit() {
  const { budgets, updateBudget, monthlyExpense, dataLoading } = useFinance();
  const { theme } = useTheme();
  const [limit, setLimit] = useState(budgets.monthly);

  useEffect(() => {
    setLimit(budgets.monthly);
  }, [budgets.monthly]);

  if (dataLoading) return <LoadingScreen message="Checking your budget limits..." />;

  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
  const pct = budgets.monthly > 0 ? Math.min(100, (monthlyExpense / budgets.monthly) * 100) : 0;
  const remaining = budgets.monthly - monthlyExpense;
  const isOver = remaining < 0;

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Monthly Limit 📅</div>
          <div className="page-subtitle">Set and manage your total monthly spending cap.</div>
        </div>
      </div>

      {/* Hero status */}
      <div className="card card-lg" style={{
        background: isOver
          ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(239, 68, 68, 0.05))'
          : 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))',
        border: `1px solid ${isOver ? '#ef4444' : '#3b82f6'}44`,
        textAlign: 'center', marginBottom: 24,
        padding: '40px 20px'
      }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>{isOver ? '🚨' : '✅'}</div>
        <div style={{ fontSize: 13, color: 'var(--textMuted)', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1.5 }}>
          {isOver ? 'OVER BUDGET' : 'AVAILABLE TO SPEND'}
        </div>
        <div style={{ fontSize: 56, fontWeight: 900, color: isOver ? '#ef4444' : '#22c55e', letterSpacing: '-2px' }}>
          {fmt(Math.abs(remaining))}
        </div>
        <div style={{ marginTop: 24 }}>
          <div className="progress-bar-wrap" style={{ height: 14, maxWidth: 500, margin: '0 auto', background: 'var(--bgSecondary)' }}>
            <div className="progress-bar" style={{
              width: `${pct}%`,
              background: pct > 90 
                ? 'linear-gradient(90deg, #ef4444, #ff6b6b)' 
                : 'linear-gradient(90deg, #3b82f6, #60a5fa)',
              boxShadow: pct > 0 ? `0 0 10px ${pct > 90 ? '#ef444444' : '#3b82f644'}` : 'none'
            }} />
          </div>
          <div style={{ marginTop: 12, fontSize: 13, color: 'var(--textLight)', fontWeight: 500 }}>
            {fmt(monthlyExpense)} spent of {fmt(budgets.monthly)} ({pct.toFixed(0)}%)
          </div>
        </div>
      </div>

      {/* Edit limit */}
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20, color: 'var(--text)' }}>Adjust Monthly Budget</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', maxWidth: 450 }}>
          <div className="input-group" style={{ flex: 1 }}>
            <label className="input-label">Monthly Spending Cap (₹)</label>
            <input 
              className="input" 
              type="number" 
              value={limit} 
              onChange={e => setLimit(e.target.value)} 
              placeholder="30000" 
              style={{ fontSize: 18, fontWeight: 700 }}
            />
          </div>
          <button className="btn btn-primary" style={{ padding: '12px 24px', background: '#3b82f6' }} onClick={() => updateBudget({ monthly: Number(limit) })}>
            Save Limit 💾
          </button>
        </div>

        {/* Quick presets */}
        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 12, color: 'var(--textMuted)', marginBottom: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Quick Presets</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[10000, 20000, 30000, 50000, 75000, 100000].map(v => (
              <button key={v} 
                className={`btn ${Number(budgets.monthly) === v ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                style={Number(budgets.monthly) === v ? { background: '#3b82f6' } : {}}
                onClick={() => { setLimit(v); updateBudget({ monthly: v }); }}>
                {fmt(v)}
              </button>
            ))}
          </div>
        </div>

        {/* Quick summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 30, borderTop: '1px solid var(--border)', paddingTop: 30 }}>
          {[
            { label: 'Total Budget', value: fmt(budgets.monthly), emoji: '🎯', color: '#3b82f6' },
            { label: 'Current Spend', value: fmt(monthlyExpense), emoji: '💸', color: '#22c55e' },
            { label: 'Budget Status', value: isOver ? 'OVER' : 'SAFE', emoji: isOver ? '⚠️' : '🛡️', color: isOver ? '#ef4444' : '#22c55e' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center', padding: '16px', background: 'var(--bgSecondary)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.emoji}</div>
              <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 4, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--textMuted)', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
