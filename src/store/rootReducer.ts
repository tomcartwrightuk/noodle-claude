import { combineReducers } from '@reduxjs/toolkit';
import appReducer from '../features/app/appSlice';
import notesReducer from '../features/notes/notesSlice';
import foldersReducer from '../features/folders/foldersSlice';
import editorReducer from '../features/editor/editorSlice';
import searchReducer from '../features/search/searchSlice';
import authReducer from '../features/auth/authSlice';
import uiReducer from '../features/ui/uiSlice';
import attachmentsReducer from '../features/attachments/attachmentsSlice';

export const rootReducer = combineReducers({
  app: appReducer,
  notes: notesReducer,
  folders: foldersReducer,
  editor: editorReducer,
  search: searchReducer,
  auth: authReducer,
  ui: uiReducer,
  attachments: attachmentsReducer,
});
