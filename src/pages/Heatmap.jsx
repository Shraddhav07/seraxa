import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import { format, subDays, eachWeekOfInterval, startOfYear, endOfYear } from 'date-fns';

export default function Heatmap() {
  const { transactions } = useFinance();
  const { theme } = useTheme();
  const [hovered, setHovered] = useState(null);

  const now = new Date();
  const yearStart = startOfYear(now);
  const yearEnd = endOfYear(now);

  // Build spend map
  const spendMap = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    const d = t.date?.slice(0, 10);
    if (d) spendMap[d] = (spendMap[d] || 0) + Number(t.amount);
  });

  const maxSpend = Math.max(...Object.values(spendMap), 1);

  const getColor = (dateStr) => {
    const val = spendMap[dateStr] || 0;
    if (!val) return 'var(--bgSecondary)';
    const intensity = val / maxSpend;
    const base = theme.chartColors[0];
    if (intensity < 0.25) return base + '44';
    if (intensity < 0.5) return base + '77';
    if (intensity < 0.75) return base + 'bb';
    return base;
  };

  const weeks = eachWeekOfInterval({ start: yearStart, end: yearEnd }, { weekStartsOn: 0 });
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthLabels = Array.from({ length: 12 }, (_, i) =>
    format(new Date(now.getFullYear(), i, 1), 'MMM')
  );

  const totalDays = Object.keys(spendMap).length;
  const totalSpent = Object.values(spendMap).reduce((s, v) => s + v, 0);
  const peakEntry = Object.entries(spendMap).sort((a, b) => b[1] - a[1])[0];
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Activity Heatmap 🟩</div>
          <div className="page-subtitle">Your spending pattern across {now.getFullYear()}</div>
        </div>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Daily Spending — {now.getFullYear()}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--textMuted)' }}>
            <span>Less</span>
            {['44', '77', 'aa', 'cc', 'ff'].map((op, i) => (
              <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: theme.chartColors[0] + op }} />
            ))}
            <span>More</span>
          </div>
        </div>

        {hovered && (
          <div style={{
            marginBottom: 12, padding: '8px 14px', background: 'var(--bgSecondary)',
            borderRadius: 'var(--radius-sm)', fontSize: 13, display: 'inline-block',
          }}>
            📅 {hovered.date} — {hovered.amount > 0 ? fmt(hovered.amount) + ' spent' : 'No spending'}
          </div>
        )}

        <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
          {/* Day labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, paddingTop: 22 }}>
            {dayLabels.map((d, i) => (
              <div key={d} style={{ height: 14, fontSize: 9, color: 'var(--textMuted)', lineHeight: '14px', width: 24, textAlign: 'right', paddingRight: 4 }}>
                {i % 2 === 1 ? d : ''}
              </div>
            ))}
          </div>

          <div>
            {/* Month labels */}
            <div style={{ display: 'flex', marginBottom: 4, height: 18 }}>
              {weeks.map((w, wi) => {
                const m = new Date(w).getMonth();
                const prevM = wi > 0 ? new Date(weeks[wi - 1]).getMonth() : -1;
                return (
                  <div key={wi} style={{ width: 17, fontSize: 9, color: 'var(--textMuted)', flexShrink: 0 }}>
                    {m !== prevM ? monthLabels[m] : ''}
                  </div>
                );
              })}
            </div>

            {/* Grid */}
            <div style={{ display: 'flex', gap: 3 }}>
              {weeks.map((weekStart, wi) => (
                <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {Array.from({ length: 7 }, (_, dayIdx) => {
                    const date = new Date(weekStart);
                    date.setDate(date.getDate() + dayIdx);
                    const dateStr = format(date, 'yyyy-MM-dd');
                    const spend = spendMap[dateStr] || 0;
                    const isFuture = date > now;
                    return (
                      <div
                        key={dayIdx}
                        onMouseEnter={() => setHovered({ date: dateStr, amount: spend })}
                        onMouseLeave={() => setHovered(null)}
                        style={{
                          width: 14, height: 14, borderRadius: 3,
                          background: isFuture ? 'transparent' : getColor(dateStr),
                          cursor: spend ? 'pointer' : 'default',
                          border: isFuture ? 'none' : '1px solid var(--border)44',
                          transition: 'transform 0.1s',
                        }}
                        title={`${dateStr}: ${spend ? fmt(spend) : 'No spending'}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="divider" />
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[
            { label: 'Active Days', value: totalDays, emoji: '📅' },
            { label: 'Total Spent', value: fmt(totalSpent), emoji: '💸' },
            { label: 'Peak Day', value: peakEntry ? peakEntry[0] : '—', emoji: '📌' },
            { label: 'Peak Amount', value: peakEntry ? fmt(peakEntry[1]) : '—', emoji: '🔺' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center', flex: 1, minWidth: 100 }}>
              <div style={{ fontSize: 24 }}>{s.emoji}</div>
              <div style={{ fontWeight: 800, fontSize: 16, margin: '4px 0' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--textMuted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
