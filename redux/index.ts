import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlices";
import sellerReducer from "./slices/sellerSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    seller: sellerReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
