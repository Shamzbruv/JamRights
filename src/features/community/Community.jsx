import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, HandHeart, Heart, MessageCircle, Plus, Scale, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import { communityCall, discussionJoinState, readableTime, topics, useCommunity } from './community';

export function DataNotice({ request, children }) {
  if (request.error) {
    return (
      <div className="jr-card">
        <p role="alert">{request.error}</p>
        <button className="jr-button jr-button--outline" type="button" onClick={request.reload}>Try again</button>
      </div>
    );
  }
  if (request.data === undefined) return <p className="jr-card" role="status">Loading…</p>;
  return children;
}

export function Pages({ page, setPage, hasNext }) {
  if (!page && !hasNext) return null;
  return (
    <div className="jr-actions community-pagination">
      <button className="jr-button jr-button--outline" disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page + 1}</span>
      <button className="jr-button jr-button--outline" disabled={!hasNext} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  );
}

export function DiscussionCard({ post, preview = false }) {
  return (
    <article className="jr-card discussion-card">
      <div className="discussion-meta">
        <span className="community-tag">{topics[post.topic]}</span>
        {post.hidden && <span className="community-tag">Hidden by moderators</span>}
        {post.open_to_lawyer && !post.hidden && <span className="community-contact-tag"><Scale size={15} aria-hidden="true" /> Open to hearing from a lawyer</span>}
      </div>
      <h3><Link to={`/discussion/${post.id}`}>{post.title}</Link></h3>
      <p className="discussion-preview">{post.body}</p>
      <div className="discussion-card-footer">
        <small>{post.alias} · <time dateTime={post.created_at}>{readableTime(post.created_at)}</time></small>
        {preview ? (
          <div className="community-preview-actions">
            <Link to="/join" state={discussionJoinState(post.id, 'like')}><Heart size={17} aria-hidden="true" /> Like <span>{post.likes}</span></Link>
            <Link to="/join" state={discussionJoinState(post.id, 'comment')}><MessageCircle size={17} aria-hidden="true" /> Comment <span>{post.comments}</span></Link>
          </div>
        ) : (
          <Link to={`/discussion/${post.id}`} aria-label={`Open discussion. ${post.likes} likes and ${post.comments} comments`}>
            <Heart size={17} aria-hidden="true" /> {post.likes}<MessageCircle size={17} aria-hidden="true" /> {post.comments}
          </Link>
        )}
      </div>
    </article>
  );
}

function Feed({ topic, mine }) {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const request = useCommunity('feed', { p_topic: topic || null, p_offset: page * 20, p_mine: mine }, user?.id);
  return (
    <DataNotice request={request}>
      {request.data?.length ? (
        <div className="community-stack">{request.data.map((post) => <DiscussionCard key={post.id} post={post} />)}</div>
      ) : (
        <div className="jr-card community-empty">
          <MessageCircle size={28} aria-hidden="true" />
          <h3>{page ? 'No more discussions' : mine ? 'You have no posts yet' : topic ? 'No discussions in this topic yet' : 'Start the first discussion'}</h3>
          <p>Share a concern or a question you’d like the community to discuss.</p>
          <Link className="jr-text-link" to="/discussion/new">Write a post <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      )}
      <Pages page={page} setPage={setPage} hasNext={request.data?.length === 20} />
    </DataNotice>
  );
}

function CommunityPreview({ topic }) {
  const request = useCommunity('feed', { p_topic: topic || null });
  return (
    <>
      <p className="community-preview-intro">Read what people are sharing. Create a free account when you’re ready to comment, like or start a post.</p>
      <DataNotice request={request}>
        {request.data?.length ? (
          <div className="community-stack">{request.data.slice(0, 3).map((post) => <DiscussionCard key={post.id} post={post} preview />)}</div>
        ) : (
          <article className="jr-card community-starter">
            <span className="community-tag">Conversation starter</span>
            <h3>What helped you handle a problem with a landlord, employer or business?</h3>
            <p>Share a practical step that helped, or tell the community what you wish you knew at the time.</p>
            <Link className="jr-button jr-button--outline" to="/join" state={{ intent: 'post', returnTo: '/discussion/new' }}>
              <MessageCircle size={18} aria-hidden="true" /> Start the discussion
            </Link>
          </article>
        )}
      </DataNotice>
    </>
  );
}

