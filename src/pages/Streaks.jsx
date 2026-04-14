import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';

const MILESTONES = [
  { id: 'm1', emoji: '🌱', title: 'First Transaction', desc: 'Step one into financial clarity', req: (t) => t.length >= 1 },
  { id: 'm2', emoji: '🔥', title: '3-Day Streak', desc: 'Consistency is your superpower', req: (_, streak) => streak >= 3 },
  { id: 'm3', emoji: '💰', title: 'Saver\'s Club', desc: '10 entries recorded successfully', req: (t) => t.length >= 10 },
  { id: 'm4', emoji: '🏆', title: 'Budget Master', desc: 'Stay under your monthly spending limit', req: (t, s, monthly, budget) => monthly <= budget && budget > 0 },
  { id: 'm5', emoji: '🚀', title: 'Power Tracker', desc: '50 transactions logged! Incredible.', req: (t) => t.length >= 50 },
  { id: 'm6', emoji: '💎', title: 'Elite Wealth Builder', desc: '100 transactions — You are in the top 1%', req: (t) => t.length >= 100 },
  { id: 'm7', emoji: '🌊', title: 'Week of Serenity', desc: '7 consecutive days of Seraxa use', req: (_, streak) => streak >= 7 },
  { id: 'm8', emoji: '🛡️', title: 'Monthly Shield', desc: '30 consecutive days of logging', req: (_, streak) => streak >= 30 },
  { id: 'm9', emoji: '🌟', title: 'Income Legend', desc: 'Log at least 5 different income sources', req: (t) => t.filter(x => x.type === 'income').length >= 5 },
  { id: 'm10', emoji: '🎯', title: 'Finance Pro', desc: 'Diverse tracking across 8+ categories', req: (t) => new Set(t.map(x => x.category)).size >= 8 },
];

export default function Streaks() {
  const { transactions, streak, monthlyExpense, budgets, dataLoading } = useFinance();
  const { theme } = useTheme();

  if (dataLoading) return <LoadingScreen message="Calculating your progress..." />;

  const achieved = MILESTONES.filter(m => m.req(transactions, streak, monthlyExpense, budgets.monthly));
  const pending = MILESTONES.filter(m => !m.req(transactions, streak, monthlyExpense, budgets.monthly));

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Streaks & Milestones 🔥</div>
          <div className="page-subtitle">Gamified progress to keep you financially fit.</div>
        </div>
      </div>

      {/* Streak hero */}
      <div className="card card-lg" style={{
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(96, 165, 250, 0.05))',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        textAlign: 'center', marginBottom: 24,
        padding: '40px 20px'
      }}>
        <div style={{ fontSize: 72 }} className="animate-pulse">🌊</div>
        <div style={{ fontSize: 72, fontWeight: 900, fontFamily: "'Inter', sans-serif", color: '#3b82f6', letterSpacing: '-2px' }}>{streak}</div>
        <div style={{ fontWeight: 800, fontSize: 20, marginTop: 4, letterSpacing: 1, textTransform: 'uppercase' }}>Day Streak</div>
        <div style={{ color: 'var(--textMuted)', fontSize: 14, marginTop: 12, maxWidth: 400, margin: '12px auto' }}>
          {streak === 0 ? 'Start your journey today! Log an expense or income to begin.' : `You are building a powerful habit. Only ${streak >= 7 ? 'the elite' : `${7 - streak} more days for a week streak`}!`}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 32, maxWidth: 600, margin: '32px auto 0' }}>
          {[
            { label: 'Activity', value: transactions.length, emoji: '📝' },
            { label: 'Achieved', value: achieved.length, emoji: '🏆' },
            { label: 'Locked', value: pending.length, emoji: '🔒' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center', padding: 16, background: 'var(--bgCard)', borderRadius: 'var(--radius)' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.emoji}</div>
              <div style={{ fontWeight: 800, fontSize: 24, color: 'var(--accent1)' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--textMuted)', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Achieved milestones */}
      {achieved.length > 0 && (
        <div style={{ marginBottom: 30 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--textLight)', textTransform: 'uppercase', letterSpacing: 1 }}>
            <span style={{ color: '#22c55e' }}>●</span> Mastered Milestones ({achieved.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {achieved.map(m => (
              <div key={m.id} className="milestone-card" style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(96, 165, 250, 0.05))',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                padding: '20px'
              }}>
                <div className="milestone-icon" style={{ background: '#3b82f622', color: '#3b82f6' }}>{m.emoji}</div>
                <div className="milestone-info">
                  <div className="milestone-title" style={{ color: 'var(--text)' }}>{m.title}</div>
                  <div className="milestone-desc">{m.desc}</div>
                </div>
                <div style={{ 
                  width: 32, height: 32, borderRadius: '50%', background: '#22c55e22', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22c55e' 
                }}>✓</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending */}
      {pending.length > 0 && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--textMuted)', textTransform: 'uppercase', letterSpacing: 1 }}>
            🎯 Next Steps To Glory ({pending.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {pending.map(m => (
              <div key={m.id} className="milestone-card" style={{ opacity: 0.7, padding: '20px' }}>
                <div className="milestone-icon" style={{ filter: 'grayscale(1)', opacity: 0.5 }}>{m.emoji}</div>
                <div className="milestone-info">
                  <div className="milestone-title">{m.title}</div>
                  <div className="milestone-desc">{m.desc}</div>
                </div>
                <div style={{ color: 'var(--textMuted)', opacity: 0.5 }}>🔒</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
