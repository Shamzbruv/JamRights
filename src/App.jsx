import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import { AuthProvider, useAuth } from './context/AuthProvider';
import Toast from './components/Toast';

import Home from './pages/Home';
import Landing from './pages/Landing';
import CategoryBrowse from './pages/CategoryBrowse';
import IssueDetail from './pages/IssueDetail';
import TriageQuestionnaire from './pages/TriageQuestionnaire';
import LawyerDirectory from './pages/LawyerDirectory';
import LawyerProfile from './pages/LawyerProfile';
import CanISue from './pages/CanISue';
import Auth from './pages/Auth';
import Pricing from './pages/Pricing';
import Profile from './pages/Profile';
import DailyQuizPage from './pages/DailyQuizPage';
import LeaderboardPage from './pages/LeaderboardPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AppLayout = () => {
  const { user } = useAuth();
  
  return (
    <div className="page-shell" style={{ paddingTop: user ? undefined : 0, paddingBottom: user ? undefined : 0 }}>
      <Toast />
      {user && <Navigation />}

      <main style={{ flexGrow: 1, position: 'relative', zIndex: 1 }}>
        <Routes>
          {/* Public Route - Acts as front page if not logged in */}
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Auth />} />
          
          {/* Semi-Protected / specific flows */}
          <Route path="/pricing" element={
            <ProtectedRoute>
              <Pricing />
            </ProtectedRoute>
          } />

          {/* Fully Protected Routes */}
          {/* Dashboard is root, Landing is root if unauth */}
          <Route path="/" element={user ? <ProtectedRoute><Home /></ProtectedRoute> : <Landing />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/categories" element={<ProtectedRoute><CategoryBrowse /></ProtectedRoute>} />
          <Route path="/issue/:id" element={<ProtectedRoute><IssueDetail /></ProtectedRoute>} />
          <Route path="/triage" element={<ProtectedRoute><TriageQuestionnaire /></ProtectedRoute>} />
          <Route path="/can-i-sue" element={<ProtectedRoute><CanISue /></ProtectedRoute>} />
          <Route path="/directory" element={<ProtectedRoute><LawyerDirectory /></ProtectedRoute>} />
          <Route path="/lawyer/:id" element={<ProtectedRoute><LawyerProfile /></ProtectedRoute>} />
          <Route path="/daily-quiz" element={<ProtectedRoute><DailyQuizPage /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
        </Routes>
      </main>

      {user && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout />
      </Router>
    </AuthProvider>
  );
}
