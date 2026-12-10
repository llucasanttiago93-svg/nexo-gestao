import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  describeAuthError,
  getSafeReturnTo,
  validateSignUp,
} from "@/features/auth/services/auth.validation";

export type LoginMode = "login" | "signup";

/** Estado e envio do formulário de login e cadastro. */
export function useLoginForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<LoginMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function login() {
    await signIn(email, password);

    const returnTo = getSafeReturnTo(searchParams.get("returnTo"));
    navigate(returnTo ?? "/dashboard", { replace: true });
  }

  async function register() {
    const validationError = validateSignUp(name, password);

    if (validationError) {
      throw new Error(validationError);
    }

    await signUp(email, password, name.trim());

    setSuccessMessage("Conta criada com sucesso. Você já pode entrar.");
    setMode("login");
    setPassword("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      await (mode === "login" ? login() : register());
    } catch (error) {
      setErrorMessage(describeAuthError(error));
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setMode((current) => (current === "login" ? "signup" : "login"));
    setErrorMessage("");
    setSuccessMessage("");
  }

  return {
    mode,
    fields: { name, email, password },
    setName,
    setEmail,
    setPassword,
    loading,
    errorMessage,
    successMessage,
    handleSubmit,
    toggleMode,
  };
}
