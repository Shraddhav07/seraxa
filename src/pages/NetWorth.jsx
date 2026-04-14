import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import LoadingScreen from '../components/LoadingScreen';

export default function NetWorth() {
  const { transactions, balance, totalIncome, totalExpense, dataLoading } = useFinance();
  const { theme } = useTheme();
  
  // Note: These are local to NetWorth for now as requested by previous implementation
  // but could be moved to FinanceContext for full Firestore persistence.
  const [assets, setAssets] = useState([
    { id: '1', name: 'Savings Account', value: 50000, icon: '🏦' },
    { id: '2', name: 'Investments', value: 120000, icon: '📈' },
    { id: '3', name: 'Cash', value: 10000, icon: '💵' },
  ]);
  const [liabilities, setLiabilities] = useState([
    { id: '1', name: 'Credit Card', value: 15000, icon: '💳' },
    { id: '2', name: 'Loan', value: 50000, icon: '🏛️' },
  ]);
  const [newAsset, setNewAsset] = useState({ name: '', value: '', icon: '💰' });
  const [newLiab, setNewLiab] = useState({ name: '', value: '', icon: '💸' });

  if (dataLoading) return <LoadingScreen message="Calculating your net worth..." />;

  const totalAssets = assets.reduce((s, a) => s + Number(a.value), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + Number(l.value), 0);
  const netWorth = totalAssets - totalLiabilities;

  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

  const addAsset = () => {
    if (!newAsset.name || !newAsset.value) return;
    setAssets(prev => [...prev, { ...newAsset, id: Date.now().toString() }]);
    setNewAsset({ name: '', value: '', icon: '💰' });
  };

  const addLiab = () => {
    if (!newLiab.name || !newLiab.value) return;
    setLiabilities(prev => [...prev, { ...newLiab, id: Date.now().toString() }]);
    setNewLiab({ name: '', value: '', icon: '💸' });
  };

  const netWorthColor = netWorth >= 0 ? '#3b82f6' : '#ef4444';

  return (
    <div className="page-container animate-in">
      <div className="page-header">
        <div>
          <div className="page-title">Net Worth 💎</div>
          <div className="page-subtitle">A comprehensive overview of your total wealth.</div>
        </div>
      </div>

      {/* Net Worth Hero */}
      <div className="card card-lg" style={{
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(96, 165, 250, 0.05))',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        textAlign: 'center',
        marginBottom: 24,
        padding: '40px 20px'
      }}>
        <div style={{ fontSize: 13, color: 'var(--textMuted)', marginBottom: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5 }}>
          Your Estimated Net Worth
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: netWorthColor, letterSpacing: '-2px' }}>
          {fmt(netWorth)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 32 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--textMuted)', fontWeight: 600, textTransform: 'uppercase' }}>ASSETS</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#22c55e' }}>{fmt(totalAssets)}</div>
          </div>
          <div style={{ width: 1, background: 'var(--border)' }} />
          <div>
            <div style={{ fontSize: 12, color: 'var(--textMuted)', fontWeight: 600, textTransform: 'uppercase' }}>LIABILITIES</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#ef4444' }}>{fmt(totalLiabilities)}</div>
          </div>
          <div style={{ width: 1, background: 'var(--border)' }} />
          <div>
            <div style={{ fontSize: 12, color: 'var(--textMuted)', fontWeight: 600, textTransform: 'uppercase' }}>CASH FLOW</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: balance >= 0 ? '#3b82f6' : '#ef4444' }}>{fmt(balance)}</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Assets */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, color: '#22c55e', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>✅</span> Assets
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {assets.map(a => (
              <div key={a.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', background: 'var(--bgSecondary)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)'
              }}>
                <span style={{ fontSize: 24 }}>{a.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</div>
                </div>
                <div style={{ fontWeight: 800, color: '#22c55e' }}>{fmt(a.value)}</div>
                <button className="btn-icon" onClick={() => setAssets(p => p.filter(x => x.id !== a.id))} style={{ fontSize: 14 }}>🗑️</button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input" placeholder="Asset name" value={newAsset.name} onChange={e => setNewAsset(p => ({ ...p, name: e.target.value }))} />
            <input className="input" placeholder="₹ Value" type="number" value={newAsset.value} onChange={e => setNewAsset(p => ({ ...p, value: e.target.value }))} style={{ width: 100 }} />
            <button className="btn btn-primary btn-sm" onClick={addAsset}>Add</button>
          </div>
        </div>

        {/* Liabilities */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>❌</span> Liabilities
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {liabilities.map(l => (
              <div key={l.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', background: 'var(--bgSecondary)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)'
              }}>
                <span style={{ fontSize: 24 }}>{l.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{l.name}</div>
                </div>
                <div style={{ fontWeight: 800, color: '#ef4444' }}>{fmt(l.value)}</div>
                <button className="btn-icon" onClick={() => setLiabilities(p => p.filter(x => x.id !== l.id))} style={{ fontSize: 14 }}>🗑️</button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input" placeholder="Liability name" value={newLiab.name} onChange={e => setNewLiab(p => ({ ...p, name: e.target.value }))} />
            <input className="input" placeholder="₹ Value" type="number" value={newLiab.value} onChange={e => setNewLiab(p => ({ ...p, value: e.target.value }))} style={{ width: 100 }} />
            <button className="btn btn-danger btn-sm" onClick={addLiab}>Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}
