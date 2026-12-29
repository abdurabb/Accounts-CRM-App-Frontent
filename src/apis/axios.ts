import axios, { type AxiosRequestConfig } from "axios";
import type { ApiErrorBody } from "../types/api";

const customNavigate = (path: string) => {
  window.location.href = path;
};

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!BASE_URL) {
  throw new Error("Set VITE_API_BASE_URL in .env. Copy .env.example to get started.");
}

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const sessionCodes = new Set(["TOKEN_EXPIRED", "INVALID_TOKEN", "TOKEN_NOT_FOUND"]);

const handleApiError = (error: unknown) => {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    console.error("Error:", error);
    return;
  }

  if (error.response) {
    const data = error.response.data;
    console.error("Data:", data?.error);
    console.error("Status:", error.response.status);
    console.error("Headers:", error.response.headers);

    const sessionEnded =
      (data?.code && sessionCodes.has(data.code)) || data?.message === "Access token expired";

    if (sessionEnded) {
      onUnauthorized();
      customNavigate("/login");
      return;
    }

    console.error(data?.message);
  } else if (error.request) {
    console.error("Request:", error.request);
  } else {
    console.error("Error:", error.message);
  }
  console.error("Config:", error.config);
};

let accessToken: string | null = null;
let onUnauthorized = () => {};

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

const getAuthToken = () => accessToken;

const authConfig = (token: string): AxiosRequestConfig => ({
  headers: { Authorization: `Bearer ${token}`, country: "india" },
});

export const apiService = {
  async get<T = unknown>(endpoint: string) {
    const token = getAuthToken();
    try {
      const response = await api.get<T>(endpoint, token ? authConfig(token) : undefined);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async post<T = unknown>(endpoint: string, data: unknown = {}) {
    try {
      const token = getAuthToken();
      const response = await api.post<T>(endpoint, data, token ? authConfig(token) : {});
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async patch<T = unknown>(endpoint: string, data: unknown = {}) {
    try {
      const token = getAuthToken();
      const response = await api.patch<T>(endpoint, data, token ? authConfig(token) : {});
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async delete<T = unknown>(endpoint: string, data?: unknown) {
    try {
      const token = getAuthToken();
      const config: AxiosRequestConfig = token ? { ...authConfig(token) } : {};
      if (data !== undefined) config.data = data;
      const response = await api.delete<T>(
        endpoint,
        token || data !== undefined ? config : undefined,
      );
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};

export default api;
