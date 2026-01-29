import { useState, useRef, useEffect } from 'react';
import { useAppSelector } from '../../store/hooks';
import { selectAllTags } from '../../features/notes/notesSelectors';

interface TagInputProps {
  onSelectTag: (tag: string) => void;
  currentWord: string;
  position: { top: number; left: number };
}

export default function TagInput({ onSelectTag, currentWord, position }: TagInputProps) {
  const allTags = useAppSelector(selectAllTags);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Filter tags based on current input
  const searchTerm = currentWord.slice(1).toLowerCase(); // Remove # prefix
  const suggestions = allTags
    .filter(({ tag }) => tag.toLowerCase().startsWith(searchTerm))
    .slice(0, 5);

  // Reset selection when suggestions change
  useEffect(() => {
    setSelectedIndex(0);
  }, [currentWord]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (suggestions.length === 0) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((i) => Math.min(i + 1, suggestions.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((i) => Math.max(i - 1, 0));
          break;
        case 'Enter':
        case 'Tab':
          e.preventDefault();
          if (suggestions[selectedIndex]) {
            onSelectTag(suggestions[selectedIndex].tag);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onSelectTag(''); // Close without selecting
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [suggestions, selectedIndex, onSelectTag]);

  if (suggestions.length === 0 && searchTerm.length === 0) {
    return null;
  }

  return (
    <div
      ref={listRef}
      className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden min-w-[200px]"
      style={{ top: position.top + 24, left: position.left }}
    >
      {suggestions.length > 0 ? (
        <div className="py-1">
          {suggestions.map(({ tag, count }, index) => (
            <button
              key={tag}
              onClick={() => onSelectTag(tag)}
              className={`w-full px-3 py-2 text-left flex items-center justify-between ${
                index === selectedIndex ? 'bg-noodle-50' : 'hover:bg-gray-50'
              }`}
            >
              <span>
                <span className="text-noodle-500">#</span>
                {tag}
              </span>
              <span className="text-xs text-gray-400">{count} notes</span>
            </button>
          ))}
        </div>
      ) : searchTerm.length > 0 ? (
        <div className="p-3 text-sm text-gray-500">
          Press Enter to create <span className="text-noodle-500">#{searchTerm}</span>
        </div>
      ) : null}
    </div>
  );
}
