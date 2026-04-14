import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';

const NAV = [
  {
    section: 'Overview',
    items: [
      { path: '/', label: 'Dashboard', icon: '🏠' },
      { path: '/net-worth', label: 'Net Worth', icon: '💎' },
      { path: '/stats', label: 'Stats', icon: '📊' },
    ],
  },
  {
    section: 'Transactions',
    items: [
      { path: '/add', label: 'Add', icon: '➕' },
      { path: '/history', label: 'History', icon: '📜' },
      { path: '/recurring', label: 'Recurring', icon: '🔄' },
    ],
  },
  {
    section: 'Budgets',
    items: [
      { path: '/monthly-limit', label: 'Monthly Limit', icon: '📅' },
      { path: '/category-budget', label: 'Per-Category', icon: '🗂️' },
      { path: '/expense-breakdown', label: 'Breakdown', icon: '🥧' },
    ],
  },
  {
    section: 'Insights',
    items: [
      { path: '/streaks', label: 'Streaks', icon: '🔥' },
      { path: '/milestones', label: 'Milestones', icon: '🏆' },
      { path: '/heatmap', label: 'Heatmap', icon: '🟩' },
      { path: '/activity', label: 'Activity Graph', icon: '📈' },
    ],
  },
  {
    section: 'Community',
    items: [
      { path: '/friends', label: 'Friends & Family', icon: '👥' },
      { path: '/shared-goals', label: 'Shared Goals', icon: '🎯' },
    ],
  },
];

export default function Sidebar() {
  const { mode, themes, setMode } = useTheme();
  const { currentTip, streak, showToast } = useFinance();
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const isPinterest = mode === 'pinterest';
  const isSoft = mode === 'soft';
  const isDark = mode === 'dark';

  let logoSrc = '/assets/seraxa-logo-dark.png';
  let logoStyle = { height: '70px', maxWidth: '180px' };

  // Adjusting individual sizes aggressively to compensate for image padding differences
  if (isPinterest) {
    logoSrc = '/assets/seraxa-logo-gradient.png';
    logoStyle = { height: '130px', maxWidth: '250px' }; // Significantly larger to match weight
  } else if (isSoft) {
    logoSrc = '/assets/seraxa-logo-soft.png';
    logoStyle = { height: '90px', maxWidth: '200px' }; // Significantly larger to match weight
  } else if (isDark) {
    logoStyle = { height: '120px', maxWidth: '240px', filter: 'invert(1) brightness(1.5)' };
  }

  async function handleLogout() {
    try {
      await logout();
      showToast('Logged out successfully. See you soon! 🌊', 'info');
      navigate('/login');
    } catch (err) {
      console.error("Logout error:", err);
    }
  }

  return (
    <aside className="sidebar">
      {/* Logo Container */}
      <div className="sidebar-logo" style={{ paddingBottom: '5px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '110px', // Increased container height to fit the larger logos
          marginBottom: '5px'
        }}>
          <img
            src={logoSrc}
            alt="Seraxa Logo"
            style={{
              ...logoStyle,
              objectFit: 'contain'
            }}
          />
        </div>

        {/* Tagline */}
        <div style={{
          marginTop: 0,
          fontSize: '10px',
          lineHeight: 1.4,
          color: 'var(--textMuted)',
          fontWeight: 600,
          textAlign: 'center',
          opacity: 0.8,
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          Your Budget Planner & Expense Tracker
        </div>

        {/* Mode Switcher */}
        <div className="mode-switcher" style={{ marginTop: 15 }}>
          {Object.values(themes).map(t => (
            <button
              key={t.name}
              className={`mode-btn${mode === t.name.toLowerCase() ? ' active' : ''}`}
              onClick={() => setMode(t.name.toLowerCase())}
              title={t.name + ' Mode'}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>

      {/* User Status / Logout */}
      <div style={{ padding: '8px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{
          fontSize: '11px',
          fontWeight: 600,
          color: 'var(--textLight)',
          maxWidth: '120px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {user?.email?.split('@')[0]}
        </div>
        <button
          onClick={handleLogout}
          className="btn-icon"
          style={{ width: '28px', height: '28px', fontSize: '12px' }}
          title="Log Out"
        >
          <LogOut size={14} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" style={{ flex: 1 }}>
        {NAV.map(({ section, items }) => (
          <div key={section} className="nav-section">
            <div className="nav-section-label">{section}</div>
            {items.map(({ path, label, icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-item-icon">{icon}</span>
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Streak badge */}
      {streak > 0 && (
        <div style={{ padding: '0 12px 8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 14px',
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: 'var(--radius)',
            fontSize: 13, fontWeight: 700,
            color: 'var(--text)',
          }}>
            🔥 <span>{streak}-day streak!</span>
          </div>
        </div>
      )}

      {/* Tip card */}
      <div className="tip-card animate-in" key={currentTip} style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: '#3b82f6', marginBottom: 6 }}>
          FINANCE TIP
        </div>
        <div style={{ lineHeight: 1.6, fontSize: 12 }}>{currentTip}</div>
      </div>
    </aside>
  );
}
