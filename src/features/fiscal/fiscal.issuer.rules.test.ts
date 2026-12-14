import { describe, expect, it } from "vitest";

import { buildIssuer, defaultFiscalSettings, getCertificateState, getEnvironmentKeyProblem, getNextNumber, needsProviderResync } from "@/features/fiscal/fiscal.issuer.rules";
import { buildIssuerEmit } from "@/features/fiscal/fiscal.payload.rules";
import { getIssuerProblems } from "@/features/fiscal/fiscal.validation.rules";

const company = {
  name: "Loja Exemplo",
  document: "11.222.333/0001-81",
  phone: "(11) 99999-0000",
  zipCode: "01001-000",
  street: "Praça da Sé",
  number: "10",
  complement: null,
  district: "Sé",
  city: "São Paulo",
  state: "sp",
  cityCode: "3550308",
};

describe("buildIssuer", () => {
  it("usa a razão social da configuração e o endereço do perfil", () => {
    const issuer = buildIssuer({ ...defaultFiscalSettings(), legalName: "Loja Exemplo LTDA", stateRegistration: "110042490114" }, company);

    expect(issuer.legalName).toBe("Loja Exemplo LTDA");
    expect(issuer.tradeName).toBe("Loja Exemplo");
    expect(issuer.address.state).toBe("SP");
    expect(getIssuerProblems(issuer)).toEqual([]);
  });

  it("sem razão social usa o nome da empresa", () => {
    expect(buildIssuer(defaultFiscalSettings(), company).legalName).toBe("Loja Exemplo");
  });

  it("sem perfil aponta o que falta", () => {
    const problems = getIssuerProblems(buildIssuer(defaultFiscalSettings(), null));

    expect(problems.some((problem) => problem.includes("CNPJ"))).toBe(true);
    expect(problems.some((problem) => problem.includes("inscrição estadual"))).toBe(true);
  });

  it("monta o emitente com CNPJ só com números e CRT do regime", () => {
    const emit = buildIssuerEmit(buildIssuer({ ...defaultFiscalSettings(), stateRegistration: "110.042" }, company));

    expect(emit.CNPJ).toBe("11222333000181");
    expect(emit.IE).toBe("110042");
    expect(emit.CRT).toBe(1);
  });
});

describe("certificado e numeração", () => {
  const now = new Date("2026-12-11T12:00:00Z");

  it("situação do certificado", () => {
    expect(getCertificateState(null, now)).toBe("missing");
    expect(getCertificateState("2026-12-01", now)).toBe("expired");
    expect(getCertificateState("2026-12-20", now)).toBe("expiring");
    expect(getCertificateState("2027-06-01", now)).toBe("ok");
  });

  it("teste e produção têm números separados", () => {
    const settings = { ...defaultFiscalSettings(), nfeNextNumber: 1049, testNfeNextNumber: 3 };

    expect(getNextNumber(settings, "nfe")).toBe(3);
    expect(getNextNumber({ ...settings, environment: "production" }, "nfe")).toBe(1049);
  });
});

describe("needsProviderResync", () => {
  const settings = { ...defaultFiscalSettings(), legalName: "Loja", nfeNextNumber: 10 };
  const input = {
    taxRegime: settings.taxRegime,
    legalName: "Loja",
    stateRegistration: "",
    municipalRegistration: "",
    cnae: "",
    environment: settings.environment,
    nfeSeries: 1,
    nfeNextNumber: 10,
    nfceSeries: 1,
    nfceNextNumber: 1,
    icmsRate: 0,
    simplesCreditRate: 0,
    pisRate: null,
    cofinsRate: null,
    additionalInfo: "",
  };

  it("não reenvia quando só mudam alíquotas ou observações", () => {
    expect(needsProviderResync(settings, { ...input, icmsRate: 18, additionalInfo: "Obrigado" })).toBe(false);
  });

  it("reenvia quando muda ambiente, numeração ou dados da empresa", () => {
    expect(needsProviderResync(settings, { ...input, environment: "production" })).toBe(true);
    expect(needsProviderResync(settings, { ...input, nfeNextNumber: 1049 })).toBe(true);
    expect(needsProviderResync(settings, { ...input, stateRegistration: "123" })).toBe(true);
  });

  it("começa pela Dotcompany", () => {
    expect(defaultFiscalSettings().provider).toBe("dotcompany");
  });
});

describe("getEnvironmentKeyProblem", () => {
  const settings = { provider: "dotcompany" as const, providerAccount: "Chave de teste terminada em epZ4" };

  it("não deixa emitir de verdade com a chave de teste", () => {
    expect(getEnvironmentKeyProblem(settings, "production")).toContain("chave de produção");
  });

  it("chave de teste no ambiente de teste, ou chave de produção, pode", () => {
    expect(getEnvironmentKeyProblem(settings, "homologation")).toBeNull();
    expect(getEnvironmentKeyProblem({ ...settings, providerAccount: "Chave de produção terminada em 9x1A" }, "production")).toBeNull();
  });
});
