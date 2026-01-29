import { call, takeEvery, select } from 'redux-saga/effects';
import {
  createFolder,
  updateFolder,
  deleteFolder,
  reorderFolders,
} from './foldersSlice';
import { db } from '../../services/persistence/database';
import type { Folder } from '../../types/models';
import type { RootState } from '../../store';
import type { PayloadAction } from '@reduxjs/toolkit';

function* persistFolder(action: PayloadAction<Folder>) {
  try {
    yield call([db.folders, 'put'], action.payload);
  } catch (error) {
    console.error('Failed to persist folder:', error);
  }
}

function* persistFolderUpdate(action: PayloadAction<{ id: string; changes: Partial<Folder> }>) {
  try {
    const state: RootState = yield select();
    const folder = state.folders.byId[action.payload.id];
    if (folder) {
      yield call([db.folders, 'put'], folder);
    }
  } catch (error) {
    console.error('Failed to persist folder update:', error);
  }
}

function* handleFolderDelete(action: PayloadAction<string>) {
  try {
    yield call([db.folders, 'delete'], action.payload);
  } catch (error) {
    console.error('Failed to delete folder:', error);
  }
}

function* handleReorderFolders(action: PayloadAction<string[]>) {
  try {
    const state: RootState = yield select();
    for (const id of action.payload) {
      const folder = state.folders.byId[id];
      if (folder) {
        yield call([db.folders, 'put'], folder);
      }
    }
  } catch (error) {
    console.error('Failed to persist folder reorder:', error);
  }
}

export function* foldersSaga() {
  yield takeEvery(createFolder.type, persistFolder);
  yield takeEvery(updateFolder.type, persistFolderUpdate);
  yield takeEvery(deleteFolder.type, handleFolderDelete);
  yield takeEvery(reorderFolders.type, handleReorderFolders);
}
