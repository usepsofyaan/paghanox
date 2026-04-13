import { createSlice, PayloadAction } from "@reduxjs/toolkit";
interface User {
  uid: string;
  email: string | null;
}
interface AuthState {
  user: User | null;
  loading: boolean;
  resetPhone: string | null;
  resetVerificationId: string | null;
  resetUserId: string | null;
  isResettingPassword: boolean;
  resetError: string | null;
}
const initialState: AuthState = { user: null, loading: true, resetPhone: null, resetVerificationId: null, resetUserId: null, isResettingPassword: false, resetError: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.loading = false;
    },
    setResetPhone: (state, action: PayloadAction<string>) => {
      state.resetPhone = action.payload;
    },
    setResetVerificationId: (state, action: PayloadAction<string>) => {
      state.resetVerificationId = action.payload;
    },
    setResetUserId: (state, action: PayloadAction<string>) => {
      state.resetUserId = action.payload;
    },
    setResettingPassword: (state, action: PayloadAction<boolean>) => {
      state.isResettingPassword = action.payload;
    },
    setResetError: (state, action: PayloadAction<string | null>) => {
      state.resetError = action.payload;
    },
    clearResetState: (state) => {
      state.resetPhone = null;
      state.resetVerificationId = null;
      state.resetUserId = null;
      state.isResettingPassword = false;
      state.resetError = null;
    },
    logoutUser: (state) => {
      state.user = null;
    },
  },
});

export const { setUser, logoutUser, setResetPhone, setResetVerificationId, setResetUserId, setResettingPassword, setResetError, clearResetState } = authSlice.actions;
export default authSlice.reducer;
