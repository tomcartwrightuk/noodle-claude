import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectDeletedNotes } from '../features/notes/notesSelectors';
import { restoreNote, permanentlyDeleteNote } from '../features/notes/notesSlice';
import Header from '../components/common/Header';
import { ChevronLeftIcon, ArrowUturnLeftIcon, TrashIcon } from '../components/common/Icons';
import { extractTitle, extractPreview } from '../types/models';
import { formatRelativeDate } from '../utils/dateUtils';

export default function RecentlyDeletedScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const deletedNotes = useAppSelector(selectDeletedNotes);

  // Sort by deletion date, most recent first
  const sortedNotes = [...deletedNotes].sort((a, b) => {
    const dateA = a.deletedAt ? new Date(a.deletedAt).getTime() : 0;
    const dateB = b.deletedAt ? new Date(b.deletedAt).getTime() : 0;
    return dateB - dateA;
  });

  const handleRestore = (noteId: string) => {
    dispatch(restoreNote(noteId));
  };

  const handlePermanentDelete = (noteId: string) => {
    if (confirm('Permanently delete this note? This cannot be undone.')) {
      dispatch(permanentlyDeleteNote(noteId));
    }
  };

  const handleEmptyTrash = () => {
    if (confirm(`Permanently delete all ${deletedNotes.length} notes? This cannot be undone.`)) {
      for (const note of deletedNotes) {
        dispatch(permanentlyDeleteNote(note.id));
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header
        title="Recently Deleted"
        leftAction={
          <button
            onClick={() => navigate('/folders')}
            className="p-2 -ml-2 text-noodle-500 hover:text-noodle-600 flex items-center"
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
        }
        rightAction={
          deletedNotes.length > 0 ? (
            <button
              onClick={handleEmptyTrash}
              className="text-red-500 hover:text-red-600 text-sm font-medium"
            >
              Empty Trash
            </button>
          ) : undefined
        }
      />

      <div className="flex-1 overflow-auto">
        {deletedNotes.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <TrashIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No deleted notes</p>
            <p className="text-sm mt-2">Notes you delete will appear here for 30 days</p>
          </div>
        ) : (
          <div className="p-4 text-sm text-gray-500 bg-yellow-50 border-b border-yellow-100">
            Notes are permanently deleted after 30 days
          </div>
        )}

        <div className="divide-y divide-gray-100 bg-white">
          {sortedNotes.map(note => {
            const title = extractTitle(note.body);
            const preview = extractPreview(note.body);
            const deletedDate = note.deletedAt ? formatRelativeDate(note.deletedAt) : '';

            return (
              <div key={note.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{title}</h3>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{preview}</p>
                    <p className="mt-1 text-xs text-gray-400">Deleted {deletedDate}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleRestore(note.id)}
                      className="p-2 text-noodle-500 hover:text-noodle-600 hover:bg-noodle-50 rounded-lg"
                      aria-label="Restore note"
                    >
                      <ArrowUturnLeftIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handlePermanentDelete(note.id)}
                      className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      aria-label="Delete permanently"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
