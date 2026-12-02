import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiMessage } from "../types/api";
import type { EmployeeListResponse, EmployeePayload, EmployeeResponse } from "../types/users";
import { apiService } from "./axios";

export const employeeKeys = {
  all: ["employees"] as const,
  list: (search: string, page: number) => ["employees", "list", search, page] as const,
  detail: (uuid: string) => ["employees", uuid] as const,
};

const listPath = (search: string, page: number) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: "10",
  });
  if (search) params.set("search", search);
  return `/users?${params.toString()}`;
};

export const useEmployees = (search: string, page: number) => {
  return useQuery({
    queryKey: employeeKeys.list(search, page),
    queryFn: () => apiService.get<EmployeeListResponse>(listPath(search, page)),
  });
};

export const useEmployee = (uuid: string) => {
  return useQuery({
    queryKey: employeeKeys.detail(uuid),
    queryFn: () => apiService.get<EmployeeResponse>(`/users/${uuid}`),
    enabled: Boolean(uuid),
  });
};

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeePayload) =>
      apiService.post<EmployeeResponse>("/users", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
};

export const useUpdateEmployee = (uuid: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeePayload) =>
      apiService.patch<EmployeeResponse>(`/users/${uuid}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uuid: string) => apiService.delete<ApiMessage>(`/users/${uuid}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
};
