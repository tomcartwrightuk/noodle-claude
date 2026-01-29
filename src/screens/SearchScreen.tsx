import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectResults, selectIsSearching, selectRecentSearches } from '../features/search/searchSelectors';
import { selectNoteById } from '../features/notes/notesSelectors';
import { search, clearResults } from '../features/search/searchSlice';
import Header from '../components/common/Header';
import { ChevronLeftIcon, MagnifyingGlassIcon, XMarkIcon } from '../components/common/Icons';
import { extractTitle, extractPreview } from '../types/models';

export default function SearchScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [query, setQuery] = useState('');
  const results = useAppSelector(selectResults);
  const isSearching = useAppSelector(selectIsSearching);
  const recentSearches = useAppSelector(selectRecentSearches);

  const handleSearch = useCallback((q: string) => {
    setQuery(q);
    if (q.trim()) {
      dispatch(search(q));
    } else {
      dispatch(clearResults());
    }
  }, [dispatch]);

  const handleClear = useCallback(() => {
    setQuery('');
    dispatch(clearResults());
  }, [dispatch]);

  const handleNoteClick = (noteId: string) => {
    navigate(`/notes/${noteId}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header
        title=""
        leftAction={
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 text-noodle-500 hover:text-noodle-600"
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
        }
      />

      {/* Search Input */}
      <div className="px-4 py-2 bg-white border-b border-gray-100">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-10 pr-10 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-noodle-500"
            autoFocus
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {isSearching && (
          <div className="p-4 text-center text-gray-500">
            Searching...
          </div>
        )}

        {!isSearching && query && results.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No results found for "{query}"
          </div>
        )}

        {!query && recentSearches.length > 0 && (
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Recent Searches
            </h3>
            <div className="space-y-2">
              {recentSearches.map((recentQuery, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(recentQuery)}
                  className="block w-full text-left px-3 py-2 bg-white rounded-lg hover:bg-gray-50"
                >
                  {recentQuery}
                </button>
              ))}
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="divide-y divide-gray-100 bg-white">
            {results.map(result => (
              <SearchResultItem
                key={result.noteId}
                noteId={result.noteId}
                matches={result.matches}
                onClick={() => handleNoteClick(result.noteId)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SearchResultItem({
  noteId,
  matches,
  onClick,
}: {
  noteId: string;
  matches: { field: string; snippet: string }[];
  onClick: () => void;
}) {
  const note = useAppSelector(selectNoteById(noteId));

  if (!note) return null;

  const title = extractTitle(note.body);
  const snippet = matches[0]?.snippet || extractPreview(note.body);

  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 hover:bg-gray-50"
    >
      <h3 className="font-medium text-gray-900 truncate">{title}</h3>
      <p className="mt-1 text-sm text-gray-500 line-clamp-2">{snippet}</p>
    </button>
  );
}
