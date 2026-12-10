import { Link } from "react-router-dom";
import { CheckCircle2, LoaderCircle, XCircle } from "lucide-react";

import {
  useAcceptInvitation,
  type AcceptInvitationStatus,
} from "@/features/users/hooks/useAcceptInvitation";

const STATUS_TITLES: Record<AcceptInvitationStatus, string> = {
  loading: "Aceitando convite",
  success: "Convite aceito",
  error: "Não foi possível aceitar",
};

function StatusIcon({ status }: { status: AcceptInvitationStatus }) {
  if (status === "success") {
    return <CheckCircle2 className="mx-auto mb-4 text-green-600" size={36} />;
  }

  if (status === "error") {
    return <XCircle className="mx-auto mb-4 text-red-600" size={36} />;
  }

  return (
    <LoaderCircle className="mx-auto mb-4 animate-spin text-blue-600" size={36} />
  );
}

export function AcceptInvitation() {
  const { status, message } = useAcceptInvitation();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <StatusIcon status={status} />

        <h1 className="text-xl font-bold text-slate-900">{STATUS_TITLES[status]}</h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>

        {status === "error" && (
          <Link
            to="/login"
            className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Ir para o login
          </Link>
        )}
      </section>
    </main>
  );
}
