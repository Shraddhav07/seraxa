import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend
} from 'recharts';

export default function ExpenseBreakdown() {
  const { transactions, categories, balance, totalExpense, dataLoading } = useFinance();
  const { theme } = useTheme();

  if (dataLoading) return <LoadingScreen message="Generating spending insights..." />;

  const expenseTxns = transactions.filter(t => t.type === 'expense');

  const data = categories.map(cat => ({
    name: cat.label,
    emoji: cat.emoji,
    value: expenseTxns.filter(t => t.category === cat.id).reduce((s, t) => s + Number(t.amount), 0),
    color: cat.color
  })).filter(d => d.value > 0).sort((a, b) => b.value - a.value);

  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  // Simple "AI" insights
  const insights = [];
  if (data.length > 0) {
    const top = data[0];
    insights.push({
      title: `Top Category: ${top.emoji} ${top.name}`,
      text: `Your spending in ${top.name} accounts for ${((top.value / totalExpense) * 100).toFixed(1)}% of total expenses. Consider reviewing this for potential savings.`,
      type: 'warning'
    });
  }
  if (balance > totalExpense * 0.2) {
    insights.push({
      title: 'Healthy Savings Rate',
      text: "You're currently saving more than 20% of your total income. This is excellent for long-term wealth building!",
      type: 'success'
    });
  } else if (totalExpense > 0) {
    insights.push({
      title: 'Savings Opportunity',
      text: "Your current savings rate is below 20%. Try the 50/30/20 rule to optimize your budget.",
      type: 'info'
    });
  }

  const foodExpense = data.find(d => d.name === 'Food')?.value || 0;
  if (foodExpense > totalExpense * 0.3) {
    insights.push({
      title: 'Dining Alert 🍔',
      text: "Food & Dining is taking up a large portion of your budget. Batch cooking or meal prepping could save you significant funds.",
      type: 'warning'
    });
  }

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Expense Breakdown & Insights 🥧</div>
          <div className="page-subtitle">Deep dive into where your money goes.</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Categorical Spending</div>
          {data.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🥧</div>
              <div className="empty-state-title">No expenses yet</div>
              <div style={{ fontSize: 13, color: 'var(--textMuted)' }}>Add your first expense to see the breakdown.</div>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(v) => fmt(v)}
                    contentStyle={{ background: 'var(--bgCard)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, boxShadow: 'var(--shadow)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
              
              <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.map(d => (
                  <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: d.color }}></div>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{d.emoji} {d.name}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      {fmt(d.value)} <span style={{ color: 'var(--textMuted)', fontSize: 11, fontWeight: 400 }}>({((d.value / totalExpense) * 100).toFixed(0)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--textMuted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#3b82f6' }}>✨</span> Seraxa Smart Insights
          </div>
          
          {insights.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>🤖</div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Waiting for more data...</div>
              <div style={{ fontSize: 12, color: 'var(--textMuted)', marginTop: 4 }}>Add more transactions to unlock AI-powered insights.</div>
            </div>
          ) : (
            insights.map((insight, i) => (
              <div key={i} className="card" style={{
                borderLeft: `4px solid ${insight.type === 'success' ? '#22c55e' : insight.type === 'warning' ? '#f59e0b' : '#3b82f6'}`,
                background: `linear-gradient(90deg, ${insight.type === 'success' ? '#22c55e08' : insight.type === 'warning' ? '#f59e0b08' : '#3b82f608'}, var(--bgCard))`
              }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, color: insight.type === 'success' ? '#22c55e' : insight.type === 'warning' ? '#f59e0b' : '#3b82f6', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {insight.type === 'success' ? '✅' : insight.type === 'warning' ? '⚠️' : 'ℹ️'} {insight.title}
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--textLight)' }}>
                  {insight.text}
                </div>
              </div>
            ))
          )}
          
          <div className="card" style={{ 
            background: 'linear-gradient(135deg, #3b82f615, #60a5fa10)',
            border: '1px solid #3b82f633',
            marginTop: 8
          }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#3b82f6' }}>💡 Daily Saving Tip</div>
            <div style={{ fontSize: 13, fontStyle: 'italic', lineHeight: 1.5, color: 'var(--textLight)' }}>
              "Review your subscriptions once a month. Automation is the secret to wealth, but invisible leaks are the secret to poverty."
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
