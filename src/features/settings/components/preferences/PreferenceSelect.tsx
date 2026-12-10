import type { UseFormRegisterReturn } from "react-hook-form";

import type { PreferenceOption } from "@/features/settings/components/preferences/preferences.options";

interface PreferenceSelectProps {
  id: string;
  label: string;
  options: PreferenceOption[];
  registration: UseFormRegisterReturn;
  error?: string;
}

export function PreferenceSelect({
  id,
  label,
  options,
  registration,
  error,
}: PreferenceSelectProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>

      <select
        id={id}
        {...registration}
        className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-100 ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
