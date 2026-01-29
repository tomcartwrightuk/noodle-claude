import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { selectAllTags } from '../../features/notes/notesSelectors';

interface TagBrowserProps {
  onSelectTag?: (tag: string) => void;
}

export default function TagBrowser({ onSelectTag }: TagBrowserProps) {
  const navigate = useNavigate();
  const tags = useAppSelector(selectAllTags);

  const handleTagClick = (tag: string) => {
    if (onSelectTag) {
      onSelectTag(tag);
    } else {
      navigate(`/search?tag=${encodeURIComponent(tag)}`);
    }
  };

  if (tags.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>No tags yet</p>
        <p className="text-sm mt-1">Use #hashtags in your notes to create tags</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Tags
      </h3>
      <div className="flex flex-wrap gap-2">
        {tags.map(({ tag, count }) => (
          <button
            key={tag}
            onClick={() => handleTagClick(tag)}
            className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-sm"
          >
            <span className="text-noodle-500">#</span>
            <span>{tag}</span>
            <span className="text-gray-400 text-xs ml-1">{count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
