import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "./auth/authSlice";
import ledgerReducer from "./ledger/ledgerSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  ledger: ledgerReducer,
});

export default rootReducer;
