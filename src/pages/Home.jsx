import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, FolderOpen, Plus, Scale, Search } from 'lucide-react';
import { useAuth } from '../context/AuthProvider';
import { formatMatterDate, matterCategories, matterStatuses } from '../features/matters/matterFields';
import { listMatters } from '../features/matters/mattersApi';

function MatterList({ userId }) {
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  function goToPage(nextPage) {
    setResult(null);
    setPage(nextPage);
  }

  useEffect(() => {
    const controller = new AbortController();
    listMatters(userId, page, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setResult(data); },
      () => { if (!controller.signal.aborted) setResult({ failed: true }); },
    );
    return () => controller.abort();
  }, [userId, page, attempt]);

  if (!result) return <p role="status" className="jr-card">Loading your matters…</p>;
  if (result.failed) {
    return (
      <div className="jr-card">
        <p role="alert">Your matters could not be loaded.</p>
        <button type="button" className="jr-button jr-button--outline" onClick={() => { setResult(null); setAttempt((value) => value + 1); }}>Try again</button>
      </div>
    );
  }

  if (page === 0 && !result.matters.length) {
    return (
      <div className="jr-card jr-empty">
        <FolderOpen size={28} aria-hidden="true" />
        <h3>No matters yet</h3>
        <p>Start with a short name and what happened. You can add more details when you’re ready.</p>
        <Link className="jr-text-link" to="/matters/new">Create your first matter <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    );
  }

  return (
    <>
      {result.matters.length ? (
        <ul className="jr-matter-list">
          {result.matters.map((matter) => (
            <li key={matter.id}>
              <Link className="jr-card jr-matter-row" to={`/matters/${matter.id}`}>
                <div>
                  <h3>{matter.title}</h3>
                  <p>{matterCategories[matter.category]}{matter.deadline && ` · Recorded date ${formatMatterDate(matter.deadline)}`}</p>
                </div>
                <div className="jr-row-end">
                  {matter.time_sensitive && matter.status === 'open' && <span className="jr-tag jr-tag--gold">Time-sensitive</span>}
                  <span className="jr-tag">{matterStatuses[matter.status]}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p>No matters on this page.</p>}
      {(page > 0 || result.hasMore) && (
        <nav className="jr-actions jr-pagination" aria-label="Matter pages">
          <button type="button" className="jr-button jr-button--outline" disabled={page === 0} onClick={() => goToPage(page - 1)}>Previous</button>
          <span>Page {page + 1}</span>
          <button type="button" className="jr-button jr-button--outline" disabled={!result.hasMore} onClick={() => goToPage(page + 1)}>Next</button>
        </nav>
      )}
    </>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  function searchTopics(event) {
    event.preventDefault();
    if (search.trim()) navigate(`/categories?q=${encodeURIComponent(search.trim())}`);
  }

  return (
    <div className="jr-width jr-workspace">
      <section className="jr-dashboard-hero">
        <p className="jr-kicker">My workspace</p>
        <h1>What happened?</h1>
        <p>Start with what you know. Save the facts, dates and documents you want to discuss.</p>
        <Link className="jr-button" to="/matters/new"><Plus size={19} aria-hidden="true" /> Start a matter</Link>
      </section>
      <div className="jr-dashboard-grid">
        <section aria-labelledby="matters-heading">
          <div className="jr-section-heading">
            <h2 id="matters-heading">My matters</h2>
          </div>
          <MatterList key={user.id} userId={user.id} />
        </section>
        <aside className="jr-workspace-side">
          <section className="jr-card">
            <BookOpen size={23} aria-hidden="true" />
            <h2>Explore legal topics</h2>
            <form onSubmit={searchTopics} className="jr-topic-search">
              <input aria-label="Search legal topics" placeholder="e.g. Rent, wages, custody" value={search} onChange={(event) => setSearch(event.target.value)} required />
              <button type="submit" aria-label="Search"><Search size={19} aria-hidden="true" /></button>
            </form>
            <Link className="jr-text-link" to="/categories">Browse the library <ArrowRight size={16} aria-hidden="true" /></Link>
          </section>
          <section className="jr-card">
            <Scale size={23} aria-hidden="true" />
            <h2>Speak with a professional</h2>
            <p>Verify a lawyer’s practising status, contact legal aid or find court forms.</p>
            <Link className="jr-text-link" to="/directory">Find legal help <ArrowRight size={16} aria-hidden="true" /></Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
