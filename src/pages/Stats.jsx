import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Legend
} from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

export default function Stats() {
  const { transactions, categories, dataLoading } = useFinance();
  const { theme } = useTheme();
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  if (dataLoading) return <LoadingScreen message="Analyzing your statistics..." />;

  // Last 6 months income vs expense
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const income = transactions.filter(t => t.type === 'income' && new Date(t.date) >= start && new Date(t.date) <= end).reduce((s, t) => s + Number(t.amount), 0);
    const expense = transactions.filter(t => t.type === 'expense' && new Date(t.date) >= start && new Date(t.date) <= end).reduce((s, t) => s + Number(t.amount), 0);
    return { month: format(d, 'MMM'), income, expense, savings: income - expense };
  });

  // Top spending categories
  const catStats = categories.map(c => ({
    ...c,
    total: transactions.filter(t => t.category === c.id && t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total).slice(0, 8);

  const totalSpent = catStats.reduce((s, c) => s + c.total, 0);

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Financial Stats 📊</div>
          <div className="page-subtitle">Historical analysis of your spending and savings.</div>
        </div>
      </div>

      {/* Monthly trend */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Monthly Overview (6 Months)</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={months} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => '₹' + (v / 1000) + 'k'} tick={{ fontSize: 11, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--bgCard)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, boxShadow: 'var(--shadow)' }} formatter={v => fmt(v)} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
            <Bar dataKey="income" fill="#22c55e" name="Income" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" fill="#3b82f6" name="Expense" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Savings trend */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Savings Growth</div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={months}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => '₹' + (v / 1000) + 'k'} tick={{ fontSize: 11, fill: 'var(--textMuted)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--bgCard)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, boxShadow: 'var(--shadow)' }} formatter={v => fmt(v)} />
            <Line type="monotone" dataKey="savings" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} name="Savings" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Category stats */}
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Expenditure by Category</div>
        {catStats.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <div className="empty-state-title">No spending data yet</div>
            <div>Start adding expenses to see your breakdown.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {catStats.map(c => (
              <div key={c.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{c.emoji} {c.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>
                    {fmt(c.total)} 
                    <span style={{ color: 'var(--textMuted)', fontSize: 12, marginLeft: 6 }}>
                      ({totalSpent ? ((c.total / totalSpent) * 100).toFixed(0) : 0}%)
                    </span>
                  </span>
                </div>
                <div className="progress-bar-wrap" style={{ height: 8 }}>
                  <div className="progress-bar" style={{ 
                    width: totalSpent ? `${(c.total / totalSpent) * 100}%` : '0%', 
                    background: `linear-gradient(90deg, #3b82f6, ${c.color})` 
                  }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
