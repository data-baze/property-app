import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Role } from "@/types";

interface PropertyState {
  activePropertyId: string | null;
  activePropertyName: string | null;
  activeRole: Role | null;
}

const initialState: PropertyState = {
  activePropertyId: null,
  activePropertyName: null,
  activeRole: null,
};

const propertySlice = createSlice({
  name: "property",
  initialState,
  reducers: {
    setActiveProperty(
      state,
      action: PayloadAction<{ id: string; name: string }>
    ) {
      state.activePropertyId = action.payload.id;
      state.activePropertyName = action.payload.name;
      state.activeRole = null;
    },
    setActiveRole(state, action: PayloadAction<Role>) {
      state.activeRole = action.payload;
    },
    clearActiveRole(state) {
      state.activeRole = null;
    },
    clearActiveProperty(state) {
      state.activePropertyId = null;
      state.activePropertyName = null;
      state.activeRole = null;
    },
  },
});

export const { setActiveProperty, setActiveRole, clearActiveRole, clearActiveProperty } =
  propertySlice.actions;
export default propertySlice.reducer;
