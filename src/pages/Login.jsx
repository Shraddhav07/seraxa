import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import { Eye, EyeOff } from 'lucide-react';
import { mapAuthErrorToMessage } from '../utils/authUtils';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [unverified, setUnverified] = useState(false);

  const { login, sendVerification, logout } = useAuth();
  const { showToast } = useFinance();
  const { mode } = useTheme();
  const navigate = useNavigate();

  const isPinterest = mode === 'pinterest';
  const isSoft = mode === 'soft';
  const isDark = mode === 'dark';

  let logoSrc = '/assets/seraxa-logo-dark.png';
  let logoStyle = { height: '85px', maxWidth: '240px' };

  if (isPinterest) {
    logoSrc = '/assets/seraxa-logo-gradient.png';
    logoStyle = { height: '140px', maxWidth: '300px' }; // Max scale to compensate for padding
  } else if (isSoft) {
    logoSrc = '/assets/seraxa-logo-soft.png';
    logoStyle = { height: '130px', maxWidth: '280px' }; // Max scale to compensate for padding
  } else if (isDark) {
    logoStyle = { height: '80px', maxWidth: '240px', filter: 'invert(1) brightness(1.5)' };
  }

  async function handleResend() {
    try {
      setResendLoading(true);
      await sendVerification();
      showToast('Verification email resent! Please check your inbox. 📧', 'info');
    } catch (err) {
      showToast('Failed to resend email. Please try again later.');
    } finally {
      setResendLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      return setError('Please enter both email and password.');
    }

    try {
      setError('');
      setUnverified(false);
      setLoading(true);
      
      const res = await login(trimmedEmail, password);
      
      if (res.user && !res.user.emailVerified) {
        setUnverified(true);
        setError(mapAuthErrorToMessage('auth/unverified-email'));
        return;
      }

      showToast('Welcome back to Seraxa! 👋', 'success');
      navigate('/');
    } catch (err) {
      setError(mapAuthErrorToMessage(err.code));
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container animate-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh'
    }}>
      <div className="card" style={{ width: '100%', maxWidth: 400, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 25 }}>
          <div style={{ 
            height: '140px', // Uniform container height
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            marginBottom: '12px'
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
          <p style={{ color: 'var(--textMuted)', fontSize: 13, fontWeight: 500 }}>
            Secure login to your Seraxa dashboard
          </p>
        </div>

        {error && (
          <div className="error-message" style={{
            background: unverified ? 'rgba(59, 130, 246, 0.1)' : '#ef444422',
            color: unverified ? '#3b82f6' : '#ef4444',
            padding: 16,
            borderRadius: 8,
            marginBottom: 20,
            fontSize: 13,
            fontWeight: 600,
            border: unverified ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid #ef444444',
            lineHeight: 1.5
          }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 18 }}>{unverified ? '📧' : '⚠️'}</span>
              <span>{error}</span>
            </div>
            
            {unverified && (
              <div style={{ marginTop: 15, display: 'flex', gap: 10 }}>
                <button 
                  disabled={resendLoading}
                  onClick={handleResend}
                  className="btn btn-primary btn-sm"
                  style={{ background: '#3b82f6', border: 'none', flex: 1 }}
                >
                  {resendLoading ? <div className="spinner" style={{ width: 14, height: 14 }} /> : 'Resend Email'}
                </button>
                <button 
                  onClick={() => { logout(); setUnverified(false); setError(''); }}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input
              type="email"
              className="input"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading || unverified}
            />
          </div>
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Password</label>
              <Link to="/forgot-password" style={{ fontSize: 11, color: 'var(--accent1)', textDecoration: 'none', fontWeight: 600 }}>
                Forgot Password?
              </Link>
            </div>
            <div className="input-with-icon">
              <input
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading || unverified}
              />
              <button 
                type="button" 
                className="input-icon-end"
                onClick={() => setShowPassword(!showPassword)}
                disabled={unverified}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button
            disabled={loading || unverified}
            className={`btn btn-primary btn-lg ${loading ? 'btn-loading' : ''}`}
            style={{ marginTop: 10, justifyContent: 'center' }}
          >
            {loading ? (
              <>
                <div className="spinner" />
                <span>Logging in...</span>
              </>
            ) : 'Log In'}
          </button>
        </form>

        <div style={{ marginTop: 25, textAlign: 'center', fontSize: 14, color: 'var(--textMuted)' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--accent1)', fontWeight: 600, textDecoration: 'none' }}>
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
