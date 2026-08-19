import { configureStore } from "@reduxjs/toolkit";
import locationReducer from "../features/location/store/location.slice";
import authReducer from "./slices/authSlices";
import cartReducer from "./slices/cartSlices";
import goobarReducer from "./slices/goobarSlice";
import sellerReducer from "./slices/sellerSlice";
import notificationReducer from "./slices/notificationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    goobar: goobarReducer,
    location: locationReducer,
    seller: sellerReducer,
    notifications: notificationReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
