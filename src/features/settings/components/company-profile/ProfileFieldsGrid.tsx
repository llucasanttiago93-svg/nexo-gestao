import type { FieldErrors, UseFormRegister } from "react-hook-form";

import Input from "@/components/ui/Input";

import type { ProfileField } from "@/features/settings/components/company-profile/company-profile.fields";
import type { CompanyProfileSchema } from "@/features/settings/settings.schema";

interface ProfileFieldsGridProps {
  fields: ProfileField[];
  register: UseFormRegister<CompanyProfileSchema>;
  errors: FieldErrors<CompanyProfileSchema>;
  className: string;
}

export function ProfileFieldsGrid({
  fields,
  register,
  errors,
  className,
}: ProfileFieldsGridProps) {
  return (
    <div className={`grid grid-cols-1 gap-5 ${className}`}>
      {fields.map(({ name, wrapperClassName, ...inputProps }) => {
        const input = (
          <Input
            key={name}
            id={name}
            {...inputProps}
            {...register(name)}
            error={errors[name]?.message}
          />
        );

        return wrapperClassName ? (
          <div key={name} className={wrapperClassName}>
            {input}
          </div>
        ) : (
          input
        );
      })}
    </div>
  );
}
