import { useState } from "react";

import { parseOfx, type BankStatement } from "@/features/finance/finance.reconciliation.rules";

const EMPTY_FILE_MESSAGE =
  "Não encontramos lançamentos neste arquivo. Confira se você baixou o extrato no formato OFX.";

/** Lê o arquivo do extrato escolhido pela pessoa. */
export function useStatementFile(onLoaded: () => void) {
  const [statement, setStatement] = useState<BankStatement | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const loadFile = async (file: File) => {
    onLoaded();
    const parsed = parseOfx(await file.text());
    const hasEntries = parsed.entries.length > 0;
    setFileName(file.name);
    setStatement(hasEntries ? parsed : null);
    setFileError(hasEntries ? null : EMPTY_FILE_MESSAGE);
  };

  return { statement, fileName, fileError, loadFile };
}
