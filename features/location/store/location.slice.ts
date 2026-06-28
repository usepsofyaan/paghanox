import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { LocationAddress } from "../types/location.types";

interface LocationState {
  pickup: LocationAddress | null;
  destination: LocationAddress | null;
}

const initialState: LocationState = {
  pickup: null,
  destination: null,
};

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setPickupLocation(state, action: PayloadAction<LocationAddress>) {
      state.pickup = action.payload;
    },

    setDestinationLocation(state, action: PayloadAction<LocationAddress>) {
      state.destination = action.payload;
    },

    clearDestinationLocation(state) {
      state.destination = null;
    },
  },
});

export const { setPickupLocation, setDestinationLocation, clearDestinationLocation } = locationSlice.actions;

export default locationSlice.reducer;
