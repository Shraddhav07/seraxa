import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { format, subDays } from 'date-fns';

const QUOTES = [
  { text: "Small steps every day lead to big financial wins.", author: "— Seraxa" },
  { text: "A budget is telling your money where to go instead of wondering where it went.", author: "— Dave Ramsey" },
  { text: "Do not save what is left after spending, but spend what is left after saving.", author: "— Warren Buffett" },
  { text: "An investment in knowledge pays the best interest.", author: "— Benjamin Franklin" },
];

function StatCard({ label, value, sub, emoji, accentColor, trend }) {
  return (
    <div className="stat-card" style={{ '--accent-color': accentColor }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div className="stat-label">{label}</div>
          <div className="stat-value" style={{ color: 'var(--accent1)' }}>{value}</div>
          {sub && <div className="stat-sub">{sub}</div>}
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: 30 }}>{emoji}</span>
          {trend !== undefined && (
            <div style={{ fontSize: 11, fontWeight: 700, marginTop: 4, color: trend >= 0 ? '#22c55e' : '#ef4444' }}>
              {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { 
    transactions, balance, totalIncome, totalExpense, 
    monthlyExpense, budgets, streak, categories, goals,
    dataLoading 
  } = useFinance();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [quoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));

  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  if (dataLoading) return <LoadingScreen />;

  // Last 7 days bar chart
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const key = format(d, 'yyyy-MM-dd');
    const spent = transactions
      .filter(t => t.type === 'expense' && t.date?.slice(0, 10) === key)
      .reduce((s, t) => s + Number(t.amount), 0);
    return { day: format(d, 'EEE'), spent };
  });

  // Pie by category (top 6)
  const pieData = categories
    .map(c => ({
      name: c.emoji + ' ' + c.label,
      value: transactions.filter(t => t.category === c.id && t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
      color: c.color,
    }))
    .filter(d => d.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const budgetPct = budgets.monthly > 0 ? Math.min(100, (monthlyExpense / budgets.monthly) * 100) : 0;
  const recentTxns = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const quote = QUOTES[quoteIdx];

  // Top active goal
  const activeGoal = goals.find(g => Number(g.saved) < Number(g.target));
  const goalPct = activeGoal ? Math.min(100, (Number(activeGoal.saved) / Number(activeGoal.target)) * 100) : 0;

  const savings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(0) : 0;

  return (
    <div className="page-container animate-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">
            {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'} 👋
          </div>
          <div className="page-subtitle">
            Free expense tracker to manage daily spending, budgets, and savings easily.
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/add')} style={{ 
          background: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
          boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)'
        }}>
          ➕ Add Transaction
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        <StatCard label="Balance" value={fmt(balance)} sub="Income minus expenses" emoji="💰" accentColor="#3b82f6" />
        <StatCard label="Total Income" value={fmt(totalIncome)} sub="All time earnings" emoji="📈" accentColor="#22c55e" />
        <StatCard label="Total Expenses" value={fmt(totalExpense)} sub="All time spending" emoji="📉" accentColor="#ef4444" />
        <StatCard label="This Month" value={fmt(monthlyExpense)} sub={`of ${fmt(budgets.monthly)} limit`} emoji="📅" accentColor="#60a5fa" />
      </div>

      {/* Budget Progress */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Monthly Budget Progress</div>
            <div style={{ fontSize: 12, color: 'var(--textMuted)', marginTop: 2 }}>
              {fmt(monthlyExpense)} spent of {fmt(budgets.monthly)}
            </div>
          </div>
          <div style={{
            fontWeight: 800, fontSize: 20,
            color: budgetPct > 90 ? '#ef4444' : budgetPct > 70 ? '#f59e0b' : '#3b82f6',
          }}>{budgetPct.toFixed(0)}%</div>
        </div>
        <div className="progress-bar-wrap" style={{ height: 10 }}>
          <div className="progress-bar" style={{
            width: `${budgetPct}%`,
            background: budgetPct > 90
              ? 'linear-gradient(90deg, #ef4444, #ff6b6b)'
              : budgetPct > 70
                ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                : 'linear-gradient(90deg, #3b82f6, #60a5fa)',
          }} />
        </div>
        {budgetPct > 90 && (
          <div style={{ marginTop: 8, fontSize: 12, color: '#ef4444', fontWeight: 600 }}>
            🚨 You've used {budgetPct.toFixed(0)}% of your monthly budget!
          </div>
        )}
      </div>

      {/* Charts row */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        {/* Bar Chart */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Last 7 Days (Spent)</div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={last7} barSize={26} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--bgCard)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, boxShadow: 'var(--shadow)' }}
                formatter={v => [fmt(v), 'Spent']} cursor={{ fill: 'var(--bgSecondary)' }}
              />
              <Bar dataKey="spent" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Spending Mix</div>
          {pieData.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              <div className="empty-state-icon">🥧</div>
              <div style={{ fontSize: 13 }}>No expenses yet</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={170}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={68} innerRadius={28} dataKey="value" paddingAngle={2}>
                  {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip
                  formatter={v => fmt(v)}
                  contentStyle={{ background: 'var(--bgCard)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, boxShadow: 'var(--shadow)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom row: Recent + Stats */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        {/* Recent Transactions */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Recent Activity</div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/history')}>View All</button>
          </div>
          {recentTxns.length === 0 ? (
            <div className="empty-state" style={{ padding: '20px 0' }}>
              <div className="empty-state-icon">💸</div>
              <div className="empty-state-title">No transactions yet</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 10, background: '#3b82f6' }} onClick={() => navigate('/add')}>Add First Transaction</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentTxns.map(t => {
                const cat = categories.find(c => c.id === t.category);
                return (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                    background: 'var(--bgSecondary)', transition: 'var(--transition)',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bgCardHover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--bgSecondary)'}
                  >
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, fontSize: 18,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: `${cat?.color || '#3b82f6'}22`, flexShrink: 0,
                    }}>{cat?.emoji || '📦'}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {t.note || cat?.label || 'Transaction'}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--textMuted)' }}>
                        {t.date?.slice(0, 10)} • {cat?.label}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: t.type === 'income' ? '#22c55e' : '#ef4444', flexShrink: 0 }}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary & Goal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Savings rate */}
          <div className="card" style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(96, 165, 250, 0.05))',
            border: '1px solid rgba(59, 130, 246, 0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--textMuted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Savings Rate</div>
                <div style={{ fontSize: 34, fontWeight: 800, color: '#3b82f6' }}>{savingsRate}%</div>
                <div style={{ fontSize: 12, color: 'var(--textMuted)', marginTop: 2 }}>
                  {savings >= 0 ? `${fmt(savings)} saved` : `${fmt(Math.abs(savings))} deficit`}
                </div>
              </div>
              <div style={{ fontSize: 44 }}>💎</div>
            </div>
          </div>

          {/* Streak */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(30, 64, 175, 0.04))', border: '1px solid rgba(59, 130, 246, 0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--textMuted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Activity Streak</div>
                <div style={{ fontSize: 34, fontWeight: 800, color: '#3b82f6' }}>{streak} days 🔥</div>
                <div style={{ fontSize: 12, color: 'var(--textMuted)', marginTop: 2 }}>Manage your spending daily!</div>
              </div>
              <div style={{ fontSize: 44 }} className="animate-pulse">🌊</div>
            </div>
          </div>

          {/* Top goal */}
          {activeGoal && (
            <div className="card">
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>🎯 Active Goal</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 26 }}>{activeGoal.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{activeGoal.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--textMuted)' }}>{fmt(activeGoal.saved)} of {fmt(activeGoal.target)}</div>
                </div>
                <span style={{ fontWeight: 800, fontSize: 16, color: '#3b82f6' }}>{goalPct.toFixed(0)}%</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar" style={{ width: `${goalPct}%`, background: '#3b82f6' }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Motivational quote */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(96, 165, 250, 0.02))',
        border: '1px solid rgba(59, 130, 246, 0.1)',
        textAlign: 'center', padding: '32px',
      }}>
        <div style={{ fontSize: 24, marginBottom: 10 }}>✨</div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontStyle: 'italic', lineHeight: 1.7, color: 'var(--text)', maxWidth: 640, margin: '0 auto' }}>
          "{quote.text}"
        </div>
        <div style={{ marginTop: 12, fontSize: 13, color: 'var(--textMuted)', fontWeight: 600 }}>{quote.author}</div>
      </div>
    </div>
  );
}
