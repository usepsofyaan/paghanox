import { configureStore } from "@reduxjs/toolkit";
import locationReducer from "../features/location/store/location.slice";
import authReducer from "./slices/authSlices";
import cartReducer from "./slices/cartSlices";
import sellerReducer from "./slices/sellerSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    location: locationReducer,
    seller: sellerReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
