/** Regras do cadastro. Devolve a mensagem do problema, ou `null` se está tudo certo. */
export function validateSignUp(name: string, password: string): string | null {
  if (name.trim().length < 2) {
    return "Informe seu nome completo.";
  }

  if (password.length < 6) {
    return "A senha deve ter pelo menos 6 caracteres.";
  }

  return null;
}

/** Aceita somente caminhos internos da aplicação, evitando redirecionar para outro site. */
export function getSafeReturnTo(returnTo: string | null): string | null {
  return returnTo?.startsWith("/") && !returnTo.startsWith("//")
    ? returnTo
    : null;
}

const AUTH_ERROR_TRANSLATIONS: Array<[string, string]> = [
  ["invalid login credentials", "E-mail ou senha incorretos."],
  ["user already registered", "Este e-mail já possui uma conta."],
  ["email not confirmed", "Confirme seu e-mail antes de entrar."],
];

/** Traduz as mensagens de erro do Supabase Auth para português. */
export function translateAuthError(message: string): string {
  const normalized = message.toLowerCase();
  const match = AUTH_ERROR_TRANSLATIONS.find(([key]) =>
    normalized.includes(key),
  );

  return match ? match[1] : message;
}

/** Mensagem para exibir quando o login ou o cadastro falham. */
export function describeAuthError(error: unknown): string {
  return error instanceof Error
    ? translateAuthError(error.message)
    : "Não foi possível concluir a operação.";
}
