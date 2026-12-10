import { Settings2 } from "lucide-react";

import Card from "@/components/ui/Card";

import { PREFERENCE_SELECTS } from "@/features/settings/components/preferences/preferences.options";
import { PreferenceSelect } from "@/features/settings/components/preferences/PreferenceSelect";
import { SaveFormFooter } from "@/features/settings/components/SaveFormFooter";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";
import { usePreferencesForm } from "@/features/settings/hooks/usePreferencesForm";

export function PreferencesForm() {
  const { form, mutation, onSubmit } = usePreferencesForm();
  const { errors, isDirty } = form.formState;

  return (
    <form onSubmit={onSubmit}>
      <Card
        title="Preferências"
        description="Defina como o Nexo Gestão deve apresentar e operar algumas informações."
      >
        <div className="space-y-6">
          <SettingsSectionHeader
            icon={Settings2}
            title="Preferências do sistema"
            description="Essas configurações ficam salvas para sua empresa."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {PREFERENCE_SELECTS.map(({ name, label, options }) => (
              <PreferenceSelect
                key={name}
                id={name}
                label={label}
                options={options}
                registration={form.register(name)}
                error={errors[name]?.message}
              />
            ))}
          </div>

          <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs leading-5 text-gray-600">
              Essas preferências serão utilizadas pelos módulos do sistema.
            </p>
          </div>

          <SaveFormFooter
            label="Salvar preferências"
            errorMessage="Não foi possível salvar as preferências."
            successMessage="Preferências salvas com sucesso."
            isDirty={isDirty}
            isPending={mutation.isPending}
            isError={mutation.isError}
            isSuccess={mutation.isSuccess}
          />
        </div>
      </Card>
    </form>
  );
}
