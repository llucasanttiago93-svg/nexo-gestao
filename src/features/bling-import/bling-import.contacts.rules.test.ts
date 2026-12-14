import { describe, expect, it } from "vitest";

import { buildContacts } from "@/features/bling-import/bling-import.contacts.rules";

const base = { id: "1", nome: "Maria", situacao: "Ativo", "tipo contato": "Cliente", "cnpj / cpf": "529.982.247-25", "ie / rg": "12.345.678-9", celular: "(11) 99999-0000", fone: "", "e-mail": "Maria@Ex.com; outro@ex.com", cep: "01001-000", uf: "sp" };

describe("buildContacts", () => {
  it("separa clientes e fornecedores e deixa de fora excluídos e contador", () => {
    const result = buildContacts([
      base,
      { ...base, id: "2", "tipo contato": "Fornecedor", "cnpj / cpf": "11.222.333/0001-81", "ie / rg": "123.456.789.110" },
      { ...base, id: "3", "tipo contato": "Contador" },
      { ...base, id: "4", situacao: "Excluído" },
      { ...base, id: "5", "tipo contato": "Cliente WhatsApp Site" },
    ]);
    expect(result.customers.map((c) => c.ref)).toEqual(["contato:1", "contato:5"]);
    expect(result.suppliers.map((c) => c.ref)).toEqual(["contato:2"]);
    expect(result.skipped).toBe(2);
  });

  it("limpa documento, e-mail, CEP e só guarda IE de empresa", () => {
    const { customers, suppliers } = buildContacts([base, { ...base, id: "2", "tipo contato": "Fornecedor", "cnpj / cpf": "11.222.333/0001-81", "ie / rg": "123.456.789.110" }]);
    expect(customers[0]).toMatchObject({ document: "52998224725", email: "maria@ex.com", phone: "(11) 99999-0000", zipCode: "01001000", state: "SP", stateRegistration: "" });
    expect(suppliers[0].stateRegistration).toBe("123456789110");
  });
});
