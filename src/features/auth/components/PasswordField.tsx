import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import {
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
} from "@/features/auth/components/auth-input.styles";

interface PasswordFieldProps {
  value: string;
  onChange: (value: string) => void;
  isSignUp: boolean;
}

export function PasswordField({ value, onChange, isSignUp }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor="password" className={AUTH_LABEL_CLASS}>
        Senha
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id="password"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="••••••••"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          required
          className={`${AUTH_INPUT_CLASS} pl-10 pr-11`}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {isSignUp && (
        <p className="mt-2 text-xs text-slate-500">Use pelo menos 6 caracteres.</p>
      )}
    </div>
  );
}
