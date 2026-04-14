import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import { Eye, EyeOff, Check, XCircle } from 'lucide-react';
import { mapAuthErrorToMessage, validatePassword, isPasswordStrong, isValidEmail } from '../utils/authUtils';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false, confirm: false });

  const { signup, sendVerification, logout } = useAuth();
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

  const pwdValidation = useMemo(() => validatePassword(password), [password]);

  const emailInvalid = touched.email && !isValidEmail(email);
  const passwordInvalid = touched.password && !isPasswordStrong(password);
  const confirmInvalid = touched.confirm && confirmPassword !== password;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email address.');
      setTouched(p => ({ ...p, email: true }));
      return;
    }

    if (!isPasswordStrong(password)) {
      setError('Please meet all password security requirements.');
      setTouched(p => ({ ...p, password: true }));
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setTouched(p => ({ ...p, confirm: true }));
      return;
    }

    try {
      setError('');
      setLoading(true);
      await signup(trimmedEmail, password);
      await sendVerification();
      setSuccess(true);
      showToast('Verification email sent! 📧 Check your inbox before logging in.', 'success');
      await logout();
    } catch (err) {
      setError(mapAuthErrorToMessage(err.code));
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const Rule = ({ met, text }) => (
    <div className={`validation-rule ${met ? 'valid' : 'invalid'}`}>
      {met ? <Check size={12} /> : <XCircle size={12} />}
      {text}
    </div>
  );

  if (success) {
    return (
      <div className="page-container animate-in" style={{ 
        display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' 
      }}>
        <div className="card" style={{ width: '100%', maxWidth: 440, padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>📧</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>Verify Your Email</h2>
          <p style={{ color: 'var(--textLight)', lineHeight: 1.6, marginBottom: 30 }}>
            We've sent a verification link to <strong>{email}</strong>.<br/>
            Please click the link in your email to activate your Seraxa account.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link to="/login" className="btn btn-primary btn-lg" style={{ justifyContent: 'center' }}>
              Go to Login
            </Link>
            <p style={{ fontSize: 13, color: 'var(--textMuted)' }}>
              Didn't get the email? Try logging in to resend it.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-in" style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '80vh' 
    }}>
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: 40 }}>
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
            Start your financial journey with Seraxa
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
            border: '1px solid #ef444444',
            animation: 'slideInDown 0.3s ease'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input 
              type="email" 
              className={`input ${emailInvalid ? 'input-error' : ''}`}
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched(p => ({ ...p, email: true }))}
              required
              disabled={loading}
            />
            {emailInvalid && <div style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>Invalid email format</div>}
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="input-with-icon">
              <input 
                type={showPassword ? 'text' : 'password'} 
                className={`input ${passwordInvalid ? 'input-error' : ''}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched(p => ({ ...p, password: true }))}
                required
                disabled={loading}
              />
              <button 
                type="button" 
                className="input-icon-end"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            
            <div style={{ marginTop: 8, padding: '10px', background: 'var(--bgSecondary)', borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--textLight)', marginBottom: 6, textTransform: 'uppercase' }}>Security Requirements</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
                <Rule met={pwdValidation.length} text="8+ Characters" />
                <Rule met={pwdValidation.uppercase} text="Uppercase" />
                <Rule met={pwdValidation.lowercase} text="Lowercase" />
                <Rule met={pwdValidation.number} text="Number" />
                <Rule met={pwdValidation.special} text="Special Char" />
                {!pwdValidation.isBlacklisted && <Rule met={true} text="Complex" />}
              </div>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Confirm Password</label>
            <input 
              type="password" 
              className={`input ${confirmInvalid ? 'input-error' : ''}`}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() => setTouched(p => ({ ...p, confirm: true }))}
              required
              disabled={loading}
            />
            {confirmInvalid && <div style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>Passwords do not match</div>}
          </div>

          <button 
            disabled={loading} 
            className={`btn btn-primary btn-lg ${loading ? 'btn-loading' : ''}`} 
            style={{ marginTop: 10, justifyContent: 'center' }}
          >
            {loading ? (
              <>
                <div className="spinner" />
                <span>Creating Secure Account...</span>
              </>
            ) : 'Sign Up 🚀'}
          </button>
        </form>

        <div style={{ marginTop: 25, textAlign: 'center', fontSize: 14, color: 'var(--textMuted)' }}>
          Always registered?{' '}
          <Link to="/login" style={{ color: 'var(--accent1)', fontWeight: 600, textDecoration: 'none' }}>
            Log In here
          </Link>
        </div>
      </div>
    </div>
  );
}
