import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  isUnlocked: boolean;
  unlockedNoteIds: string[];
  webauthnAvailable: boolean;
  passcodeHash: string | null; // For passcode-based locking
}

const initialState: AuthState = {
  isUnlocked: false,
  unlockedNoteIds: [],
  webauthnAvailable: false,
  passcodeHash: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setWebauthnAvailable: (state, action: PayloadAction<boolean>) => {
      state.webauthnAvailable = action.payload;
    },

    unlockNote: (state, action: PayloadAction<string>) => {
      if (!state.unlockedNoteIds.includes(action.payload)) {
        state.unlockedNoteIds.push(action.payload);
      }
    },

    lockNote: (state, action: PayloadAction<string>) => {
      state.unlockedNoteIds = state.unlockedNoteIds.filter(id => id !== action.payload);
    },

    lockAllNotes: (state) => {
      state.unlockedNoteIds = [];
    },

    setPasscodeHash: (state, action: PayloadAction<string | null>) => {
      state.passcodeHash = action.payload;
    },

    setGlobalUnlock: (state, action: PayloadAction<boolean>) => {
      state.isUnlocked = action.payload;
    },
  },
});

export const {
  setWebauthnAvailable,
  unlockNote,
  lockNote,
  lockAllNotes,
  setPasscodeHash,
  setGlobalUnlock,
} = authSlice.actions;

export default authSlice.reducer;