export default function Community() {
  const [params] = useSearchParams();
  const active = params.get('topic') ?? '';
  const topic = Object.hasOwn(topics, active) ? active : '';
  const { user } = useAuth();
  const mine = Boolean(user && params.get('mine') === 'yes');
  return (
    <div className="jr-width community-page">
      <section className="community-hero">
        <div>
          <p className="community-eyebrow"><MessageCircle size={17} aria-hidden="true" /> The Jamaican discussion forum</p>
          <h1>What’s on your mind, Jamaica?</h1>
          <p>Share what happened, hear how others handled similar situations, and choose whether you’d like a lawyer to reach out privately.</p>
          <div className="jr-actions">
            <Link className="jr-button" to={user ? '/discussion/new' : '/join'}>
              {user && <Plus size={19} aria-hidden="true" />}{user ? 'Start a discussion' : 'Join the discussion'}
            </Link>
            <Link className="community-light-link" to="/lawyers">For lawyers <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="community-hero-mark" aria-hidden="true"><HandHeart size={100} strokeWidth={1.1} /></div>
      </section>
      <div className="community-grid">
        <section aria-labelledby="discussion-feed">
          <div className="community-section-title"><h2 id="discussion-feed">{mine ? 'My posts' : user ? 'Latest discussions' : 'A look at the discussions'}</h2>{user && <Link className="jr-text-link" to="/discussion/inbox">My inbox</Link>}</div>
          {user && <nav className="jr-filter-list community-filter" aria-label="Discussion topics">
            <Link to="/" aria-current={topic || mine ? undefined : 'page'}>All topics</Link>
            {user && <Link to="/?mine=yes" aria-current={mine ? 'page' : undefined}>My posts</Link>}
            {Object.entries(topics).map(([id, label]) => <Link key={id} to={`/?topic=${id}`} aria-current={topic === id ? 'page' : undefined}>{label}</Link>)}
          </nav>}
          {user ? <Feed key={mine ? 'mine' : topic} topic={topic} mine={mine} /> : <CommunityPreview topic={topic} />}
        </section>
        <aside className="community-stack">
          <div className="jr-card community-rules">
            <ShieldCheck size={24} aria-hidden="true" />
            <h2>Before you post</h2>
            <p>Discussions are public. Use a nickname and leave out names, contact details, case numbers and anything that could identify someone.</p>
            <p>Share general experiences respectfully. Report harassment, spam or exposed personal information.</p>
          </div>
          <div className="jr-card">
            <BookOpen size={23} aria-hidden="true" />
            <h2>Looking for legal information?</h2>
            <div className="community-links">
              <Link className="jr-text-link" to="/categories">Browse Jamaican legal guides</Link>
              <Link className="jr-text-link" to="/directory">Find official legal resources</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function NewDiscussion() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [id] = useState(() => crypto.randomUUID());

  async function publish(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const post = await communityCall('publish', {
        p_id: id, p_topic: fields.get('topic'), p_alias: fields.get('alias') || 'Community member',
        p_title: fields.get('title').trim(), p_body: fields.get('body').trim(),
        p_open: fields.has('open'), p_confirm: fields.has('confirmed'),
      });
      navigate(`/discussion/${post}`, { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="jr-width community-page community-narrow">
      <Link className="jr-back" to="/"><ArrowLeft size={17} aria-hidden="true" /> Discussions</Link>
      <header className="jr-page-header"><h1>Start a discussion</h1><p>Describe what happened and what you’d like others to help you understand.</p></header>
      {error && <p role="alert" className="jr-notice">{error}</p>}
      <form className="jr-card jr-form" onSubmit={publish}>
        <fieldset disabled={busy}>
          <div className="jr-fields">
            <label className="jr-field">Public nickname <input name="alias" maxLength={32} minLength={2} placeholder="Community member" /></label>
            <label className="jr-field" htmlFor="post-topic">Topic
              <select id="post-topic" name="topic" defaultValue="other">{Object.entries(topics).map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select>
            </label>
          </div>
          <label className="jr-field">Title<input name="title" required minLength={8} maxLength={110} placeholder="What would you like to discuss?" /></label>
          <label className="jr-field">What happened?<textarea name="body" rows={7} required minLength={20} maxLength={3000} placeholder="Share the situation in your own words. Use general descriptions to protect everyone’s privacy." /></label>
          <div className="jr-checks">
            <label><input type="checkbox" name="open" /> I’m open to receiving private requests from verified lawyers.</label>
            <label><input type="checkbox" name="confirmed" required /> I understand my post is public and have removed identifying details.</label>
          </div>
          <button className="jr-button" type="submit">{busy ? 'Publishing…' : 'Publish discussion'}</button>
        </fieldset>
      </form>
    </div>
  );
}
