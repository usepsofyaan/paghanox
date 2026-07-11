import { RootState } from "../../../redux/index";

export const selectPickupLocation = (state: RootState) => state.location.pickup;

export const selectDestinationLocation = (state: RootState) => state.location.destination;
