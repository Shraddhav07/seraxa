import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend, LineChart, Line
} from 'recharts';
import { format, subDays, subMonths, startOfMonth, endOfMonth } from 'date-fns';

export default function ActivityGraph() {
  const { transactions, categories } = useFinance();
  const { theme } = useTheme();
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  // Last 30 days daily spend
  const daily = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(new Date(), 29 - i);
    const key = format(d, 'yyyy-MM-dd');
    const amount = transactions
      .filter(t => t.type === 'expense' && t.date?.slice(0, 10) === key)
      .reduce((s, t) => s + Number(t.amount), 0);
    return { date: format(d, 'dd MMM'), amount };
  });

  // Monthly comparison
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const income = transactions.filter(t => t.type === 'income' && new Date(t.date) >= start && new Date(t.date) <= end).reduce((s, t) => s + Number(t.amount), 0);
    const expense = transactions.filter(t => t.type === 'expense' && new Date(t.date) >= start && new Date(t.date) <= end).reduce((s, t) => s + Number(t.amount), 0);
    return { month: format(d, 'MMM yy'), income, expense };
  });

  const avgDaily = daily.filter(d => d.amount > 0).length > 0
    ? daily.reduce((s, d) => s + d.amount, 0) / daily.filter(d => d.amount > 0).length
    : 0;

  const maxDay = daily.reduce((m, d) => d.amount > m.amount ? d : m, daily[0]);

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Activity Graph 📈</div>
          <div className="page-subtitle">Visualize your spending patterns</div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Avg Daily Spend', value: fmt(avgDaily.toFixed(0)), emoji: '📊' },
          { label: 'Peak Day', value: maxDay?.date || '—', emoji: '📌' },
          { label: 'Peak Amount', value: fmt(maxDay?.amount || 0), emoji: '🔺' },
          { label: 'Days Tracked', value: daily.filter(d => d.amount > 0).length, emoji: '📅' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ fontSize: 22 }}>{s.value}</div>
              </div>
              <span style={{ fontSize: 26 }}>{s.emoji}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Daily bar chart */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Daily Spending — Last 30 Days</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={daily} barSize={12}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 9, fill: 'var(--textMuted)' }}
              axisLine={false} tickLine={false}
              interval={4}
            />
            <YAxis
              tickFormatter={v => '₹' + (v / 1000) + 'k'}
              tick={{ fontSize: 10, fill: 'var(--textMuted)' }}
              axisLine={false} tickLine={false}
            />
            <Tooltip
              contentStyle={{ background: 'var(--bgCard)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
              formatter={v => [fmt(v), 'Spent']}
            />
            <Bar dataKey="amount" fill={theme.accent1} radius={[4, 4, 0, 0]} name="Spent" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly line chart */}
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Monthly Overview — Last 6 Months</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={monthly}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => '₹' + (v / 1000) + 'k'} tick={{ fontSize: 10, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: 'var(--bgCard)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
              formatter={v => [fmt(v)]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="income" stroke={theme.accent2} strokeWidth={2.5} dot={{ r: 4 }} name="Income" />
            <Line type="monotone" dataKey="expense" stroke={theme.accent3} strokeWidth={2.5} dot={{ r: 4 }} name="Expense" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
