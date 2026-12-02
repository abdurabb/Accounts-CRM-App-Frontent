import { useMutation } from "@tanstack/react-query";
import { apiService } from "./axios";
import { useAppDispatch } from "../redux/hooks";
import { setCredentials } from "../redux/auth/authSlice";
import type { LoginPayload, LoginResponse } from "../types/auth";

export const useLogin = () => {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      apiService.post<LoginResponse>("/auth/login", payload),
    onSuccess: (response) => {
      dispatch(setCredentials(response.data));
    },
    retry: 0,
  });
};
