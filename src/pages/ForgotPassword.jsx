import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { mapAuthErrorToMessage, isValidEmail } from '../utils/authUtils';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();
  const { mode } = useTheme();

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

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!isValidEmail(trimmedEmail)) {
      return setError('Please enter a valid email address.');
    }

    try {
      setMessage('');
      setError('');
      setLoading(true);
      await resetPassword(trimmedEmail);
      setMessage('Password reset link sent to your email. Please check your inbox! 📧');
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
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 5 }}>Reset Password</h2>
          <p style={{ color: 'var(--textMuted)', fontSize: 13, fontWeight: 500 }}>
            Enter your email to receive a recovery link.
          </p>
        </div>

        {error && (
          <div className="error-message" style={{
            background: '#ef444422',
            color: '#ef4444',
            padding: 12,
            borderRadius: 8,
            marginBottom: 20,
            fontSize: 13,
            fontWeight: 600,
            border: '1px solid #ef444444'
          }}>
            {error}
          </div>
        )}

        {message && (
          <div className="animate-in" style={{
            background: 'rgba(34, 197, 94, 0.15)',
            color: '#22c55e',
            padding: 16,
            borderRadius: 8,
            marginBottom: 20,
            fontSize: 13,
            fontWeight: 600,
            border: '1px solid rgba(34, 197, 94, 0.3)',
            lineHeight: 1.5
          }}>
            {message}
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
              disabled={loading}
            />
          </div>
          <button
            disabled={loading}
            className={`btn btn-primary btn-lg ${loading ? 'btn-loading' : ''}`}
            style={{ marginTop: 10, justifyContent: 'center' }}
          >
            {loading ? (
              <>
                <div className="spinner" />
                <span>Sending link...</span>
              </>
            ) : 'Send Reset Link'}
          </button>
        </form>

        <div style={{ marginTop: 25, textAlign: 'center', fontSize: 14, color: 'var(--textMuted)' }}>
          Remembered your password?{' '}
          <Link to="/login" style={{ color: 'var(--accent1)', fontWeight: 600, textDecoration: 'none' }}>
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
