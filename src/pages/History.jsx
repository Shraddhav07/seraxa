import { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';

export default function History() {
  const { transactions, deleteTransaction, editTransaction, categories, dataLoading } = useFinance();
  const { theme } = useTheme();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [sortBy, setSortBy] = useState('date-desc');

  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  const filtered = useMemo(() => {
    let list = transactions.filter(t => {
      const cat = categories.find(c => c.id === t.category);
      const matchSearch = !search || (t.note + ' ' + (cat?.label || '')).toLowerCase().includes(search.toLowerCase());
      const matchType = filterType === 'all' || t.type === filterType;
      const matchCat = filterCat === 'all' || t.category === filterCat;
      return matchSearch && matchType && matchCat;
    });
    if (sortBy === 'date-desc') list = list.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sortBy === 'date-asc') list = list.sort((a, b) => new Date(a.date) - new Date(b.date));
    if (sortBy === 'amount-desc') list = list.sort((a, b) => Number(b.amount) - Number(a.amount));
    if (sortBy === 'amount-asc') list = list.sort((a, b) => Number(a.amount) - Number(b.amount));
    return list;
  }, [transactions, search, filterType, filterCat, categories, sortBy]);

  if (dataLoading) return <LoadingScreen message="Loading transaction history..." />;

  const totalFiltered = filtered.reduce((s, t) => t.type === 'expense' ? s - Number(t.amount) : s + Number(t.amount), 0);

  const startEdit = (t) => { setEditId(t.id); setEditForm({ ...t }); };
  const saveEdit = () => { editTransaction(editId, { ...editForm, date: editForm.date?.slice(0, 10) ? new Date(editForm.date).toISOString() : editForm.date }); setEditId(null); };
  const cancelEdit = () => setEditId(null);

  const exportCSV = () => {
    const rows = [
      ['Date', 'Type', 'Category', 'Amount', 'Note'],
      ...filtered.map(t => {
        const cat = categories.find(c => c.id === t.category);
        return [t.date?.slice(0, 10), t.type, cat?.label || t.category, t.amount, t.note || ''];
      }),
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'seraxa-transactions.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Seraxa — Transaction Report', 14, 20);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}   |   Total: ${filtered.length} transactions`, 14, 28);
    doc.setTextColor(0, 0, 0);

    const headers = ['Date', 'Type', 'Category', 'Amount', 'Note'];
    const rows = filtered.map(t => {
      const cat = categories.find(c => c.id === t.category);
      return [t.date?.slice(0, 10), t.type.toUpperCase(), cat?.label || t.category, (t.type === 'income' ? '+' : '-') + fmt(t.amount), t.note || '—'];
    });

    let y = 38;
    const colW = [28, 22, 30, 30, 65];
    const startX = 14;

    // Header row
    doc.setFillColor(59, 130, 246); doc.setTextColor(255, 255, 255);
    doc.rect(startX, y, 181, 8, 'F');
    doc.setFontSize(9); doc.setFont('helvetica', 'bold');
    headers.forEach((h, i) => { const x = startX + colW.slice(0, i).reduce((s, v) => s + v, 0); doc.text(h, x + 2, y + 5.5); });
    y += 9;

    doc.setFont('helvetica', 'normal'); doc.setTextColor(30, 30, 30);
    rows.forEach((row, ri) => {
      if (y > 270) { doc.addPage(); y = 20; }
      if (ri % 2 === 0) { doc.setFillColor(248, 248, 255); doc.rect(startX, y, 181, 7.5, 'F'); }
      row.forEach((cell, i) => {
        const x = startX + colW.slice(0, i).reduce((s, v) => s + v, 0);
        if (i === 3) doc.setTextColor(cell.startsWith('+') ? 30 : 200, cell.startsWith('+') ? 160 : 30, cell.startsWith('+') ? 100 : 30);
        else doc.setTextColor(30, 30, 30);
        doc.setFontSize(8.5);
        doc.text(String(cell).slice(0, 24), x + 2, y + 5);
      });
      y += 7.5;
    });

    doc.save('seraxa-report.pdf');
  };

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Transaction History 📜</div>
          <div className="page-subtitle">
            {filtered.length} transactions recorded
            <span style={{ marginLeft: 12, fontWeight: 700, color: totalFiltered >= 0 ? '#22c55e' : '#ef4444' }}>
              Net: {totalFiltered >= 0 ? '+' : ''}{fmt(totalFiltered)}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={exportCSV}>📥 CSV</button>
          <button className="btn btn-primary btn-sm" style={{ background: '#3b82f6' }} onClick={exportPDF}>📄 PDF Report</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 180 }}>
          <span style={{ fontSize: 15 }}>🔍</span>
          <input placeholder="Search by note or category…" value={search} onChange={e => setSearch(e.target.value)} />
          {search && (
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--textMuted)', fontSize: 16, lineHeight: 1 }} onClick={() => setSearch('')}>✕</button>
          )}
        </div>
        <select className="input" style={{ width: 120 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select className="input" style={{ width: 150 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
        </select>
        <select className="input" style={{ width: 150 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">💸</div>
            <div className="empty-state-title">No transactions found</div>
            <div>Try adjusting your search or filters to see more.</div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Note</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th style={{ width: 90 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const cat = categories.find(c => c.id === t.category);
                  if (editId === t.id) {
                    return (
                      <tr key={t.id}>
                        <td>
                          <input className="input" type="date" value={editForm.date?.slice(0, 10)}
                            onChange={e => setEditForm(p => ({ ...p, date: e.target.value }))} style={{ width: 140 }} />
                        </td>
                        <td>
                          <select className="input" value={editForm.category} onChange={e => setEditForm(p => ({ ...p, category: e.target.value }))}>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
                          </select>
                        </td>
                        <td>
                          <input className="input" value={editForm.note || ''} onChange={e => setEditForm(p => ({ ...p, note: e.target.value }))} />
                        </td>
                        <td>
                          <select className="input" value={editForm.type} onChange={e => setEditForm(p => ({ ...p, type: e.target.value }))}>
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                          </select>
                        </td>
                        <td>
                          <input className="input" type="number" value={editForm.amount}
                            onChange={e => setEditForm(p => ({ ...p, amount: e.target.value }))} style={{ width: 100 }} />
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 5 }}>
                            <button className="btn btn-primary btn-sm" onClick={saveEdit}>✓</button>
                            <button className="btn btn-secondary btn-sm" onClick={cancelEdit}>✕</button>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                  return (
                    <tr key={t.id}>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--textMuted)', fontSize: 12.5 }}>{t.date?.slice(0, 10)}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <span style={{ fontSize: 18 }}>{cat?.emoji}</span>
                          <span style={{ fontWeight: 600 }}>{cat?.label || t.category}</span>
                        </span>
                      </td>
                      <td style={{ color: 'var(--textLight)', maxWidth: 200 }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                          {t.note || '—'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${t.type}`}>
                          {t.type === 'income' ? '📈' : '📉'} {t.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: t.type === 'income' ? '#22c55e' : '#ef4444', whiteSpace: 'nowrap', fontSize: 14 }}>
                        {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button className="btn-icon" onClick={() => startEdit(t)} title="Edit">✏️</button>
                          <button className="btn-icon" onClick={() => deleteTransaction(t.id)} title="Delete">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{
            padding: '12px 16px', borderTop: '1px solid var(--border)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: 'var(--bgSecondary)', fontSize: 12.5, color: 'var(--textMuted)',
          }}>
            <span>{filtered.length} records shown</span>
            <span style={{ fontWeight: 700, color: totalFiltered >= 0 ? '#22c55e' : '#ef4444' }}>
              Net Total: {totalFiltered >= 0 ? '+' : ''}{fmt(totalFiltered)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
