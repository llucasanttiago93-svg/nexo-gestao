import { CreateOrganizationForm } from "@/features/organization/components/CreateOrganizationForm";
import { useCreateOrganizationForm } from "@/features/organization/hooks/useCreateOrganizationForm";

/** Primeiro acesso de quem se cadastrou sem convite: cria a própria empresa. */
export function CreateOrganization() {
  const form = useCreateOrganizationForm();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
            NX
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vamos criar sua empresa</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Você ganha 14 dias grátis com todos os recursos liberados.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <CreateOrganizationForm form={form} />
        </div>

        <p className="mt-6 text-center text-sm leading-6 text-slate-500">
          Foi convidado por alguém? Abra o link do convite que chegou no seu e-mail para entrar na empresa dessa pessoa.
        </p>
      </div>
    </main>
  );
}
