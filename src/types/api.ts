export type ApiErrorBody = {
  error?: string;
  message?: string;
  code?: string;
  errors?: { field?: string; message?: string }[];
};

export type ApiMessage = {
  success: boolean;
  message: string;
};

export type Pagination = {
  total: number;
  page: number;
  limit: number;
};
