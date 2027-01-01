export type Currency = {
  currency: string;
  rate: string;
  uuid: string;
};

export type CurrencyListResponse = {
  success: boolean;
  data: Currency[];
};
