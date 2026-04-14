import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { FinanceProvider } from './context/FinanceContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import NetWorth from './pages/NetWorth';
import Stats from './pages/Stats';
import AddTransaction from './pages/AddTransaction';
import History from './pages/History';
import Recurring from './pages/Recurring';
import MonthlyLimit from './pages/MonthlyLimit';
import CategoryBudget from './pages/CategoryBudget';
import ExpenseBreakdown from './pages/ExpenseBreakdown';
import Streaks from './pages/Streaks';
import Milestones from './pages/Milestones';
import Heatmap from './pages/Heatmap';
import ActivityGraph from './pages/ActivityGraph';
import Friends from './pages/Friends';
import SharedGoals from './pages/SharedGoals';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" />;
  
  // Enforce email verification
  if (!user.emailVerified) {
    return <Navigate to="/login" />;
  }
  
  return children;
}

function AppContent() {
  const { user, reloadUser } = useAuth();

  // Periodically check for email verification status if the user is logged in but unverified
  useEffect(() => {
    let interval;
    if (user && !user.emailVerified) {
      interval = setInterval(() => {
        reloadUser();
      }, 5000); // Check every 5 seconds
    }
    return () => clearInterval(interval);
  }, [user]);
  
  return (
    <div className="app-layout">
      {user && user.emailVerified && <Sidebar />}
      <main className="main-content" style={{ marginLeft: (user && user.emailVerified) ? 'var(--sidebar-width)' : 0 }}>
        <Routes>
          <Route path="/login" element={(!user || !user.emailVerified) ? <Login /> : <Navigate to="/" />} />
          <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" />} />
          <Route path="/forgot-password" element={!user ? <ForgotPassword /> : <Navigate to="/" />} />
          
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/net-worth" element={<ProtectedRoute><NetWorth /></ProtectedRoute>} />
          <Route path="/stats" element={<ProtectedRoute><Stats /></ProtectedRoute>} />
          <Route path="/add" element={<ProtectedRoute><AddTransaction /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/recurring" element={<ProtectedRoute><Recurring /></ProtectedRoute>} />
          <Route path="/monthly-limit" element={<ProtectedRoute><MonthlyLimit /></ProtectedRoute>} />
          <Route path="/category-budget" element={<ProtectedRoute><CategoryBudget /></ProtectedRoute>} />
          <Route path="/expense-breakdown" element={<ProtectedRoute><ExpenseBreakdown /></ProtectedRoute>} />
          <Route path="/streaks" element={<ProtectedRoute><Streaks /></ProtectedRoute>} />
          <Route path="/milestones" element={<ProtectedRoute><Milestones /></ProtectedRoute>} />
          <Route path="/heatmap" element={<ProtectedRoute><Heatmap /></ProtectedRoute>} />
          <Route path="/activity" element={<ProtectedRoute><ActivityGraph /></ProtectedRoute>} />
          <Route path="/friends" element={<ProtectedRoute><Friends /></ProtectedRoute>} />
          <Route path="/shared-goals" element={<ProtectedRoute><SharedGoals /></ProtectedRoute>} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </main>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FinanceProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </FinanceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
