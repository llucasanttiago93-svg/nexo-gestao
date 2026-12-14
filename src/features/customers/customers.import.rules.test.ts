import { describe, expect, it } from "vitest";

import { buildCustomerRows, mapCustomerColumns } from "@/features/customers/customers.import.rules";

const BLING = ["Código", "Nome", "Fantasia", "Endereço", "Número", "Complemento", "Bairro", "CEP", "Cidade", "UF", "Telefone", "Celular", "E-mail", "CNPJ / CPF", "IE / RG"];

describe("importar clientes", () => {
  const columns = mapCustomerColumns(BLING);

  it("lê as colunas do Bling e prefere o celular", () => {
    const [row] = buildCustomerRows(
      [BLING, ["1", "Ana Souza", "", "Rua A", "10", "", "Centro", "74.000-000", "Goiânia", "go", "(62) 3333-0000", "(62) 99999-0000", "ANA@X.COM", "123.456.789-09", "1234567"]],
      columns,
    );
    expect(row.errors).toEqual([]);
    expect(row.data).toMatchObject({ name: "Ana Souza", phone: "(62) 99999-0000", document: "12345678909", zipCode: "74000000", state: "GO", email: "ana@x.com", ieStatus: "non_contributor", stateRegistration: "" });
  });

  it("empresa com IE vira contribuinte; repetido e sem nome dão erro", () => {
    const rows = buildCustomerRows(
      [BLING, ["1", "Empresa X", "", "", "", "", "", "", "", "", "", "", "", "11.222.333/0001-81", "10.123.456-7"], ["2", "Outra", "", "", "", "", "", "", "", "", "", "", "", "11222333000181", ""], ["3", "", "", "", "", "", "", "", "", "", "", "", "", "", ""]],
      columns,
    );
    expect(rows[0].data).toMatchObject({ ieStatus: "contributor", stateRegistration: "101234567" });
    expect(rows[1].errors[0]).toContain("repetido");
    expect(rows[2].errors[0]).toContain("nome");
  });
});
