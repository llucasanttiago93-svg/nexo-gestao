import { onlyDigits, parseBlingDate } from "@/features/bling-import/bling-import.csv.rules";

import type { BlingRecord, ImportPerson } from "@/features/bling-import/bling-import.types";

const NOT_CUSTOMERS = ["contador", "desenvolvedor", "vendedor", "transportador"];

function toPerson(record: BlingRecord): ImportPerson {
  const document = onlyDigits(record["cnpj / cpf"]);
  const stateRegistration = onlyDigits(record["ie / rg"]);
  const notes = [record["observacoes"], record["fantasia"] && `Nome fantasia: ${record["fantasia"]}`].filter(Boolean).join("\n");
  return {
    ref: `contato:${record["id"]}`,
    name: record["nome"],
    document: document.length === 11 || document.length === 14 ? document : "",
    email: (record["e-mail"] ?? "").split(/[;,\s]/)[0].toLowerCase(),
    phone: record["celular"] || record["fone"] || "",
    address: record["endereco"] ?? "",
    number: record["numero"] ?? "",
    complement: record["complemento"] ?? "",
    neighborhood: record["bairro"] ?? "",
    city: record["cidade"] ?? "",
    state: (record["uf"] ?? "").toUpperCase().slice(0, 2),
    zipCode: onlyDigits(record["cep"]).slice(0, 8),
    // IE só vale para empresa (no Bling a coluna também guarda RG de pessoa física).
    stateRegistration: document.length === 14 && stateRegistration.length >= 2 ? stateRegistration : "",
    notes,
    since: parseBlingDate(record["cliente desde"]),
    birthDate: parseBlingDate(record["data nascimento"]),
  };
}

/**
 * Contatos ativos: "Fornecedor" vira fornecedor; contador, vendedor etc. ficam de fora;
 * o resto (clientes de todos os tipos) vira cliente. Excluídos no Bling não entram.
 */
export function buildContacts(records: BlingRecord[]): { customers: ImportPerson[]; suppliers: ImportPerson[]; skipped: number } {
  const customers: ImportPerson[] = [];
  const suppliers: ImportPerson[] = [];
  let skipped = 0;

  for (const record of records) {
    const kind = (record["tipo contato"] ?? "").toLowerCase();
    const deleted = (record["situacao"] ?? "").toLowerCase().startsWith("exclu");
    if (!record["nome"] || !record["id"] || deleted || NOT_CUSTOMERS.some((word) => kind.includes(word))) {
      skipped += 1;
      continue;
    }
    if (kind.includes("fornecedor")) suppliers.push(toPerson(record));
    else customers.push(toPerson(record));
  }

  return { customers, suppliers, skipped };
}
