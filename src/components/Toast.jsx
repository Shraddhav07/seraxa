import { useFinance } from '../context/FinanceContext';

export default function Toast() {
  const { toast } = useFinance();
  if (!toast) return null;
  return (
    <div className="toast-container">
      <div className={`toast ${toast.type || 'success'}`} key={toast.id}>
        <span style={{ fontSize: 20 }}>
          {toast.type === 'error' ? '❌' : toast.type === 'info' ? 'ℹ️' : '✅'}
        </span>
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
