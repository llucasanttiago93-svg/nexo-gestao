import type { FinanceAccount } from "@/features/finance/finance.types";

interface StatementUploadProps {
  accounts: FinanceAccount[];
  accountId: string;
  fileName: string | null;
  fileError: string | null;
  onAccountChange: (accountId: string) => void;
  onFile: (file: File) => void;
}

const FIELD = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

/** Passo 1: escolher a conta do banco e o arquivo do extrato. */
export function StatementUpload({ accounts, accountId, fileName, fileError, onAccountChange, onFile }: StatementUploadProps) {
  return (
    <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2">
      <label className="space-y-1 text-sm font-medium text-slate-700">
        <span>Conta do banco</span>
        <select className={FIELD} value={accountId} onChange={(event) => onAccountChange(event.target.value)}>
          <option value="">Escolha a conta</option>
          {accounts.filter((account) => account.isActive).map((account) => (
            <option key={account.id} value={account.id}>{account.name}</option>
          ))}
        </select>
      </label>

      <label className="space-y-1 text-sm font-medium text-slate-700">
        <span>Extrato do banco (arquivo OFX)</span>
        <input
          type="file"
          accept=".ofx,.OFX"
          className={`${FIELD} file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFile(file);
          }}
        />
        {fileName && !fileError && <span className="block text-xs font-normal text-slate-500">Arquivo: {fileName}</span>}
        {fileError && <span className="block text-xs font-normal text-red-700">{fileError}</span>}
      </label>

      <p className="text-xs leading-5 text-slate-500 sm:col-span-2">
        No aplicativo ou site do banco, procure "Exportar extrato" e escolha o formato OFX
        (às vezes chamado de "Money" ou "para outros programas").
      </p>
    </section>
  );
}
