import { Link } from 'react-router-dom';

export default function Pricing() {
  return (
    <div className="jr-width jr-workspace">
      <header className="jr-page-header"><h1>Subscriptions</h1></header>
      <div className="jr-card">
        <p>Paid subscriptions are currently unavailable. You can create and manage matters with your JamRights account.</p>
        <Link to="/workspace" className="jr-button">Go to my workspace</Link>
      </div>
    </div>
  );
}
