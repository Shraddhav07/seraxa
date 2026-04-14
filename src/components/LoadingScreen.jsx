export default function LoadingScreen({ message = "Syncing your financial data..." }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      width: '100%',
      textAlign: 'center',
      animation: 'fadeIn 0.5s ease'
    }}>
      <div style={{
        width: 40,
        height: 40,
        border: '4px solid var(--border)',
        borderTop: '4px solid var(--accent1)',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
        marginBottom: 20
      }} />
      <div style={{ 
        fontFamily: "'Playfair Display', serif", 
        fontSize: 18, 
        fontWeight: 600,
        color: 'var(--textLight)'
      }}>
        {message}
      </div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
