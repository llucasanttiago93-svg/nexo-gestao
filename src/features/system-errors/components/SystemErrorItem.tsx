import { AlertTriangle } from "lucide-react";

import type { SystemErrorEntry } from "@/features/system-errors/system-errors.types";

function formatWhen(value: string): string {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SystemErrorItem({ entry }: { entry: SystemErrorEntry }) {
  const who = entry.userName ?? "Alguém da equipe";

  return (
    <li className="flex gap-3 px-4 py-4 sm:px-5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle size={16} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-900">{entry.message}</p>
        <p className="mt-1 text-xs text-slate-500">
          {who} · tela {entry.screen ?? "desconhecida"} · {formatWhen(entry.createdAt)}
        </p>

        {entry.technicalDetail && (
          <details className="mt-2">
            <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-700">
              Ver detalhe técnico (para quem dá suporte ao sistema)
            </summary>
            <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-[11px] leading-5 text-slate-600">
              {entry.action ? `${entry.action}\n` : ""}
              {entry.technicalDetail}
            </pre>
          </details>
        )}
      </div>
    </li>
  );
}
