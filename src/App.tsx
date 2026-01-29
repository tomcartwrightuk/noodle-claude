import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { initializeApp } from './features/app/appSlice';
import FoldersScreen from './screens/FoldersScreen';
import NotesListScreen from './screens/NotesListScreen';
import NoteEditorScreen from './screens/NoteEditorScreen';
import SearchScreen from './screens/SearchScreen';
import RecentlyDeletedScreen from './screens/RecentlyDeletedScreen';
import ToastContainer from './components/common/Toast';

function App() {
  const dispatch = useAppDispatch();
  const isInitialized = useAppSelector((state) => state.app.isInitialized);
  const isLoading = useAppSelector((state) => state.app.isLoading);

  useEffect(() => {
    dispatch(initializeApp());
  }, [dispatch]);

  if (isLoading && !isInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<Navigate to="/folders" replace />} />
        <Route path="/folders" element={<FoldersScreen />} />
        <Route path="/folders/:folderId" element={<NotesListScreen />} />
        <Route path="/folders/:folderId/notes/:noteId" element={<NoteEditorScreen />} />
        <Route path="/notes/:noteId" element={<NoteEditorScreen />} />
        <Route path="/search" element={<SearchScreen />} />
        <Route path="/recently-deleted" element={<RecentlyDeletedScreen />} />
      </Routes>
      <ToastContainer />
    </div>
  );
}

export default App;
