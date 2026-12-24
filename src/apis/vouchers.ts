import { useQuery } from "@tanstack/react-query";
import type { VoucherTypeListResponse } from "../types/vouchers";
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

export const useVoucherTypes = (page: number, limit: number) => {
  return useQuery({
    queryKey: voucherKeys.types(page, limit),
    queryFn: () => apiService.get<VoucherTypeListResponse>(voucherTypesPath(page, limit)),
  });
};
