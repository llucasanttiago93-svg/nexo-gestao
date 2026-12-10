import type {
  Supplier,
  SupplierInput,
} from "@/features/suppliers/suppliers.types";

export interface SupplierField {
  name: Exclude<keyof SupplierInput, "notes">;
  label: string;
  placeholder: string;
  type?: string;
  maxLength?: number;
  className?: string;
  wrapperClassName?: string;
}

export const MAIN_FIELDS: SupplierField[] = [
  {
    name: "name",
    label: "Nome *",
    placeholder: "Nome completo",
    wrapperClassName: "md:col-span-2",
  },
  { name: "email", type: "email", label: "E-mail", placeholder: "fornecedor@email.com" },
  { name: "phone", type: "tel", label: "Telefone", placeholder: "(11) 99999-9999" },
  { name: "document", label: "CPF / CNPJ", placeholder: "000.000.000-00" },
];

export const ADDRESS_FIELDS: SupplierField[] = [
  { name: "zipCode", label: "CEP", placeholder: "00000-000" },
  {
    name: "address",
    label: "Endereço",
    placeholder: "Rua, avenida...",
    wrapperClassName: "sm:col-span-2 lg:col-span-3",
  },
  { name: "number", label: "Número", placeholder: "123" },
  {
    name: "complement",
    label: "Complemento",
    placeholder: "Apto, sala, bloco...",
    wrapperClassName: "sm:col-span-1 lg:col-span-3",
  },
  { name: "neighborhood", label: "Bairro", placeholder: "Bairro" },
  {
    name: "city",
    label: "Cidade",
    placeholder: "São Paulo",
    wrapperClassName: "sm:col-span-1 lg:col-span-2",
  },
  {
    name: "state",
    label: "Estado",
    placeholder: "SP",
    maxLength: 2,
    className: "uppercase",
  },
];

export const EMPTY_CUSTOMER: SupplierInput = {
  name: "",
  email: "",
  phone: "",
  document: "",
  address: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  zipCode: "",
  notes: "",
};

/** Converte o fornecedor salvo nos valores iniciais do formulário. */
export function toSupplierInput(supplier: Supplier): SupplierInput {
  return {
    name: supplier.name,
    email: supplier.email ?? "",
    phone: supplier.phone ?? "",
    document: supplier.document ?? "",
    address: supplier.address ?? "",
    number: supplier.number ?? "",
    complement: supplier.complement ?? "",
    neighborhood: supplier.neighborhood ?? "",
    city: supplier.city ?? "",
    state: supplier.state ?? "",
    zipCode: supplier.zipCode ?? "",
    notes: supplier.notes ?? "",
  };
}
