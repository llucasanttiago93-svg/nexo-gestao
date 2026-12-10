import { describe, expect, it } from "vitest";

import { getSafeReturnTo, translateAuthError, validateSignUp } from "@/features/auth/services/auth.validation";
import { parseBrazilianDecimal, toBrazilianDecimalInput } from "@/utils/decimal";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";
import { calculatePercentageChange, formatPercentage } from "@/utils/percentage";

describe("paginação", () => {
  it("calcula o intervalo de linhas da página", () => {
    expect(resolvePageWindow(3, 10)).toEqual({ page: 3, pageSize: 10, from: 20, to: 29 });
  });

  it("corrige página e tamanho inválidos", () => {
    expect(resolvePageWindow(0, 0)).toMatchObject({ page: 1, pageSize: 1 });
    expect(resolvePageWindow(undefined, undefined)).toMatchObject({ page: 1, pageSize: 10 });
  });

  it("sempre tem pelo menos uma página", () => {
    expect(buildPagination(0, resolvePageWindow(1, 10)).totalPages).toBe(1);
    expect(buildPagination(21, resolvePageWindow(1, 10)).totalPages).toBe(3);
  });
});

describe("números e percentuais", () => {
  it("lê valores no formato brasileiro", () => {
    expect(parseBrazilianDecimal("1.234,56")).toBe(1234.56);
    expect(parseBrazilianDecimal(" 10,5 ")).toBe(10.5);
    expect(toBrazilianDecimalInput(12.5)).toBe("12,50");
  });

  it("calcula a variação percentual", () => {
    expect(calculatePercentageChange(150, 100)).toBe(50);
    expect(calculatePercentageChange(10, 0)).toBe(100);
    expect(calculatePercentageChange(0, 0)).toBe(0);
    expect(formatPercentage(12.345)).toBe("+12,3%");
    expect(formatPercentage(-3)).toBe("-3%");
  });
});

describe("login e cadastro", () => {
  it("valida nome e senha do cadastro", () => {
    expect(validateSignUp("A", "123456")).toBe("Informe seu nome completo.");
    expect(validateSignUp("Ana", "123")).toBe("A senha deve ter pelo menos 6 caracteres.");
    expect(validateSignUp("Ana", "123456")).toBeNull();
  });

  it("só redireciona para caminhos internos", () => {
    expect(getSafeReturnTo("/pedidos")).toBe("/pedidos");
    expect(getSafeReturnTo("//site-malicioso.com")).toBeNull();
    expect(getSafeReturnTo("https://site-malicioso.com")).toBeNull();
  });

  it("traduz erros do Supabase", () => {
    expect(translateAuthError("Invalid login credentials")).toBe("E-mail ou senha incorretos.");
    expect(translateAuthError("outro erro")).toBe("outro erro");
  });
});
