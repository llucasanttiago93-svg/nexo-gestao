import { describe, expect, it } from "vitest";

import { PLAN_LIMIT_REACHED, describeDatabaseError, throwIfError } from "@/lib/database-error";
import { SystemError, isUserFacingError } from "@/utils/errors";

function captureError(run: () => void): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("throwIfError", () => {
  it("não faz nada quando não há erro", () => {
    expect(() => throwIfError(null, "Falhou")).not.toThrow();
  });

  it("aviso escrito pelo banco vai direto para a tela", () => {
    const error = captureError(() => throwIfError({ code: "P0001", message: "Estoque insuficiente." }, "Não foi possível finalizar a venda"));

    expect(isUserFacingError(error)).toBe(true);
    expect((error as Error).message).toBe("Estoque insuficiente.");
  });

  it("limite do plano vai direto para a tela", () => {
    const error = captureError(() => throwIfError({ code: PLAN_LIMIT_REACHED, message: "Seu plano permite até 100 produtos." }, "Falhou"));

    expect((error as Error).message).toBe("Seu plano permite até 100 produtos.");
  });

  it("troca avisos técnicos do banco por frases simples", () => {
    const error = captureError(() => throwIfError({ code: "P0001", message: "Usuário não autenticado." }, "Falhou"));

    expect((error as Error).message).toBe("Sua sessão terminou. Entre de novo no sistema.");
  });

  it("outras falhas viram SystemError com o detalhe guardado", () => {
    const error = captureError(() =>
      throwIfError({ code: "42P01", message: 'relation "x" does not exist', details: null, hint: null }, "Não foi possível carregar os clientes"),
    );

    expect(error).toBeInstanceOf(SystemError);
    expect((error as SystemError).message).toBe("Não foi possível carregar os clientes");
    expect((error as SystemError).technicalDetail).toBe('[42P01] relation "x" does not exist');
  });
});

describe("describeDatabaseError", () => {
  it("junta código, mensagem, detalhes e dica", () => {
    expect(describeDatabaseError({ code: "23503", message: "violates fk", details: "Key (id)", hint: "check id" })).toBe(
      "[23503] violates fk Detalhes: Key (id) Dica: check id",
    );
  });
});
