/** Situação do cliente perante o ICMS (a nota fiscal pede). */
export type CustomerIeStatus = "contributor" | "exempt" | "non_contributor";

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  document: string | null;
  address: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  cityCode: string | null;
  ieStatus: CustomerIeStatus;
  stateRegistration: string | null;
  /** Quanto pode ficar devendo no fiado; null = sem limite. */
  creditLimit: number | null;
  /** Data de nascimento (AAAA-MM-DD), para lembrar o aniversário. */
  birthDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerInput {
  name: string;
  email: string;
  phone: string;
  document: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  cityCode: string;
  ieStatus: CustomerIeStatus;
  stateRegistration: string;
  /** Limite de fiado digitado ("" = sem limite). */
  creditLimit: string;
  /** AAAA-MM-DD ou "". */
  birthDate: string;
  notes: string;
}

export interface CustomersResult {
  customers: Customer[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetCustomersParams {
  search?: string;
  page?: number;
  pageSize?: number;
}