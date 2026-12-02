import axios from "axios";
import type { ApiErrorBody } from "../types/api";

export function apiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
}
