import { configureStore } from "@reduxjs/toolkit";
import locationReducer from "../features/location/store/location.slice";
import authReducer from "./slices/authSlices";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    location: locationReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
