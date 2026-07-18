// store/slices/sellerSlice.ts  ATAU  store/sellerSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SellerState {
  namaToko: string;
}

const initialState: SellerState = {
  namaToko: "",
};

const sellerSlice = createSlice({
  name: "seller",
  initialState,
  reducers: {
    setNamaToko(state, action: PayloadAction<string>) {
      state.namaToko = action.payload;
    },
    clearSeller(state) {
      state.namaToko = "";
    },
  },
});

export const { setNamaToko, clearSeller } = sellerSlice.actions;
export default sellerSlice.reducer;
