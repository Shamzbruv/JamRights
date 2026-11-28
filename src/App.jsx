import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import { AuthProvider, useAuth } from './context/AuthProvider';
import { supabase } from './lib/supabase';
import Home from './pages/Home';
import Landing from './pages/Landing';
import CategoryBrowse from './pages/CategoryBrowse';
import IssueDetail from './pages/IssueDetail';
import LawyerDirectory from './pages/LawyerDirectory';
import Auth from './pages/Auth';
import Pricing from './pages/Pricing';
import Profile from './pages/Profile';
import DailyQuizPage from './pages/DailyQuizPage';
import LeaderboardPage from './pages/LeaderboardPage';
import { MatterPage, NewMatterPage } from './features/matters/MatterPages';
import './jamrights.css';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ returnTo: pathname + search }} />;
  return children;
}

function LoginRoute() {
  const { user } = useAuth();
  const { state } = useLocation();
  const requested = state?.returnTo;
  const returnTo = typeof requested === 'string' && /^\/(?![/\\])/.test(requested) ? requested : '/';
  if (user) return <Navigate to={returnTo} replace />;
  if (supabase) return <Auth returnTo={returnTo} />;
  return (
    <div className="jr-width jr-workspace">
      <h1>Sign-in is unavailable</h1>
      <p>JamRights needs to be connected to its authentication service.</p>
      <Link className="jr-text-link" to="/directory">Browse official legal resources</Link>
    </div>
  );
}

function AppLayout() {
  const { user, loading } = useAuth();

  if (loading) return <div className="jr-width jr-workspace"><p role="status">Loading JamRights…</p></div>;

  return (
    <div className="jr-shell">
      {user && <Navigation />}
      <main id="main-content">
        <Routes>
          <Route path="/" element={user ? <Home key={user.id} /> : <Landing />} />
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/directory" element={<LawyerDirectory />} />
          <Route path="/lawyer/:id" element={<Navigate to="/directory" replace />} />
          <Route path="/triage" element={<Navigate to="/matters/new" replace />} />
          <Route path="/can-i-sue" element={<Navigate to="/matters/new" replace />} />
          <Route path="/matters" element={<ProtectedRoute><Navigate to="/" replace /></ProtectedRoute>} />
          <Route path="/matters/new" element={<ProtectedRoute><NewMatterPage key={user?.id} /></ProtectedRoute>} />
          <Route path="/matters/:id" element={<ProtectedRoute><MatterPage /></ProtectedRoute>} />
          <Route path="/pricing" element={<ProtectedRoute><Pricing /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile key={user?.id} /></ProtectedRoute>} />
          <Route path="/categories" element={<ProtectedRoute><CategoryBrowse /></ProtectedRoute>} />
          <Route path="/issue/:id" element={<ProtectedRoute><IssueDetail /></ProtectedRoute>} />
          <Route path="/daily-quiz" element={<ProtectedRoute><DailyQuizPage /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
          <Route path="*" element={
            <div className="jr-width jr-workspace">
              <h1>Page unavailable</h1>
              <Link className="jr-text-link" to="/">Return to JamRights</Link>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router><AppLayout /></Router>
    </AuthProvider>
  );
}
