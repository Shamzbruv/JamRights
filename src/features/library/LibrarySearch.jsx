import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function LibrarySearch({ initialQuery = '', expanded = false }) {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    const search = query.trim();
    navigate(search ? '/categories?' + new URLSearchParams({ q: search }) : '/categories');
  }

  return (
    <form className={`jr-topic-search${expanded ? ' jr-topic-search--expanded' : ''}`} onSubmit={submit} role="search">
      <Search className="jr-search-icon" size={20} aria-hidden="true" />
      <input aria-label="Search legal guides" placeholder="Try eviction, wages or custody" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} type="search" />
      <button type="submit" aria-label="Search legal guides">Search</button>
    </form>
  );
}
