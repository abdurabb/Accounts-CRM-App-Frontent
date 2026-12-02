import type { Pagination } from "./api";

export type Employee = {
  uuid: string;
  id: number;
  email: string;
  name: string;
  dob: string;
  address: string;
  department: string;
  createdAt: string;
  updatedAt: string;
};

export type EmployeePayload = {
  email: string;
  name: string;
  dob: string;
  address: string;
  department: string;
};

export type EmployeeListResponse = {
  success: boolean;
  data: Employee[];
  pagination: Pagination;
};

export type EmployeeResponse = {
  success: boolean;
  message?: string;
  data: Employee;
};
