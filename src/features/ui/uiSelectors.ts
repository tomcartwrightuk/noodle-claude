import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

export const selectUIState = (state: RootState) => state.ui;

export const selectActiveModal = createSelector(
  [selectUIState],
  (ui) => ui.activeModal
);

export const selectModalData = createSelector(
  [selectUIState],
  (ui) => ui.modalData
);

export const selectToasts = createSelector(
  [selectUIState],
  (ui) => ui.toasts
);

export const selectTheme = createSelector(
  [selectUIState],
  (ui) => ui.theme
);

export const selectSidebarOpen = createSelector(
  [selectUIState],
  (ui) => ui.sidebarOpen
);

export const selectIsSelectMode = createSelector(
  [selectUIState],
  (ui) => ui.isSelectMode
);

export const selectSelectedNoteIds = createSelector(
  [selectUIState],
  (ui) => ui.selectedNoteIds
);

export const selectSelectedCount = createSelector(
  [selectSelectedNoteIds],
  (ids) => ids.length
);
