import { describe, expect, it } from "vitest";

import { buildIssuer, defaultFiscalSettings } from "@/features/fiscal/fiscal.issuer.rules";
import { getNextSetupStep, getSetupProgress } from "@/features/fiscal/fiscal.setup.rules";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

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
  state: "SP",
  cityCode: "3550308",
};

const saved: FiscalSettings = { ...defaultFiscalSettings(), id: "cfg-1", legalName: "Loja Exemplo LTDA", stateRegistration: "110042490114" };

describe("getSetupProgress", () => {
  it("sem nada preenchido começa pela empresa", () => {
    const progress = getSetupProgress(defaultFiscalSettings(), buildIssuer(defaultFiscalSettings(), null));

    expect(progress.current).toBe("company");
    expect(progress.doneCount).toBe(0);
    expect(progress.companyProblems.some((problem) => problem.includes("CNPJ"))).toBe(true);
  });

  it("separa o que falta na empresa do que falta nos dados fiscais", () => {
    const settings = { ...defaultFiscalSettings(), id: "cfg-1" };
    const progress = getSetupProgress(settings, buildIssuer(settings, company));

    expect(progress.done.company).toBe(true);
    expect(progress.done.fiscal).toBe(false);
    expect(progress.fiscalProblems.some((problem) => problem.includes("inscrição estadual"))).toBe(true);
    expect(progress.current).toBe("fiscal");
  });

  it("dados fiscais só contam depois de salvos", () => {
    const unsaved = { ...saved, id: null };
    expect(getSetupProgress(unsaved, buildIssuer(unsaved, company)).done.fiscal).toBe(false);
  });

  it("depois do provedor pede o certificado", () => {
    const settings = { ...saved, providerAccount: "Chave terminada em epZ4" };
    const progress = getSetupProgress(settings, buildIssuer(settings, company));

    expect(progress.current).toBe("certificate");
    expect(progress.doneCount).toBe(3);
  });

  it("com tudo pronto em teste, a etapa atual é o teste", () => {
    const settings = { ...saved, providerAccount: "x", certificateExpiresAt: "2099-01-01" };
    const progress = getSetupProgress(settings, buildIssuer(settings, company));

    expect(progress.current).toBe("test");
    expect(progress.done.test).toBe(false);
    expect(getSetupProgress({ ...settings, environment: "production" }, buildIssuer(settings, company)).doneCount).toBe(5);
  });
});

describe("getNextSetupStep", () => {
  it("vai para a etapa seguinte e para depois da última", () => {
    expect(getNextSetupStep("company")).toBe("fiscal");
    expect(getNextSetupStep("certificate")).toBe("test");
    expect(getNextSetupStep("test")).toBeNull();
  });
});
