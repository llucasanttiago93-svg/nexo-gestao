import { LoginForm } from "@/features/auth/components/LoginForm";
import { useLoginForm } from "@/features/auth/hooks/useLoginForm";

export function Login() {
  const form = useLoginForm();
  const isLogin = form.mode === "login";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
            NX
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Nexo Gestão
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isLogin
              ? "Entre para acessar sua gestão."
              : "Crie sua conta para começar."}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <LoginForm form={form} />

          <div className="mt-6 border-t border-slate-200 pt-5 text-center">
            <p className="text-sm text-slate-500">
              {isLogin ? "Ainda não tem uma conta?" : "Já possui uma conta?"}
            </p>

            <button
              type="button"
              onClick={form.toggleMode}
              className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              {isLogin ? "Criar conta" : "Voltar para o login"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Nexo Gestão • Sistema demonstrativo
        </p>
      </div>
    </main>
  );
}
