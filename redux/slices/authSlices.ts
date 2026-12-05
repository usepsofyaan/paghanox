import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { SellerBusinessType } from "@/types/seller";

interface User {
  uid: string;
  email: string | null;
  namaLengkap: string | null;
  saldo: number;
  role?: "user" | "driver" | "seller" | "jasa";
  businessType?: SellerBusinessType;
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

    updateSaldo(state, action: PayloadAction<number>) {
      if (state.user) {
        state.user.saldo = action.payload;
      }
    },

    logoutUser: (state) => {
      state.user = null;
    },
  },
});
export const { setUser, logoutUser, updateSaldo } = authSlice.actions;
export default authSlice.reducer;
