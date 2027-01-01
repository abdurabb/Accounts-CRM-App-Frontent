import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AcChildPagination,
  AcGrandSubGroup,
  AcGroupDeleteResponse,
  AcGroupListResponse,
  AcGroupPayload,
  AcGroupResponse,
  AcGrandSubGroupListResponse,
  AcGrandSubGroupPayload,
  AcGrandSubGroupResponse,
  AcSubGroup,
  AcSubGroupListResponse,
  AcSubGroupPayload,
  AcSubGroupResponse,
} from "../types/groups";
import { apiService } from "./axios";

export const groupKeys = {
  all: ["ac-groups"] as const,
  list: (search: string) => ["ac-groups", "list", search] as const,
  subGroups: (parentUuid: string, search: string, page: number, limit: number) =>
    ["ac-groups", "sub-groups", parentUuid, search, page, limit] as const,
  grandSubGroups: (parentUuid: string, search: string, page: number, limit: number) =>
    ["ac-groups", "grand-sub-groups", parentUuid, search, page, limit] as const,
};

const listPath = (search: string) => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  const query = params.toString();
  return query ? `/ac-groups?${query}` : "/ac-groups";
};

const childListPath = (
  path: string,
  parentUuid: string,
  search: string,
  page: number,
  limit: number,
) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (parentUuid) params.set("parentUuid", parentUuid);
  if (search) params.set("search", search);
  return `${path}?${params.toString()}`;
};

const mergePagedRows = <T extends { uuid: string }>(pages: Array<T[] | undefined>) => {
  const rows: T[] = [];
  const seen = new Set<string>();
  for (const page of pages) {
    for (const row of page ?? []) {
      if (seen.has(row.uuid)) continue;
      seen.add(row.uuid);
      rows.push(row);
    }
  }
  return rows;
};

const hasMorePages = (pagination?: AcChildPagination) =>
  Boolean(pagination && pagination.totalPage > 0 && pagination.currentPage < pagination.totalPage);

export const useAcGroups = (search: string) => {
  return useQuery({
    queryKey: groupKeys.list(search),
    queryFn: () => apiService.get<AcGroupListResponse>(listPath(search)),
  });
};

export const useAcSubGroups = (
  parentUuid: string,
  search: string,
  page: number,
  limit: number,
) => {
  return useQuery({
    queryKey: groupKeys.subGroups(parentUuid, search, page, limit),
    queryFn: () =>
      apiService.get<AcSubGroupListResponse>(
        childListPath("/ac-groups/sub-groups", parentUuid, search, page, limit),
      ),
    enabled: Boolean(parentUuid),
  });
};

export const useAcGrandSubGroups = (
  parentUuid: string,
  search: string,
  page: number,
  limit: number,
) => {
  return useQuery({
    queryKey: groupKeys.grandSubGroups(parentUuid, search, page, limit),
    queryFn: () =>
      apiService.get<AcGrandSubGroupListResponse>(
        childListPath("/ac-groups/grand-sub-groups", parentUuid, search, page, limit),
      ),
    enabled: Boolean(parentUuid),
  });
};

export const useAcSubGroupPages = (
  parentUuid: string,
  search: string,
  pageCount: number,
  limit: number,
  enabled = Boolean(parentUuid),
) => {
  return useQueries({
    queries: Array.from({ length: pageCount }, (_, index) => {
      const page = index + 1;
      return {
        queryKey: groupKeys.subGroups(parentUuid, search, page, limit),
        queryFn: () =>
          apiService.get<AcSubGroupListResponse>(
            childListPath("/ac-groups/sub-groups", parentUuid, search, page, limit),
          ),
        enabled,
      };
    }),
    combine: (results) => {
      const last = results.at(-1);
      const pagination = last?.data?.pagination;
      return {
        rows: mergePagedRows<AcSubGroup>(results.map((result) => result.data?.data)),
        pagination,
        hasMore: hasMorePages(pagination),
        isPending: results[0]?.isPending ?? false,
        isFetchingMore: results.some((result, index) => index > 0 && result.isFetching),
        isError: results.some((result) => result.isError),
        error: results.find((result) => result.error)?.error ?? null,
        isSuccess: results[0]?.isSuccess ?? false,
        refetch: () => Promise.all(results.map((result) => result.refetch())),
      };
    },
  });
};

export const useAcGrandSubGroupPages = (
  parentUuid: string,
  search: string,
  pageCount: number,
  limit: number,
  enabled = Boolean(parentUuid),
) => {
  return useQueries({
    queries: Array.from({ length: pageCount }, (_, index) => {
      const page = index + 1;
      return {
        queryKey: groupKeys.grandSubGroups(parentUuid, search, page, limit),
        queryFn: () =>
          apiService.get<AcGrandSubGroupListResponse>(
            childListPath("/ac-groups/grand-sub-groups", parentUuid, search, page, limit),
          ),
        enabled,
      };
    }),
    combine: (results) => {
      const last = results.at(-1);
      const pagination = last?.data?.pagination;
      return {
        rows: mergePagedRows<AcGrandSubGroup>(results.map((result) => result.data?.data)),
        pagination,
        hasMore: hasMorePages(pagination),
        isPending: results[0]?.isPending ?? false,
        isFetchingMore: results.some((result, index) => index > 0 && result.isFetching),
        isError: results.some((result) => result.isError),
        error: results.find((result) => result.error)?.error ?? null,
        isSuccess: results[0]?.isSuccess ?? false,
        refetch: () => Promise.all(results.map((result) => result.refetch())),
      };
    },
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
