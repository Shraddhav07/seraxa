import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function NotFound() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  return (
    <div className="page-container animate-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div style={{ textAlign: 'center', maxWidth: 420 }}>
        <div style={{
          fontSize: 80, marginBottom: 16,
          background: `linear-gradient(135deg, ${theme.accent1}, ${theme.accent2})`,
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          fontFamily: "'Playfair Display', serif", fontWeight: 700,
        }}>404</div>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Page not found</div>
        <div style={{ color: 'var(--textMuted)', marginBottom: 24, lineHeight: 1.6 }}>
          Looks like this page wandered off your budget! Let's get you back on track.
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/')}>
          🏠 Back to Dashboard
        </button>
      </div>
    </div>
  );
}
