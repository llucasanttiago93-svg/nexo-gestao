import { Building2, Loader2 } from "lucide-react";

import type { useCreateOrganizationForm } from "@/features/organization/hooks/useCreateOrganizationForm";

const FIELD =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function CreateOrganizationForm({ form }: { form: ReturnType<typeof useCreateOrganizationForm> }) {
  return (
    <form onSubmit={form.handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="organization-name" className="mb-1.5 block text-sm font-medium text-slate-700">
          Nome da empresa
        </label>
        <input
          id="organization-name"
          value={form.name}
          onChange={(event) => form.setName(event.target.value)}
          placeholder="Ex.: Barbearia do João"
          autoFocus
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="organization-document" className="mb-1.5 block text-sm font-medium text-slate-700">
          CNPJ ou CPF <span className="font-normal text-slate-400">(opcional)</span>
        </label>
        <input
          id="organization-document"
          value={form.document}
          onChange={(event) => form.setDocument(event.target.value)}
          inputMode="numeric"
          placeholder="Somente números"
          className={FIELD}
        />
      </div>

      {form.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{form.error}</p>
      )}

      <button
        type="submit"
        disabled={form.isSubmitting || form.name.trim().length < 2}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {form.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Building2 className="h-4 w-4" />}
        Criar minha empresa
      </button>
    </form>
  );
}
