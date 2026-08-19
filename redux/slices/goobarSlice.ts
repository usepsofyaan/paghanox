import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ItemDetailState {
  itemName: string;
  itemWeight: string;
  packageName: string;
}

const initialState: ItemDetailState = {
  itemName: "",
  itemWeight: "",
  packageName: "",
};

const goobarSlice = createSlice({
  name: "goobar",
  initialState,
  reducers: {
    setItemDetail(
      state,
      action: PayloadAction<{
        itemName: string;
        itemWeight: string;
        packageName: string;
      }>
    ) {
      state.itemName = action.payload.itemName;
      state.itemWeight = action.payload.itemWeight;
      state.packageName = action.payload.packageName;
    },

    clearItemDetail(state) {
      state.itemName = "";
      state.itemWeight = "";
      state.packageName = "";
    },
  },
});

export const { setItemDetail, clearItemDetail } = goobarSlice.actions;

// Selectors
export const selectItemDetail = (state: { goobar: ItemDetailState }) => state.goobar;

export default goobarSlice.reducer;
