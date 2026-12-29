import axios from "axios";
import type { ApiErrorBody } from "../types/api";

export function apiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const detail = error.response?.data?.errors?.find((item) => item.message)?.message;
    return detail || error.response?.data?.message || fallback;
  }
  return fallback;
}
