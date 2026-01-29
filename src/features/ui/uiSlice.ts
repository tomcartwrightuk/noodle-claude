import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type ModalType = 'confirm-delete' | 'folder-picker' | 'lock-note' | 'unlock-note' | 'create-folder' | 'rename-folder' | null;

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface UIState {
  activeModal: ModalType;
  modalData: Record<string, unknown>;
  toasts: Toast[];
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  isSelectMode: boolean;
  selectedNoteIds: string[];
}

const initialState: UIState = {
  activeModal: null,
  modalData: {},
  toasts: [],
  theme: 'system',
  sidebarOpen: true,
  isSelectMode: false,
  selectedNoteIds: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openModal: (state, action: PayloadAction<{ type: ModalType; data?: Record<string, unknown> }>) => {
      state.activeModal = action.payload.type;
      state.modalData = action.payload.data || {};
    },

    closeModal: (state) => {
      state.activeModal = null;
      state.modalData = {};
    },

    addToast: (state, action: PayloadAction<Omit<Toast, 'id'>>) => {
      state.toasts.push({
        ...action.payload,
        id: crypto.randomUUID(),
      });
    },

    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },

    setTheme: (state, action: PayloadAction<UIState['theme']>) => {
      state.theme = action.payload;
    },

    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },

    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },

    enterSelectMode: (state) => {
      state.isSelectMode = true;
      state.selectedNoteIds = [];
    },

    exitSelectMode: (state) => {
      state.isSelectMode = false;
      state.selectedNoteIds = [];
    },

    toggleNoteSelection: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.selectedNoteIds.includes(id)) {
        state.selectedNoteIds = state.selectedNoteIds.filter(nid => nid !== id);
      } else {
        state.selectedNoteIds.push(id);
      }
    },

    selectAllNotes: (state, action: PayloadAction<string[]>) => {
      state.selectedNoteIds = action.payload;
    },

    clearSelection: (state) => {
      state.selectedNoteIds = [];
    },
  },
});

export const {
  openModal,
  closeModal,
  addToast,
  removeToast,
  setTheme,
  toggleSidebar,
  setSidebarOpen,
  enterSelectMode,
  exitSelectMode,
  toggleNoteSelection,
  selectAllNotes,
  clearSelection,
} = uiSlice.actions;

export default uiSlice.reducer;
