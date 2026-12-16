import { useEffect, useState } from "react";

import { describeOpenedDay, isOpenSinceBeforeToday, localDay } from "@/features/pos/pos.session.rules";

import type { PosSession } from "@/features/pos/pos.types";

const keptKey = (sessionId: string) => `nexo:caixa-mantido:${sessionId}`;

function readKept(sessionId: string | undefined): string | null {
  if (!sessionId) return null;
  try {
    return window.localStorage.getItem(keptKey(sessionId));
  } catch {
    return null;
  }
}

/**
 * Caixa aberto desde outro dia: pergunta se fecha e abre um novo, ou se mantém.
 * "Manter aberto" vale até o fim do dia (no dia seguinte pergunta de novo). Confere a hora a cada minuto.
 */
export function usePosStaleSession(session: PosSession | null) {
  const [now, setNow] = useState(() => new Date());
  // Guardado no navegador: lido a cada tela (o caixa pode chegar depois que a tela abriu).
  const [, setKeptDay] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const stale = Boolean(session && isOpenSinceBeforeToday(session.openedAt, now));
  const today = localDay(now);

  return {
    stale,
    openedDay: session ? describeOpenedDay(session.openedAt, now) : "",
    ask: stale && readKept(session?.id) !== today && !dismissed,
    keep: () => {
      if (!session) return;
      try {
        window.localStorage.setItem(keptKey(session.id), today);
      } catch {
        // Sem como guardar: pergunta de novo da próxima vez, sem problema.
      }
      setKeptDay(today);
    },
    /** Fechou a janela no X: pergunta de novo quando abrir o PDV outra vez. */
    dismiss: () => setDismissed(true),
  };
}

export type PosStaleSession = ReturnType<typeof usePosStaleSession>;
