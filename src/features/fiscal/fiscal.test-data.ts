import type { FiscalDraftInput } from "@/features/fiscal/fiscal.draft.types";

/** Venda de exemplo usada nos testes do módulo fiscal. */
export function sampleDraftInput(overrides: Partial<FiscalDraftInput> = {}): FiscalDraftInput {
  return {
    model: "nfe",
    issuer: {
      cnpj: "11.222.333/0001-81",
      legalName: "Loja Exemplo LTDA",
      tradeName: "Loja Exemplo",
      stateRegistration: "110.042.490.114",
      municipalRegistration: "",
      cnae: "",
      regime: "simples",
      address: {
        street: "Rua A",
        number: "10",
        complement: "",
        district: "Centro",
        cityCode: "3550308",
        city: "São Paulo",
        state: "SP",
        zipCode: "01001-000",
      },
      phone: "(11) 99999-0000",
      additionalInfo: "",
      icmsRate: 18,
      simplesCreditRate: 0,
      pisRate: null,
      cofinsRate: null,
    },
    recipient: {
      name: "Maria Cliente",
      document: "529.982.247-25",
      ieStatus: "non_contributor",
      stateRegistration: "",
      email: "maria@exemplo.com",
      address: {
        street: "Rua B",
        number: "",
        complement: "Apto 2",
        district: "Jardim",
        cityCode: "3304557",
        city: "Rio de Janeiro",
        state: "RJ",
        zipCode: "20010-000",
      },
    },
    items: [
      { productId: "p1", sku: "CAM-01", name: "Camiseta", barcode: "7891000315507", ncm: "61091000", cest: null, unit: "UN", origin: 0, icmsSt: false, quantity: 2, unitPrice: 50 },
      { productId: "p2", sku: "BON-01", name: "Boné", barcode: null, ncm: "65050022", cest: null, unit: "UN", origin: 0, icmsSt: false, quantity: 1, unitPrice: 30 },
    ],
    discount: 13,
    shipping: 20,
    paymentMethod: "pix",
    presence: "remote",
    intermediary: null,
    ...overrides,
  };
}
