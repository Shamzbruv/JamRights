import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, FolderPlus, Scale } from 'lucide-react';
import { readLegalGuide, useLibraryRequest } from '../features/library/legalLibrary';

function safeSource(url) {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

export default function IssueDetail() {
  const { id } = useParams();
  const { data: guide, loading, failed, retry } = useLibraryRequest(readLegalGuide, id);

  return (
    <div className="jr-width jr-workspace">
      <Link className="jr-back" to={guide ? `/categories?type=${encodeURIComponent(guide.legal_categories.slug)}` : '/categories'}><ArrowLeft size={17} aria-hidden="true" /> Legal guides</Link>
      {loading && <p role="status" className="jr-card">Loading guide…</p>}
      {failed && <section className="jr-card"><h1>Guide unavailable</h1><p role="alert">The guide couldn’t load.</p><button className="jr-button jr-button--outline" onClick={retry}>Try again</button></section>}
      {!loading && !failed && !guide && <h1 className="jr-page-header">Guide unavailable</h1>}
      {guide && <Guide guide={guide} />}
    </div>
  );
}

function Guide({ guide }) {
  const chunks = guide.legal_chunks;
  const opening = chunks.find((item) => item.chunk_type === 'overview');
  const bullets = chunks.filter((item) => item.chunk_type === 'bullet');
  const questions = chunks.filter((item) => item.chunk_type === 'faq_q' && item.answer);
  const links = chunks.filter((item) => item.chunk_type === 'resource' && safeSource(item.source_url));

  return (
    <>
      <header className="jr-page-header"><p className="jr-kicker">{guide.legal_categories.title}</p><h1>{guide.title}</h1><p>{guide.summary}</p></header>
      <div className="jr-editor">
        <article className="jr-card jr-article">
          {guide.is_urgent && <p className="jr-notice">If you have a notice or a hearing date, confirm your next steps with the issuing office or a Jamaican attorney.</p>}
          <h2>Overview</h2>
          {opening && <p>{opening.content}</p>}
          {bullets.length > 0 && <ul>{bullets.map((item) => <li key={item.position}>{item.content}</li>)}</ul>}
          {questions.length > 0 && <><h2>Common questions</h2>{questions.map((item) => <details key={item.position}><summary>{item.content}</summary><p>{item.answer}</p></details>)}</>}
          {links.length > 0 && <><h2>Resources</h2>{links.map((item) => <a className="jr-text-link" key={item.position} href={item.source_url}>{item.title || item.content} <ArrowUpRight size={16} aria-hidden="true" /></a>)}</>}
        </article>
        <aside className="jr-workspace-side">
          <div className="jr-card"><FolderPlus size={25} aria-hidden="true" /><h2>Organize your notes</h2><p>Record your facts and dates in one place.</p><Link className="jr-button" to="/matters/new">Start a matter</Link></div>
          <div className="jr-card"><Scale size={25} aria-hidden="true" /><h2>Get advice on your situation</h2><Link className="jr-text-link" to="/directory">Find legal help</Link></div>
        </aside>
      </div>
    </>
  );
}
