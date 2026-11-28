import { Link } from 'react-router-dom';
import { Scale } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="jr-footer">
      <div className="jr-width">
        <Link to="/" className="jr-brand"><span><Scale size={18} aria-hidden="true" /></span> JamRights</Link>
        <p>General legal information for Jamaica. For advice on your situation, speak with a Jamaican attorney.</p>
        <Link className="jr-text-link" to="/directory">Official legal resources</Link>
      </div>
    </footer>
  );
}
