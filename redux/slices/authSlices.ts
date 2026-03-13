import { createSlice, PayloadAction } from "@reduxjs/toolkit";
interface User {
  uid: string;
  email: string | null;
  namaLengkap: string | null;
}
interface AuthState {
  user: User | null;
  loading: boolean;
}
const initialState: AuthState = { user: null, loading: true };
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.loading = false;
    },
    logoutUser: (state) => {
      state.user = null;
    },
  },
});
export const { setUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;
