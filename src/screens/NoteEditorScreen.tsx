import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectNoteById } from '../features/notes/notesSelectors';
import { setActiveNote, saveNote, closeEditor } from '../features/editor/editorSlice';
import { deleteNote } from '../features/notes/notesSlice';
import { selectIsNoteUnlocked } from '../features/auth/authSelectors';
import Header from '../components/common/Header';
import NoteEditor from '../components/editor/NoteEditor';
import LockedNoteView from '../components/notes/LockedNoteView';
import { ChevronLeftIcon, EllipsisVerticalIcon } from '../components/common/Icons';
import type { ContentBlock } from '../types/models';

export default function NoteEditorScreen() {
  const { noteId, folderId } = useParams<{ noteId: string; folderId?: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const note = useAppSelector(selectNoteById(noteId || ''));
  const isUnlocked = useAppSelector(selectIsNoteUnlocked(noteId || ''));

  useEffect(() => {
    if (noteId) {
      dispatch(setActiveNote(noteId));
    }
    return () => {
      dispatch(closeEditor());
    };
  }, [noteId, dispatch]);

  const handleBack = useCallback(() => {
    if (folderId) {
      navigate(`/folders/${folderId}`);
    } else {
      navigate('/folders');
    }
  }, [folderId, navigate]);

  const handleSave = useCallback((body: ContentBlock[]) => {
    if (noteId) {
      dispatch(saveNote({ id: noteId, body }));
    }
  }, [noteId, dispatch]);

  const handleDelete = useCallback(() => {
    if (noteId && confirm('Move this note to Recently Deleted?')) {
      dispatch(deleteNote(noteId));
      handleBack();
    }
  }, [noteId, dispatch, handleBack]);

  if (!note) {
    return (
      <div className="flex flex-col h-screen bg-gray-50">
        <Header
          title="Note"
          leftAction={
            <button
              onClick={handleBack}
              className="p-2 -ml-2 text-noodle-500 hover:text-noodle-600 flex items-center"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </button>
          }
        />
        <div className="flex-1 flex items-center justify-center text-gray-500">
          Note not found
        </div>
      </div>
    );
  }

  // Show locked view if note is locked and not unlocked
  if (note.isLocked && !isUnlocked) {
    return (
      <div className="flex flex-col h-screen bg-gray-50">
        <Header
          title="Locked Note"
          leftAction={
            <button
              onClick={handleBack}
              className="p-2 -ml-2 text-noodle-500 hover:text-noodle-600 flex items-center"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </button>
          }
        />
        <LockedNoteView noteId={note.id} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <Header
        title=""
        leftAction={
          <button
            onClick={handleBack}
            className="p-2 -ml-2 text-noodle-500 hover:text-noodle-600 flex items-center"
          >
            <ChevronLeftIcon className="w-6 h-6" />
            <span className="text-base">Notes</span>
          </button>
        }
        rightAction={
          <button
            onClick={handleDelete}
            className="p-2 -mr-2 text-gray-500 hover:text-gray-700"
            aria-label="More options"
          >
            <EllipsisVerticalIcon className="w-6 h-6" />
          </button>
        }
      />

      <NoteEditor
        note={note}
        onSave={handleSave}
      />
    </div>
  );
}
