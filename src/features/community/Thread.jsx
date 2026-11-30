import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Flag, Heart, Scale } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import { isMatterId } from '../matters/matterFields';
import { DataNotice, Pages } from './Community';
import { communityCall, discussionJoinState, readableTime, topics, useCommunity } from './community';

export default function Thread() {
  const { id } = useParams();
  if (!isMatterId(id)) {
    return <div className="jr-width community-page"><h1>Discussion unavailable</h1><Link className="jr-text-link" to="/">Back to discussions</Link></div>;
  }
  return <Discussion key={id} id={id} />;
}

function Discussion({ id }) {
  const { user } = useAuth();
  const post = useCommunity('feed', { p_post: id }, user?.id);
  return (
    <div className="jr-width community-page community-narrow">
      <Link to="/" className="jr-back"><ArrowLeft size={17} aria-hidden="true" /> Discussions</Link>
      <DataNotice request={post}>
        {post.data?.[0] ? <ThreadContent key={user?.id ?? 'public'} post={post.data[0]} reload={post.reload} user={user} /> :
          <header className="jr-page-header"><h1>Discussion unavailable</h1><p>The post may have been removed.</p></header>}
      </DataNotice>
    </div>
  );
}

function ThreadContent({ post, reload, user }) {
  const browse = useNavigate();
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const comments = useCommunity('comments', { p_post: post.id, p_offset: page * 30 }, user?.id);
  const { hash } = useLocation();
  const reaction = useRef(null);
  const commentBox = useRef(null);
  useEffect(() => {
    if (!user) return;
    const selected = hash === '#comment' ? commentBox.current : hash === '#reaction' ? reaction.current : null;
    if (selected) {
      selected.scrollIntoView({ block: 'center' });
      selected.focus({ preventScroll: true });
    }
  }, [hash, user]);
  const commentId = useRef(null);

  async function interact(action, values = {}, message = '') {
    if (busy) return false;
    setBusy(true);
    setFeedback(null);
    try {
      await communityCall('interact', { p_action: action, p_post: post.id, ...values });
      if (action === 'delete_post') browse('/', { replace: true });
      else {
        reload();
        if (action === 'comment') {
          setPage(Math.floor(Number(post.comments) / 30));
          comments.reload();
        }
        if (action === 'delete_comment') comments.reload();
        if (message) setFeedback({ message });
      }
      return true;
    } catch (error) {
      setFeedback({ message: error.message, error: true });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function comment(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    commentId.current ??= crypto.randomUUID();
    if (await interact('comment', {
      p_comment: commentId.current, p_alias: fields.get('alias') || 'Community member', p_body: fields.get('body'),
    }, 'Comment posted.')) {
      form.reset();
      commentId.current = null;
    }
  }

  return (
    <>
      <header className="jr-page-header">
        <span className="community-tag">{topics[post.topic]}</span>
        <h1>{post.title}</h1>
        <p>{post.alias} · <time dateTime={post.created_at}>{readableTime(post.created_at)}</time></p>
      </header>
      {feedback && <p className={`jr-notice${feedback.error ? '' : ' jr-notice--success'}`} role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
      <article className="jr-card">
        {post.hidden && <p className="jr-notice">Moderators have hidden this post. You can remove it here.</p>}
        <p className="community-body">{post.body}</p>
        <div className="jr-actions">
          {!post.hidden && (user ? (
            <button ref={reaction} type="button" className="jr-button jr-button--outline" aria-pressed={post.liked} disabled={busy} onClick={() => interact('like', { p_flag: !post.liked })}>
              <Heart size={18} fill={post.liked ? 'currentColor' : 'none'} aria-hidden="true" /> {post.liked ? 'Liked' : 'Like'} · {post.likes}
            </button>
          ) : <Link className="jr-button jr-button--outline" to="/join" state={discussionJoinState(post.id, 'like')}><Heart size={17} aria-hidden="true" /> {post.likes} · Like</Link>)}
          {post.mine && <>
            {!post.hidden && <button type="button" className="jr-button jr-button--outline" disabled={busy} onClick={() => interact('contact', { p_flag: !post.open_to_lawyer }, 'Contact preference updated.')}>
              {post.open_to_lawyer ? 'Stop new lawyer requests' : 'Allow lawyer requests'}
            </button>}
            <button type="button" className="jr-text-link jr-link-button" disabled={busy} onClick={() => {
              if (window.confirm('Remove this post and its comments and conversations?')) interact('delete_post');
            }}>Remove my post</button>
          </>}
        </div>
        {user && !post.mine && <ReportForm busy={busy} onReport={(reason) => interact('report', { p_body: reason }, 'Report sent for review.')} />}
      </article>
      {user && !post.mine && post.open_to_lawyer && <LawyerFollowUp post={post} userId={user.id} />}
      {post.mine && post.open_to_lawyer && !post.hidden && <p className="community-inbox-note"><Scale size={18} aria-hidden="true" /> Lawyer requests appear in <Link className="jr-text-link" to="/discussion/inbox">My inbox</Link>.</p>}
      {!post.hidden && <section className="community-thread" aria-labelledby="thread-comments">
        <h2 id="thread-comments">Comments · {post.comments}</h2>
        {user ? (
          <form className="jr-card jr-form" onSubmit={comment}>
            <fieldset disabled={busy}>
              <label className="jr-field">Public nickname <input name="alias" minLength={2} maxLength={32} placeholder="Community member" /></label>
              <label className="jr-field">Your comment <textarea ref={commentBox} name="body" rows={3} required minLength={2} maxLength={1500} /></label>
              <p>Comments are public. Keep names and identifying details out.</p>
              <button className="jr-button" type="submit">Post comment</button>
            </fieldset>
          </form>
        ) : <Link className="jr-button" to="/join" state={discussionJoinState(post.id, 'comment')}>Join to comment</Link>}
        <DataNotice request={comments}>
          <div className="community-stack">
            {comments.data?.map((entry) => (
              <article className="jr-card" key={entry.id}>
                <small>{entry.alias} · <time dateTime={entry.created_at}>{readableTime(entry.created_at)}</time></small>
                <p className="community-body">{entry.body}</p>
                {entry.mine && <button className="jr-text-link jr-link-button" type="button" disabled={busy} onClick={() => {
                  if (window.confirm('Remove your comment?')) interact('delete_comment', { p_comment: entry.id }, 'Comment removed.');
                }}>Remove my comment</button>}
                {user && !entry.mine && <ReportForm busy={busy} onReport={(reason) => interact('report', { p_comment: entry.id, p_body: reason }, 'Report sent for review.')} />}
              </article>
            ))}
          </div>
          {!comments.data?.length && <p>No comments on this page.</p>}
          <Pages page={page} setPage={setPage} hasNext={comments.data?.length === 30} />
        </DataNotice>
      </section>}
    </>
  );
}

function ReportForm({ onReport, busy }) {
  const details = useRef(null);
  return (
    <details ref={details} className="community-report">
      <summary><Flag size={16} aria-hidden="true" /> Report</summary>
      <form className="jr-actions" onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        if (await onReport(form.get('reason'))) details.current.open = false;
      }}>
        <label className="jr-field">Reason
          <select name="reason"><option value="privacy">Personal information</option><option value="harassment">Harassment</option><option value="spam">Spam</option><option value="other">Other</option></select>
        </label>
        <button type="submit" className="jr-button jr-button--outline" disabled={busy}>Send report</button>
      </form>
    </details>
  );
}

function LawyerFollowUp({ post, userId }) {
  const account = useCommunity('account', {}, userId);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  if (!account.data?.lawyer) return null;
  return (
    <aside className="jr-card community-followup">
      <h2>Private follow-up</h2>
      <p>The author has invited contact from verified lawyers. Send a request for the author to review.</p>
      {status && <p role="status">{status}</p>}
      <button className="jr-button" type="button" disabled={busy} onClick={async () => {
        setBusy(true);
        try {
          await communityCall('connect', { p_action: 'request', p_post: post.id });
          setStatus('Your request is in My inbox. The author decides whether to accept.');
        } catch (error) {
          setStatus(error.message);
        } finally {
          setBusy(false);
        }
      }}>Request a conversation</button>
    </aside>
  );
}
