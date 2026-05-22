import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { CategoriesState, ProductCategory } from "../../types/jasa.types";

const initialState: CategoriesState = {
  byGroup: {},
  loading: false,
  error: null,
};

const categoriesSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    setCategoriesForGroup: (state, action: PayloadAction<{ group: string; categories: ProductCategory[] }>) => {
      state.byGroup[action.payload.group] = action.payload.categories;
      state.loading = false;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const { setCategoriesForGroup, setLoading, setError } = categoriesSlice.actions;
export default categoriesSlice.reducer;
