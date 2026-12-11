import { describe, expect, it } from "vitest";

import {
  SUPPORT_NOTICE,
  SystemError,
  getErrorMessage,
  getTechnicalDetail,
  isUserFacingError,
  shouldReportError,
} from "@/utils/errors";

describe("getErrorMessage", () => {
  it("mostra como está o aviso escrito para o usuário", () => {
    expect(getErrorMessage(new Error("Já existe um produto com esse SKU."))).toBe("Já existe um produto com esse SKU.");
  });

  it("falha técnica mostra só a frase simples e avisa que o responsável sabe", () => {
    const error = new SystemError("Não foi possível carregar os produtos", "[42P01] relation does not exist");

    expect(getErrorMessage(error)).toBe(`Não foi possível carregar os produtos. ${SUPPORT_NOTICE}`);
  });

  it("erro inesperado do navegador nunca mostra o texto técnico", () => {
    const message = getErrorMessage(new TypeError("Cannot read properties of undefined"), "Não foi possível salvar.");

    expect(message).toBe(`Não foi possível salvar. ${SUPPORT_NOTICE}`);
    expect(message).not.toContain("undefined");
  });

  it("valor que não é erro usa o texto padrão", () => {
    expect(getErrorMessage("boom")).toBe(`Algo deu errado. ${SUPPORT_NOTICE}`);
  });
});

describe("shouldReportError", () => {
  it("não registra avisos de regra de negócio", () => {
    expect(isUserFacingError(new Error("Estoque insuficiente."))).toBe(true);
    expect(shouldReportError(new Error("Estoque insuficiente."))).toBe(false);
  });

  it("registra falhas técnicas e erros inesperados", () => {
    expect(shouldReportError(new SystemError("Falhou", "detalhe"))).toBe(true);
    expect(shouldReportError(new TypeError("x is not a function"))).toBe(true);
    expect(shouldReportError("texto solto")).toBe(true);
  });
});

describe("getTechnicalDetail", () => {
  it("usa o detalhe guardado na falha técnica", () => {
    expect(getTechnicalDetail(new SystemError("Falhou", "[500] timeout"))).toBe("[500] timeout");
  });

  it("inclui nome e mensagem de erros comuns", () => {
    expect(getTechnicalDetail(new TypeError("x is not a function"))).toContain("TypeError: x is not a function");
  });
});
