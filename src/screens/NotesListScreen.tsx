import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectNotesByFolderSorted } from '../features/notes/notesSelectors';
import { selectFolderById } from '../features/folders/foldersSelectors';
import { createNote as createNoteAction } from '../features/notes/notesSlice';
import { createNote } from '../types/models';
import Header from '../components/common/Header';
import NoteListItem from '../components/notes/NoteListItem';
import EmptyState from '../components/common/EmptyState';
import { PlusIcon, ChevronLeftIcon } from '../components/common/Icons';

export default function NotesListScreen() {
  const { folderId } = useParams<{ folderId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const folder = useAppSelector(selectFolderById(folderId || ''));
  const notes = useAppSelector(selectNotesByFolderSorted(
    folderId === 'all-notes' ? 'all-notes' : folderId || null
  ));

  const folderName = folderId === 'all-notes' ? 'All Notes' : folder?.name || 'Notes';

  const handleCreateNote = () => {
    const newNote = createNote(folderId === 'all-notes' ? null : folderId || null);
    dispatch(createNoteAction(newNote));
    navigate(`/folders/${folderId}/notes/${newNote.id}`);
  };

  const handleNoteClick = (noteId: string) => {
    navigate(`/folders/${folderId}/notes/${noteId}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header
        title={folderName}
        leftAction={
          <button
            onClick={() => navigate('/folders')}
            className="p-2 -ml-2 text-noodle-500 hover:text-noodle-600 flex items-center"
          >
            <ChevronLeftIcon className="w-6 h-6" />
            <span className="sr-only">Back</span>
          </button>
        }
        rightAction={
          <button
            onClick={handleCreateNote}
            className="p-2 -mr-2 text-noodle-500 hover:text-noodle-600"
            aria-label="Create note"
          >
            <PlusIcon className="w-6 h-6" />
          </button>
        }
      />

      <div className="flex-1 overflow-auto">
        {notes.length === 0 ? (
          <EmptyState
            title="No Notes"
            description="Tap the + button to create your first note"
            action={
              <button
                onClick={handleCreateNote}
                className="mt-4 px-4 py-2 bg-noodle-500 text-white rounded-lg hover:bg-noodle-600"
              >
                Create Note
              </button>
            }
          />
        ) : (
          <div className="divide-y divide-gray-100 bg-white">
            {notes.map(note => (
              <NoteListItem
                key={note.id}
                note={note}
                onClick={() => handleNoteClick(note.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
