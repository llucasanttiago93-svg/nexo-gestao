import { useState } from "react";

import { useSaveNfceCscMutation, useUploadCertificateMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { getErrorMessage } from "@/utils/errors";

type Feedback = { text: string; ok: boolean } | null;

/** Envio do certificado digital A1 (arquivo e senha vão direto ao provedor). */
export function useCertificateUpload(onDone?: () => void) {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<Feedback>(null);
  const mutation = useUploadCertificateMutation();

  const submit = () => {
    if (!file) {
      setMessage({ text: "Primeiro clique em \"Escolher arquivo\" e selecione o certificado.", ok: false });
      return;
    }
    setMessage(null);
    mutation
      .mutateAsync({ file, password })
      .then(() => {
        setPassword("");
        setFile(null);
        setMessage({ text: "Certificado enviado ao provedor.", ok: true });
        onDone?.();
      })
      .catch((error: unknown) => setMessage({ text: getErrorMessage(error), ok: false }));
  };

  return { file, setFile, password, setPassword, message, submit, isPending: mutation.isPending };
}

/** CSC da NFC-e: código que a SEFAZ do estado fornece para o QR Code do cupom. */
export function useNfceCsc(currentId: string) {
  const [id, setId] = useState(currentId);
  const [token, setToken] = useState("");
  const [message, setMessage] = useState<Feedback>(null);
  const mutation = useSaveNfceCscMutation();

  const submit = () => {
    setMessage(null);
    mutation
      .mutateAsync({ id, token })
      .then(() => {
        setToken("");
        setMessage({ text: "CSC enviado ao provedor.", ok: true });
      })
      .catch((error: unknown) => setMessage({ text: getErrorMessage(error), ok: false }));
  };

  return { id, setId, token, setToken, message, submit, isPending: mutation.isPending };
}
