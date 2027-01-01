import { useQuery } from "@tanstack/react-query";
import type { CurrencyListResponse } from "../types/currencies";
import { apiService } from "./axios";

export const currencyKeys = {
  all: ["currencies"] as const,
};

export const useCurrencies = () => {
  return useQuery({
    queryKey: currencyKeys.all,
    queryFn: () => apiService.get<CurrencyListResponse>("/currencies/"),
  });
};
