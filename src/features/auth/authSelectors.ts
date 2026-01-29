import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

export const selectAuthState = (state: RootState) => state.auth;

export const selectIsUnlocked = createSelector(
  [selectAuthState],
  (auth) => auth.isUnlocked
);

export const selectUnlockedNoteIds = createSelector(
  [selectAuthState],
  (auth) => auth.unlockedNoteIds
);

export const selectIsNoteUnlocked = (noteId: string) => createSelector(
  [selectUnlockedNoteIds],
  (unlockedIds) => unlockedIds.includes(noteId)
);

export const selectWebauthnAvailable = createSelector(
  [selectAuthState],
  (auth) => auth.webauthnAvailable
);

export const selectHasPasscode = createSelector(
  [selectAuthState],
  (auth) => auth.passcodeHash !== null
);
