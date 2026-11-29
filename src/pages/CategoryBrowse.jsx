import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpenText } from 'lucide-react';
import LibrarySearch from '../features/library/LibrarySearch';
import { findTopics, requestTopics, topicStyles, useLibraryRequest } from '../features/library/legalLibrary';

export default function CategoryBrowse() {
  const [params] = useSearchParams();
  const category = params.get('type');
  const query = params.get('q') ?? '';
  const { data, loading, failed, retry } = useLibraryRequest(requestTopics);
  const topics = findTopics(data ?? [], category, query);

  return (
    <div className="jr-width jr-workspace">
      <header className="jr-page-header">
        <h1>Legal guides</h1>
        <p>Browse general information for common legal issues in Jamaica.</p>
      </header>
      <LibrarySearch key={query} initialQuery={query} expanded />
      {data && (
        <nav className="jr-filter-list" aria-label="Filter legal guides">
          <Link to="/categories" aria-current={!category && !query ? 'page' : undefined}>All topics</Link>
          {data.map((topic) => (
            <Link key={topic.id} to={`/categories?type=${encodeURIComponent(topic.slug)}`} aria-current={category === topic.slug || category === topic.id ? 'page' : undefined}>
              {topicStyles[topic.slug]?.label ?? topic.title}
            </Link>
          ))}
        </nav>
      )}
      {loading && <p className="jr-card" role="status">Loading legal guides…</p>}
      {failed && <div className="jr-card"><p role="alert">The legal library couldn’t load.</p><button className="jr-button jr-button--outline" type="button" onClick={retry}>Try again</button></div>}
      {data && query && <h2 className="jr-search-results">Results for “{query}”</h2>}
      {data && !topics.some((topic) => topic.guides.length) && <p className="jr-card">No guides match. Try a different term or <Link className="jr-text-link" to="/categories">browse all topics</Link>.</p>}
      {topics.filter((topic) => topic.guides.length).map((topic) => (
        <section className="jr-library-section" key={topic.id}>
          <h2>{topicStyles[topic.slug]?.label ?? topic.title}</h2>
          <div className="jr-resource-grid">
            {topic.guides.map((guide) => (
              <Link className="jr-card jr-guide-card" to={`/issue/${encodeURIComponent(guide.slug)}`} key={guide.id}>
                <BookOpenText size={21} aria-hidden="true" />
                <h3>{guide.title}</h3>
                <p>{guide.summary}</p>
                <span className="jr-text-link">Read guide <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
