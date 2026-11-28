import { Link, NavLink } from 'react-router-dom';
import { Scale } from 'lucide-react';

export default function Navigation() {
  return (
    <header className="jr-app-header">
      <nav className="jr-width jr-nav" aria-label="Main navigation">
        <Link to="/" className="jr-brand"><span><Scale size={20} aria-hidden="true" /></span> JamRights</Link>
        <div className="jr-nav-links">
          <NavLink to="/" end>Workspace</NavLink>
          <NavLink to="/categories">Topics</NavLink>
          <NavLink to="/directory">Legal help</NavLink>
          <NavLink to="/daily-quiz">Learn</NavLink>
          <NavLink to="/profile">Account</NavLink>
        </div>
      </nav>
    </header>
  );
}
