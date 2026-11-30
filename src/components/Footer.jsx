import { Link } from 'react-router-dom';
import Brand from './Brand';

export default function Footer() {
  return (
    <footer className="jr-footer">
      <div className="jr-width jr-footer-inner">
        <div>
          <Brand />
          <p>General legal information for Jamaica. Speak with a Jamaican attorney for advice about your situation.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/categories">Legal guides</Link>
          <Link to="/directory">Official resources</Link>
          <Link to="/about">About JamRights</Link>
          <Link to="/daily-quiz">Daily quiz</Link>
        </nav>
      </div>
    </footer>
  );
}
