import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import { AuthProvider, useAuth } from './context/AuthProvider';
import { supabase } from './lib/supabase';
import { safeReturnPath, takeAuthReturnPath } from './lib/authRedirect';
import Home from './pages/Home';
import Landing from './pages/Landing';
import LawyerDirectory from './pages/LawyerDirectory';
import Auth from './pages/Auth';
import Pricing from './pages/Pricing';
import { MatterPage, NewMatterPage } from './features/matters/MatterPages';
import './jamrights.css';
import './site.css';
import './features/community/community.css';

const CategoryBrowse = lazy(() => import('./pages/CategoryBrowse'));
const IssueDetail = lazy(() => import('./pages/IssueDetail'));
const DailyQuizPage = lazy(() => import('./pages/DailyQuizPage'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage'));
const Profile = lazy(() => import('./pages/Profile'));
const Community = lazy(() => import('./features/community/Community'));
const NewDiscussion = lazy(() => import('./features/community/Community').then((module) => ({ default: module.NewDiscussion })));
const Thread = lazy(() => import('./features/community/Thread'));
const Inbox = lazy(() => import('./features/community/Inbox'));
const Lawyers = lazy(() => import('./features/community/Lawyers'));
const Moderation = lazy(() => import('./features/community/Moderation'));

function ProtectedRoute({ children, registerGuest = false }) {
  const { user } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (!user) return <Navigate to={registerGuest ? '/join' : '/login'} replace state={{ returnTo: pathname + search + hash, intent: registerGuest ? 'post' : undefined }} />;
  return children;
}

function LoginRoute({ registering = false }) {
  const { user } = useAuth();
  const { state } = useLocation();
  const returnTo = safeReturnPath(state?.returnTo);
  if (user) return <Navigate to={returnTo} replace />;
  if (supabase) return <Auth key={registering ? 'join' : 'login'} returnTo={returnTo} intent={state?.intent} registering={registering} />;
  return (
    <div className="jr-width jr-workspace">
      <h1>Sign-in is unavailable</h1>
      <p>JamRights needs to be connected to its authentication service.</p>
      <Link className="jr-text-link" to="/directory">Browse official legal resources</Link>
    </div>
  );
}

function AuthCallback() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const completed = useRef(false);

  useEffect(() => {
    if (!user || completed.current) return;
    completed.current = true;
    navigate(takeAuthReturnPath(), { replace: true });
  }, [user, navigate]);

  if (user) return <p className="jr-width jr-workspace" role="status">Opening your workspace…</p>;
  return (
    <div className="jr-width jr-workspace">
      <h1>Sign-in could not be completed</h1>
      <p>Return to sign in and try again.</p>
      <Link className="jr-button" to="/login">Back to sign in</Link>
    </div>
  );
}

function AppLayout() {
  const { user, loading } = useAuth();
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  if (loading) return <div className="jr-width jr-workspace"><p role="status">Loading JamRights…</p></div>;

  return (
    <div className="jr-shell">
      <a className="jr-skip" href="#main-content">Skip to main content</a>
      <Navigation signedIn={Boolean(user)} />
      {pathname.startsWith('/discussion/') && <meta name="robots" content="noindex" />}
      <main id="main-content">
        <Suspense fallback={<p className="jr-width jr-workspace" role="status">Loading page…</p>}>
          <Routes>
            <Route path="/" element={<Community />} />
            <Route path="/about" element={<Landing />} />
            <Route path="/workspace" element={<ProtectedRoute><Home key={user?.id} /></ProtectedRoute>} />
            <Route path="/discussion/new" element={<ProtectedRoute registerGuest><NewDiscussion key={user?.id} /></ProtectedRoute>} />
            <Route path="/discussion/inbox" element={<ProtectedRoute><Inbox key={user?.id} /></ProtectedRoute>} />
            <Route path="/discussion/moderation" element={<ProtectedRoute><Moderation key={user?.id} /></ProtectedRoute>} />
            <Route path="/discussion/:id" element={<Thread />} />
            <Route path="/lawyers" element={<Lawyers />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/join" element={<LoginRoute registering />} />
            <Route path="/directory" element={<LawyerDirectory />} />
            <Route path="/lawyer/:id" element={<Navigate to="/directory" replace />} />
            <Route path="/triage" element={<Navigate to="/matters/new" replace />} />
            <Route path="/can-i-sue" element={<Navigate to="/matters/new" replace />} />
            <Route path="/matters" element={<ProtectedRoute><Navigate to="/workspace" replace /></ProtectedRoute>} />
            <Route path="/matters/new" element={<ProtectedRoute><NewMatterPage key={user?.id} /></ProtectedRoute>} />
            <Route path="/matters/:id" element={<ProtectedRoute><MatterPage /></ProtectedRoute>} />
            <Route path="/pricing" element={<ProtectedRoute><Pricing /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile key={user?.id} /></ProtectedRoute>} />
            <Route path="/categories" element={<CategoryBrowse />} />
            <Route path="/issue/:id" element={<IssueDetail />} />
            <Route path="/daily-quiz" element={<ProtectedRoute><div className="jr-legacy-page"><DailyQuizPage /></div></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute><div className="jr-legacy-page"><LeaderboardPage /></div></ProtectedRoute>} />
            <Route path="*" element={
              <div className="jr-width jr-workspace">
                <h1>Page unavailable</h1>
                <Link className="jr-text-link" to="/">Return to JamRights</Link>
              </div>
            } />
          </Routes>
        </Suspense>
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
