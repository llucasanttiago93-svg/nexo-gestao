import { Building2, MapPin } from "lucide-react";

import Card from "@/components/ui/Card";

import {
  COMPANY_ADDRESS_FIELDS,
  COMPANY_DATA_FIELDS,
} from "@/features/settings/components/company-profile/company-profile.fields";
import { ProfileFieldsGrid } from "@/features/settings/components/company-profile/ProfileFieldsGrid";
import { SaveFormFooter } from "@/features/settings/components/SaveFormFooter";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";
import { useCompanyProfileForm } from "@/features/settings/hooks/useCompanyProfileForm";

export function CompanyProfileForm() {
  const { form, mutation, onSubmit } = useCompanyProfileForm();
  const { errors, isDirty } = form.formState;

  return (
    <form onSubmit={onSubmit}>
      <Card
        title="Perfil da empresa"
        description="Informações utilizadas nos dados cadastrais da empresa."
      >
        <div className="space-y-6">
          <SettingsSectionHeader
            icon={Building2}
            title="Dados cadastrais"
            description="Informações básicas da empresa."
          />

          <ProfileFieldsGrid
            fields={COMPANY_DATA_FIELDS}
            register={form.register}
            errors={errors}
            className="md:grid-cols-2"
          />

          <div className="border-t border-gray-100 pt-6">
            <SettingsSectionHeader
              icon={MapPin}
              title="Endereço"
              description="Endereço comercial ou fiscal da empresa."
              className="mb-5"
            />

            <ProfileFieldsGrid
              fields={COMPANY_ADDRESS_FIELDS}
              register={form.register}
              errors={errors}
              className="md:grid-cols-3"
            />
          </div>

          <SaveFormFooter
            label="Salvar perfil"
            errorMessage="Não foi possível salvar os dados da empresa."
            successMessage="Dados da empresa salvos com sucesso."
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
