import { useQueries, useQuery } from "@tanstack/react-query";
import type { Pagination } from "../types/api";
import type { VoucherType, VoucherTypeListResponse } from "../types/vouchers";
import { apiService } from "./axios";

export const voucherKeys = {
  all: ["vouchers"] as const,
  types: (page: number, limit: number) => ["vouchers", "types", page, limit] as const,
};

const voucherTypesPath = (page: number, limit: number) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return `/vouchers/types?${params.toString()}`;
};

const mergePagedRows = (pages: Array<VoucherType[] | undefined>) => {
  const rows: VoucherType[] = [];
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

const hasMorePages = (pagination?: Pagination) =>
  Boolean(pagination && pagination.page * pagination.limit < pagination.total);

export const useVoucherTypes = (page: number, limit: number) => {
  return useQuery({
    queryKey: voucherKeys.types(page, limit),
    queryFn: () => apiService.get<VoucherTypeListResponse>(voucherTypesPath(page, limit)),
  });
};

export const useVoucherTypePages = (pageCount: number, limit: number) => {
  return useQueries({
    queries: Array.from({ length: pageCount }, (_, index) => {
      const page = index + 1;
      return {
        queryKey: voucherKeys.types(page, limit),
        queryFn: () => apiService.get<VoucherTypeListResponse>(voucherTypesPath(page, limit)),
      };
    }),
    combine: (results) => {
      const last = results.at(-1);
      const pagination = last?.data?.pagination;
      return {
        rows: mergePagedRows(results.map((result) => result.data?.data)),
        pagination,
        hasMore: hasMorePages(pagination),
        isPending: results[0]?.isPending ?? false,
        isFetchingMore: results.some((result, index) => index > 0 && result.isFetching),
        error: results.find((result) => result.error)?.error ?? null,
      };
    },
  });
};
