import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import { DataNotice } from './Community';
import { communityCall, registerUrl, useCommunity } from './community';

export default function Moderation() {
  const { user } = useAuth();
  const queue = useCommunity('moderation', { p_action: 'queue' }, user.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function update(action, id) {
    if (action === 'approve' && !window.confirm('Have you confirmed this applicant’s identity through an independent professional contact and checked their current practising status?')) return;
    setBusy(true);
    setError('');
    try {
      await communityCall('moderation', { p_action: action, p_target: id });
      queue.reload();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="jr-width community-page community-narrow">
      <Link className="jr-back" to="/">Back to discussions</Link>
      <header className="jr-page-header"><h1>Community moderation</h1></header>
      {error && <p className="jr-notice" role="alert">{error}</p>}
      <DataNotice request={queue}>
        {queue.data && <div className="community-stack">
          <h2>Reports</h2>
          {!queue.data.reports.length && <p>No reports to review.</p>}
          {queue.data.reports.map((report) => <article className="jr-card" key={report.id}>
            <p><Link className="jr-text-link" to={`/discussion/${report.post_id}`}>{report.title}</Link> · {report.reason}</p>
            <p className="community-body">{report.body}</p>
            <div className="jr-actions">
              <button className="jr-button" disabled={busy} onClick={() => update('hide', report.id)}>Hide reported content</button>
              <button className="jr-button jr-button--outline" disabled={busy} onClick={() => update('dismiss', report.id)}>Dismiss report</button>
            </div>
          </article>)}
          <h2>Lawyer verification</h2>
          <p>Confirm the account holder’s identity through an independent professional contact. Then check their current practising status on the <a className="jr-text-link" href={registerUrl}>General Legal Council register</a> before approving.</p>
          {!queue.data.applications.length && <p>No lawyer applications.</p>}
          {queue.data.applications.map((applicant) => <article className="jr-card" key={applicant.id}>
            <h3>{applicant.name}</h3><p>Attorney No. {applicant.registration} · {applicant.status}</p><p>Account email {applicant.account_email}</p>
            <div className="jr-actions">
              <button className="jr-button" disabled={busy} onClick={() => update('approve', applicant.id)}>{applicant.status === 'pending' ? 'Approve' : 'Renew verification'}</button>
              <button className="jr-button jr-button--outline" disabled={busy} onClick={() => update(applicant.status === 'pending' ? 'reject' : 'revoke', applicant.id)}>
                {applicant.status === 'pending' ? 'Decline' : 'Revoke access'}
              </button>
            </div>
          </article>)}
        </div>}
      </DataNotice>
    </div>
  );
}
