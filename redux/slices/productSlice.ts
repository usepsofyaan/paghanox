import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { Product, ProductCategory, ProductsState } from "../../types/jasa.types";

const initialState: ProductsState = {
  items: [],
  loading: false,
  error: null,
  activeCategory: "Kebersihan",
  allowedCategories: ["Kebersihan"],
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.items = action.payload;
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
    setActiveCategory: (state, action: PayloadAction<ProductCategory>) => {
      state.activeCategory = action.payload;
      state.loading = true;
      state.error = null;
    },
    setAllowedCategories: (state, action: PayloadAction<ProductCategory[]>) => {
      state.allowedCategories = action.payload;
      // Set active category ke kategori pertama yang allowed
      if (action.payload.length > 0 && !action.payload.includes(state.activeCategory)) {
        state.activeCategory = action.payload[0];
      }
    },
  },
});

export const { setProducts, setLoading, setError, setActiveCategory, setAllowedCategories } = productSlice.actions;
export default productSlice.reducer;
