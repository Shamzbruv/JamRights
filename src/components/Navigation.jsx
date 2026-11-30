import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Brand from './Brand';

export default function Navigation({ signedIn }) {
  return (
    <header className="jr-app-header">
      <nav className="jr-width jr-nav" aria-label="Main navigation">
        <Brand />
        <div className="jr-nav-links">
          <NavLink to="/" end>Discussions</NavLink>
          <NavLink to="/categories">Legal guides</NavLink>
          <NavLink to="/directory">Legal help</NavLink>
          <NavLink to="/lawyers">Lawyers</NavLink>
        </div>
        {signedIn ? (
          <div className="jr-actions jr-nav-account">
            <NavLink to="/profile">Account</NavLink>
            <Link className="jr-button jr-nav-button" to="/workspace">My workspace</Link>
          </div>
        ) : (
          <Link className="jr-button jr-nav-button jr-button--outline" to="/login">Sign in <ArrowUpRight size={16} aria-hidden="true" /></Link>
        )}
      </nav>
    </header>
  );
}
