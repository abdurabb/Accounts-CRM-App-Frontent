import { configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
  type WebStorage,
} from "redux-persist";
import { setAccessToken, setUnauthorizedHandler } from "../apis/axios";
import { clearCredentials } from "./auth/authSlice";
import rootReducer from "./rootReducer";

const storage: WebStorage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) => {
    window.localStorage.setItem(key, value);
    return Promise.resolve();
  },
  removeItem: (key) => {
    window.localStorage.removeItem(key);
    return Promise.resolve();
  },
};

const persistedReducer = persistReducer(
  {
    key: "acnt",
    storage,
    whitelist: ["auth"],
  },
  rootReducer,
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

const syncAccessToken = () => {
  setAccessToken(store.getState().auth.accessToken);
};

syncAccessToken();
store.subscribe(syncAccessToken);

setUnauthorizedHandler(() => {
  store.dispatch(clearCredentials());
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
