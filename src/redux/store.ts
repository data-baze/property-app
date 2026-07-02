import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api-slice/config";
import propertyReducer from "./slices/propertySlice";
import uiReducer from "./slices/uiSlice";

export const createStore = () =>
  configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      property: propertyReducer,
      ui: uiReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });

export const store = createStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
