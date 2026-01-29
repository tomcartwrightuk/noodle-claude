import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Attachment } from '../../types/models';

interface AttachmentsState {
  byId: Record<string, Attachment>;
  isLoading: boolean;
  error: string | null;
}

const initialState: AttachmentsState = {
  byId: {},
  isLoading: false,
  error: null,
};

const attachmentsSlice = createSlice({
  name: 'attachments',
  initialState,
  reducers: {
    setAttachment: (state, action: PayloadAction<Attachment>) => {
      state.byId[action.payload.id] = action.payload;
    },

    removeAttachment: (state, action: PayloadAction<string>) => {
      delete state.byId[action.payload];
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
  setAttachment,
  removeAttachment,
  setLoading,
  setError,
} = attachmentsSlice.actions;

export default attachmentsSlice.reducer;
