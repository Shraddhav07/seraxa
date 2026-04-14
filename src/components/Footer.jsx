import { useTheme } from '../context/ThemeContext';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { mode } = useTheme();

  const isPinterest = mode === 'pinterest';
  const isSoft = mode === 'soft';
  const isDark = mode === 'dark';

  let logoSrc = '/assets/seraxa-logo-dark.png';
  let logoStyle = { height: '35px', maxWidth: '100px' };

  if (isPinterest) {
    logoSrc = '/assets/seraxa-logo-gradient.png';
    logoStyle = { height: '120px', maxWidth: '150px' }; // Doubled height to match visual weight
  } else if (isSoft) {
    logoSrc = '/assets/seraxa-logo-soft.png';
    logoStyle = { height: '85px', maxWidth: '155px' }; // Doubled height to match visual weight
  } else if (isDark) {
    logoStyle = { height: '115px', maxWidth: '140px', filter: 'invert(1) brightness(1.5)' };
  }

  return (
    <footer style={{
      padding: '40px 20px',
      background: 'var(--sidebar)',
      borderTop: '1px solid var(--border)',
      marginTop: 'auto',
      zIndex: 100
    }}>
      <div className="page-container" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 20
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            height: '80px', // Larger container for footer logos
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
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
          <p style={{
            color: 'var(--textMuted)',
            fontSize: 14,
            maxWidth: 400,
            lineHeight: 1.6
          }}>
            Track your expenses, manage budgets, and grow your savings with ease. Seraxa is your modern financial wellness companion.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 24 }}>
          <a
            href="https://www.linkedin.com/in/shradha-vishwakarma-b203a1379"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', fontSize: 13, color: 'var(--text)', fontWeight: 600 }}
          >
            LinkedIn
          </a>
          <a
            href="https://www.instagram.com/_s.erendipity_7/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', fontSize: 13, color: 'var(--text)', fontWeight: 600 }}
          >
            Instagram
          </a>
          <a
            href="https://github.com/Shraddhav07/seraxa"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', fontSize: 13, color: 'var(--text)', fontWeight: 600 }}
          >
            GitHub
          </a>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', width: '100%', pt: 20, paddingTop: 20 }}>
          <p style={{ fontSize: 13, color: 'var(--textMuted)', marginBottom: 5 }}>
            Made by <span style={{ fontWeight: 600, color: 'var(--text)' }}>Shradha Vishwakarma</span>
          </p>
          <p style={{ fontSize: 12, color: 'var(--textMuted)' }}>
            &copy; {currentYear} Seraxa. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
