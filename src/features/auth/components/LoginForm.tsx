import { Mail } from "lucide-react";

import {
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
} from "@/features/auth/components/auth-input.styles";
import { PasswordField } from "@/features/auth/components/PasswordField";
import type { useLoginForm } from "@/features/auth/hooks/useLoginForm";

type LoginFormState = ReturnType<typeof useLoginForm>;

function submitLabel(form: LoginFormState): string {
  if (form.loading) return "Aguarde...";

  return form.mode === "login" ? "Entrar" : "Criar conta";
}

export function LoginForm({ form }: { form: LoginFormState }) {
  const isSignUp = form.mode === "signup";

  return (
    <form onSubmit={form.handleSubmit} className="space-y-5">
      {isSignUp && (
        <div>
          <label htmlFor="name" className={AUTH_LABEL_CLASS}>Nome</label>
          <input
            id="name"
            type="text"
            value={form.fields.name}
            onChange={(event) => form.setName(event.target.value)}
            placeholder="Seu nome"
            autoComplete="name"
            required
            className={AUTH_INPUT_CLASS}
          />
        </div>
      )}

      <div>
        <label htmlFor="email" className={AUTH_LABEL_CLASS}>E-mail</label>
        <div className="relative">
          <Mail
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="email"
            type="email"
            value={form.fields.email}
            onChange={(event) => form.setEmail(event.target.value)}
            placeholder="seu@email.com"
            autoComplete="email"
            required
            className={`${AUTH_INPUT_CLASS} pl-10`}
          />
        </div>
      </div>

      <PasswordField
        value={form.fields.password}
        onChange={form.setPassword}
        isSignUp={isSignUp}
      />

      {form.errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-5 text-red-700"
        >
          {form.errorMessage}
        </div>
      )}

      {form.successMessage && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm leading-5 text-green-700"
        >
          {form.successMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={form.loading}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitLabel(form)}
      </button>
    </form>
  );
}
