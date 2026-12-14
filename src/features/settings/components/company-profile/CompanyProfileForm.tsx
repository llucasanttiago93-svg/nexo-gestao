import { Building2, MapPin, QrCode } from "lucide-react";

import Card from "@/components/ui/Card";

import {
  COMPANY_ADDRESS_FIELDS,
  COMPANY_DATA_FIELDS,
  COMPANY_PAYMENT_FIELDS,
} from "@/features/settings/components/company-profile/company-profile.fields";
import { ProfileFieldsGrid } from "@/features/settings/components/company-profile/ProfileFieldsGrid";
import { SaveFormFooter } from "@/features/settings/components/SaveFormFooter";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";
import { useCompanyProfileForm } from "@/features/settings/hooks/useCompanyProfileForm";

interface CompanyProfileFormProps {
  /** Dentro de outra tela (ex.: configurar nota fiscal): sem moldura nem título próprios. */
  embedded?: boolean;
}

export function CompanyProfileForm({ embedded = false }: CompanyProfileFormProps) {
  const { form, mutation, onSubmit } = useCompanyProfileForm();
  const { errors, isDirty } = form.formState;

  return (
    <form onSubmit={onSubmit}>
      <Card
        title={embedded ? undefined : "Perfil da empresa"}
        description={embedded ? undefined : "Informações utilizadas nos dados cadastrais da empresa."}
        className={embedded ? "border-0 shadow-none [&>div]:p-0" : ""}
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

          <div className="border-t border-gray-100 pt-6">
            <SettingsSectionHeader
              icon={QrCode}
              title="Receber por PIX"
              description="Sua chave PIX para cobrar clientes com o código copia e cola."
              className="mb-5"
            />

            <ProfileFieldsGrid
              fields={COMPANY_PAYMENT_FIELDS}
              register={form.register}
              errors={errors}
              className="md:grid-cols-2"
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
