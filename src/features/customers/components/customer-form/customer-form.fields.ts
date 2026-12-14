import type {
  Customer,
  CustomerInput,
} from "@/features/customers/customers.types";

export interface CustomerField {
  name: Exclude<keyof CustomerInput, "notes" | "ieStatus">;
  label: string;
  placeholder: string;
  type?: string;
  maxLength?: number;
  className?: string;
  wrapperClassName?: string;
}

export const MAIN_FIELDS: CustomerField[] = [
  {
    name: "name",
    label: "Nome *",
    placeholder: "Nome completo",
    wrapperClassName: "md:col-span-2",
  },
  { name: "email", type: "email", label: "E-mail", placeholder: "cliente@email.com" },
  { name: "phone", type: "tel", label: "Telefone", placeholder: "(11) 99999-9999" },
  { name: "document", label: "CPF / CNPJ", placeholder: "000.000.000-00" },
  { name: "birthDate", type: "date", label: "Data de nascimento (opcional)", placeholder: "" },
];

export const ADDRESS_FIELDS: CustomerField[] = [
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
  {
    name: "cityCode",
    label: "Código IBGE da cidade",
    placeholder: "Preenchido pelo CEP",
    maxLength: 7,
  },
];

export const EMPTY_CUSTOMER: CustomerInput = {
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
  cityCode: "",
  ieStatus: "non_contributor",
  stateRegistration: "",
  creditLimit: "",
  birthDate: "",
  notes: "",
};

const orEmpty = (value: string | null) => value ?? "";

/** Converte o cliente salvo nos valores iniciais do formulário. */
export function toCustomerInput(customer: Customer): CustomerInput {
  return {
    name: customer.name,
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    document: customer.document ?? "",
    address: customer.address ?? "",
    number: customer.number ?? "",
    complement: customer.complement ?? "",
    neighborhood: customer.neighborhood ?? "",
    city: customer.city ?? "",
    state: customer.state ?? "",
    zipCode: orEmpty(customer.zipCode),
    cityCode: orEmpty(customer.cityCode),
    ieStatus: customer.ieStatus,
    stateRegistration: customer.stateRegistration ?? "",
    creditLimit: customer.creditLimit == null ? "" : customer.creditLimit.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
    birthDate: orEmpty(customer.birthDate),
    notes: orEmpty(customer.notes),
  };
}
