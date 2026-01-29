import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface AppState {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AppState = {
  isInitialized: false,
  isLoading: true,
  error: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    initializeApp: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    initializeAppSuccess: (state) => {
      state.isInitialized = true;
      state.isLoading = false;
    },
    initializeAppFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  initializeApp,
  initializeAppSuccess,
  initializeAppFailure,
  setLoading,
  setError,
} = appSlice.actions;

export default appSlice.reducer;
