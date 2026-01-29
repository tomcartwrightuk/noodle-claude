import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

export const selectFoldersState = (state: RootState) => state.folders;

export const selectAllFolders = createSelector(
  [selectFoldersState],
  (folders) => folders.allIds.map(id => folders.byId[id]).filter(Boolean)
);

export const selectFolderById = (id: string) => createSelector(
  [selectFoldersState],
  (folders) => folders.byId[id]
);

export const selectRootFolders = createSelector(
  [selectAllFolders],
  (folders) => folders
    .filter(folder => !folder.parentFolderId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
);

export const selectChildFolders = (parentId: string) => createSelector(
  [selectAllFolders],
  (folders) => folders
    .filter(folder => folder.parentFolderId === parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
);

export const selectSmartFolders = createSelector(
  [selectFoldersState],
  (folders) => folders.smartFolders
);

export const selectFoldersCount = createSelector(
  [selectAllFolders],
  (folders) => folders.length
);
