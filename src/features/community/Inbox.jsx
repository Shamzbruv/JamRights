import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import { DataNotice, Pages } from './Community';
import { communityCall, registerUrl, readableTime, useCommunity } from './community';

export default function Inbox() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const inbox = useCommunity('inbox', { p_offset: page * 20 }, user.id);
  return (
    <div className="jr-width community-page community-narrow">
      <Link className="jr-back" to="/"><ArrowLeft size={17} aria-hidden="true" /> Discussions</Link>
      <header className="jr-page-header"><h1>My inbox</h1><p>Review lawyer requests and return to your private conversations.</p></header>
      <DataNotice request={inbox}>
        <div className="community-stack">
          {!inbox.data?.length && <p className="jr-card">You have no requests or conversations on this page.</p>}
          {inbox.data?.map((entry) => <RequestCard key={entry.id} entry={entry} refresh={inbox.reload} userId={user.id} />)}
        </div>
        <Pages page={page} setPage={setPage} hasNext={inbox.data?.length === 20} />
      </DataNotice>
    </div>
  );
}

function RequestCard({ entry, refresh, userId }) {
  const [opened, setOpened] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function changeStatus(action) {
    setBusy(true);
    setError('');
    try {
      await communityCall('connect', { p_action: action, p_request: entry.id });
      refresh();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="jr-card jr-form">
      <div className="community-section-title"><h2>{entry.title}</h2><span className="community-tag">{entry.status}</span></div>
      <p>{entry.incoming ? <>{entry.lawyer} · Attorney No. {entry.registration} {entry.active_lawyer && <a href={registerUrl} className="jr-text-link">Check the register</a>}</> : 'Request sent to the discussion author'}</p>
      {error && <p className="jr-notice" role="alert">{error}</p>}
      <div className="jr-actions community-inbox-actions">
        <Link className="jr-text-link" to={`/discussion/${entry.post_id}`}>Open post</Link>
        {entry.status === 'pending' && (
          <>
            {entry.incoming && entry.active_lawyer && <button className="jr-button" type="button" disabled={busy} onClick={() => changeStatus('accept')}>Accept request</button>}
            <button className="jr-button jr-button--outline" type="button" disabled={busy} onClick={() => changeStatus(entry.incoming ? 'decline' : 'close')}>
              {entry.incoming ? 'Decline' : 'Withdraw request'}
            </button>
          </>
        )}
        {['accepted', 'closed'].includes(entry.status) && <button className="jr-button jr-button--outline" type="button" aria-expanded={opened} onClick={() => setOpened(!opened)}>{opened ? 'Hide messages' : 'View messages'}</button>}
        {entry.status === 'accepted' && <button className="jr-text-link jr-link-button" type="button" disabled={busy} onClick={() => changeStatus('close')}>End conversation</button>}
      </div>
      {opened && ['accepted', 'closed'].includes(entry.status) && <Messages entry={entry} userId={userId} />}
    </article>
  );
}

function Messages({ entry, userId }) {
  const [page, setPage] = useState(0);
  const messages = useCommunity('messages', { p_request: entry.id, p_offset: page * 40 }, userId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const messageId = useRef(null);
  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    messageId.current ??= crypto.randomUUID();
    setBusy(true);
    setError('');
    try {
      await communityCall('connect', {
        p_action: 'message', p_request: entry.id, p_body: fields.get('body'), p_message: messageId.current,
      });
      messageId.current = null;
      form.reset();
      setPage(0);
      messages.reload();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="community-messages" aria-label="Private messages">
      <h3><LockKeyhole size={18} aria-hidden="true" /> Private messages</h3>
      <p>Discuss a possible follow-up. Share only what’s needed to arrange the next step.</p>
      <button className="jr-text-link jr-link-button" type="button" onClick={messages.reload}>Refresh messages</button>
      <DataNotice request={messages}>
        <ul>{messages.data?.slice().reverse().map((message) => (
          <li key={message.id} className={message.mine ? 'community-message-mine' : ''}>
            <small>{message.mine ? 'You' : entry.incoming ? entry.lawyer : 'Discussion author'} · {readableTime(message.created_at)}</small>
            <p className="community-body">{message.body}</p>
          </li>
        ))}</ul>
        {!messages.data?.length && <p>No messages yet.</p>}
        <Pages page={page} setPage={setPage} hasNext={messages.data?.length === 40} />
      </DataNotice>
      {error && <p role="alert" className="jr-notice">{error}</p>}
      {entry.status === 'accepted' && entry.active_lawyer && <form className="jr-form" onSubmit={send}>
        <fieldset disabled={busy}>
          <label className="jr-field">Your message<textarea name="body" rows={3} required minLength={2} maxLength={2500} /></label>
          <button className="jr-button" type="submit">{busy ? 'Sending…' : 'Send message'}</button>
        </fieldset>
      </form>}
    </section>
  );
}
