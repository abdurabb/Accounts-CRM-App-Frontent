import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AcGroupDeleteResponse,
  AcGroupListResponse,
  AcGroupPayload,
  AcGroupResponse,
  AcGrandSubGroupListResponse,
  AcGrandSubGroupPayload,
  AcGrandSubGroupResponse,
  AcSubGroupListResponse,
  AcSubGroupPayload,
  AcSubGroupResponse,
} from "../types/groups";
import { apiService } from "./axios";

export const groupKeys = {
  all: ["ac-groups"] as const,
  list: (search: string) => ["ac-groups", "list", search] as const,
  subGroups: (parentUuid: string, search = "") =>
    ["ac-groups", "sub-groups", parentUuid, search] as const,
  grandSubGroups: (parentUuid: string, search = "") =>
    ["ac-groups", "grand-sub-groups", parentUuid, search] as const,
};

const listPath = (search: string) => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  const query = params.toString();
  return query ? `/ac-groups?${query}` : "/ac-groups";
};

const childListPath = (path: string, parentUuid: string, search: string) => {
  const params = new URLSearchParams({ parentUuid });
  if (search) params.set("search", search);
  return `${path}?${params.toString()}`;
};

export const useAcGroups = (search: string) => {
  return useQuery({
    queryKey: groupKeys.list(search),
    queryFn: () => apiService.get<AcGroupListResponse>(listPath(search)),
  });
};

export const useAcSubGroups = (parentUuid: string, search: string) => {
  return useQuery({
    queryKey: groupKeys.subGroups(parentUuid, search),
    queryFn: () =>
      apiService.get<AcSubGroupListResponse>(
        childListPath("/ac-groups/sub-groups", parentUuid, search),
      ),
    enabled: Boolean(parentUuid),
  });
};

export const useAcGrandSubGroups = (parentUuid: string, search: string) => {
  return useQuery({
    queryKey: groupKeys.grandSubGroups(parentUuid, search),
    queryFn: () =>
      apiService.get<AcGrandSubGroupListResponse>(
        childListPath("/ac-groups/grand-sub-groups", parentUuid, search),
      ),
    enabled: Boolean(parentUuid),
  });
};

export const useCreateAcGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AcGroupPayload) =>
      apiService.post<AcGroupResponse>("/ac-groups", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
};

export const useUpdateAcGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ uuid, payload }: { uuid: string; payload: AcGroupPayload }) =>
      apiService.patch<AcGroupResponse>(`/ac-groups/${uuid}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
};

export const useDeleteAcGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uuid: string) =>
      apiService.delete<AcGroupDeleteResponse>(`/ac-groups/${uuid}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
};

export const useDeleteAcGroups = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uuids: string[]) =>
      uuids.length === 1
        ? apiService.delete<AcGroupDeleteResponse>(`/ac-groups/${uuids[0]}`)
        : apiService.delete<AcGroupDeleteResponse>("/ac-groups", { uuid: uuids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
};

export const useCreateAcSubGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AcSubGroupPayload) =>
      apiService.post<AcSubGroupResponse>("/ac-groups/sub-groups", payload),
    onSuccess: (_response, payload) => {
      queryClient.invalidateQueries({ queryKey: ["ac-groups", "sub-groups", payload.parentUuid] });
    },
  });
};

export const useUpdateAcSubGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ uuid, name }: { uuid: string; name: string; parentUuid: string }) =>
      apiService.patch<AcSubGroupResponse>(`/ac-groups/sub-groups/${uuid}`, { name }),
    onSuccess: (_response, payload) => {
      queryClient.invalidateQueries({ queryKey: ["ac-groups", "sub-groups", payload.parentUuid] });
    },
  });
};

export const useDeleteAcSubGroups = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ uuids }: { uuids: string[]; parentUuid: string }) =>
      uuids.length === 1
        ? apiService.delete<AcGroupDeleteResponse>(`/ac-groups/sub-groups/${uuids[0]}`)
        : apiService.delete<AcGroupDeleteResponse>("/ac-groups/sub-groups", { uuid: uuids }),
    onSuccess: (_response, payload) => {
      queryClient.invalidateQueries({ queryKey: ["ac-groups", "sub-groups", payload.parentUuid] });
    },
  });
};

export const useCreateAcGrandSubGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AcGrandSubGroupPayload) =>
      apiService.post<AcGrandSubGroupResponse>("/ac-groups/grand-sub-groups", payload),
    onSuccess: (_response, payload) => {
      queryClient.invalidateQueries({
        queryKey: ["ac-groups", "grand-sub-groups", payload.parentUuid],
      });
    },
  });
};

export const useUpdateAcGrandSubGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ uuid, name }: { uuid: string; name: string; parentUuid: string }) =>
      apiService.patch<AcGrandSubGroupResponse>(`/ac-groups/grand-sub-groups/${uuid}`, { name }),
    onSuccess: (_response, payload) => {
      queryClient.invalidateQueries({
        queryKey: ["ac-groups", "grand-sub-groups", payload.parentUuid],
      });
    },
  });
};

export const useDeleteAcGrandSubGroups = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ uuids }: { uuids: string[]; parentUuid: string }) =>
      uuids.length === 1
        ? apiService.delete<AcGroupDeleteResponse>(`/ac-groups/grand-sub-groups/${uuids[0]}`)
        : apiService.delete<AcGroupDeleteResponse>("/ac-groups/grand-sub-groups", { uuid: uuids }),
    onSuccess: (_response, payload) => {
      queryClient.invalidateQueries({
        queryKey: ["ac-groups", "grand-sub-groups", payload.parentUuid],
      });
    },
  });
};
