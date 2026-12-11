import { useState, type FormEvent } from "react";
import { ScanBarcode } from "lucide-react";

import Input from "@/components/ui/Input";

interface ScanToCountProps {
  onScan: (code: string) => void;
  message: string | null;
}

/** Cada leitura do código de barras soma 1 ao produto. */
export function ScanToCount({ onScan, message }: ScanToCountProps) {
  const [code, setCode] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!code.trim()) return;
    onScan(code);
    setCode("");
  };

  return (
    <form onSubmit={submit} className="space-y-1.5">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Input
            id="scan-code"
            label="Leitor de código de barras"
            placeholder="Passe o produto no leitor ou digite o código e aperte Enter"
            autoComplete="off"
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
        </div>
        <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white">
          <ScanBarcode className="h-4 w-4" aria-hidden="true" />
          Somar 1
        </button>
      </div>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </form>
  );
}
