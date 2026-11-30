import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Scale, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import { DataNotice, DiscussionCard, Pages } from './Community';
import { communityCall, registerUrl, topics, useCommunity } from './community';


export default function Lawyers() {
  const { user } = useAuth();
  return (
    <div className="jr-width community-page">
      <header className="jr-page-header"><h1>Lawyer desk</h1>
        <p>For Jamaican attorneys who want to respond to community members asking to hear from a lawyer.</p>
      </header>
      {user ? <LawyerAccount key={user.id} userId={user.id} /> :
        <div className="jr-card community-narrow">
          <Scale size={27} aria-hidden="true" /><h2>Apply for lawyer access</h2>
          <p>Sign in to submit your practising information for review. Approved lawyers can review opted-in discussions and request a private conversation.</p>
          <Link className="jr-button" to="/login" state={{ returnTo: '/lawyers' }}>Sign in or create an account</Link>
        </div>}
    </div>
  );
}

function LawyerAccount({ userId }) {
  const account = useCommunity('account', {}, userId);
  const application = account.data?.application;
  const canApply = !application || application.status === 'declined' || (application.status === 'approved' && !account.data.lawyer);
  return (
    <DataNotice request={account}>
      {account.data?.lawyer ? <LawyerQueue userId={userId} /> : (
        <div className="jr-card community-narrow">
          <ShieldCheck size={25} aria-hidden="true" />
          <h2>{application?.status === 'pending' ? 'Application under review' : 'Apply for verified lawyer access'}</h2>
          {application?.status === 'pending' && <p>A JamRights moderator will check your application before enabling the lawyer desk.</p>}
          {application?.status === 'revoked' && <p>Lawyer access is suspended. Contact the JamRights team if you believe this is an error.</p>}
          {application?.status === 'declined' && <p>Your previous application was declined. Check that your information matches the practising register before submitting again.</p>}
          {application?.status === 'approved' && <p>Your verification has expired. Submit your details for another review.</p>}
          {canApply && <LawyerForm onApplied={account.reload} application={application} />}
        </div>
      )}
      {account.data?.staff && <p><Link className="jr-text-link" to="/discussion/moderation">Open the moderation queue</Link></p>}
    </DataNotice>
  );
}

function LawyerForm({ onApplied, application }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <>
      <p>Use your name and attorney number as shown on the <a className="jr-text-link" href={registerUrl}>General Legal Council register <ArrowUpRight size={15} aria-hidden="true" /></a>.</p>
      {error && <p className="jr-notice" role="alert">{error}</p>}
      <form className="jr-form" onSubmit={async (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setBusy(true);
        setError('');
        try {
          await communityCall('apply', { p_name: fields.get('name'), p_registration: fields.get('number') });
          onApplied();
        } catch (failure) {
          setError(failure.message);
        } finally {
          setBusy(false);
        }
      }}>
        <fieldset disabled={busy}>
          <label className="jr-field">Registered name<input name="name" required minLength={3} maxLength={100} defaultValue={application?.name} /></label>
          <label className="jr-field">Attorney number<input name="number" required inputMode="numeric" pattern="[0-9]{1,12}" maxLength={12} defaultValue={application?.registration} /></label>
          <button className="jr-button" type="submit">{busy ? 'Submitting…' : 'Submit for review'}</button>
        </fieldset>
      </form>
    </>
  );
}

function LawyerQueue({ userId }) {
  const [topic, setTopic] = useState('');
  const [page, setPage] = useState(0);
  const queue = useCommunity('feed', { p_queue: true, p_topic: topic || null, p_offset: page * 20 }, userId);
  return (
    <div className="community-grid">
      <section aria-labelledby="lawyer-queue">
        <div className="community-section-title"><h2 id="lawyer-queue">Open to lawyer contact</h2><Link className="jr-text-link" to="/discussion/inbox">My inbox</Link></div>
        <label className="jr-field community-filter-field">Filter by topic<select value={topic} onChange={(event) => { setTopic(event.target.value); setPage(0); }}>
          <option value="">All topics</option>{Object.entries(topics).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select></label>
        <DataNotice request={queue}>
          <div className="community-stack">
            {queue.data?.map((post) => <DiscussionCard post={post} key={post.id} />)}
            {!queue.data?.length && <p className="jr-card">There are no opted-in discussions on this page.</p>}
          </div>
          <Pages page={page} setPage={setPage} hasNext={queue.data?.length === 20} />
        </DataNotice>
      </section>
      <aside className="jr-card">
        <Scale size={23} aria-hidden="true" /><h2>Request a private conversation</h2>
        <p>Open a discussion to request follow-up. The author reviews your name and attorney number and decides whether to accept.</p>
        <p>Follow your professional obligations, including conflicts checks, before advising or agreeing to represent someone.</p>
      </aside>
    </div>
  );
}
