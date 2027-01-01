import type { Pagination } from "./api";

export type VoucherType = {
  refNumber: string;
  refType: string;
  uuid: string;
  value: string;
};

export type VoucherTypeListResponse = {
  success: boolean;
  data: VoucherType[];
  pagination: Pagination;
};
