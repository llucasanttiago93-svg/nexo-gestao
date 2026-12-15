import { BlingImportCard } from "@/features/bling-import/components/BlingImportCard";
import { CompanyProfileForm } from "@/features/settings/components/company-profile/CompanyProfileForm";
import { PreferencesForm } from "@/features/settings/components/preferences/PreferencesForm";
import {
  SettingsLoadError,
  SettingsLoading,
} from "@/features/settings/components/SettingsLoadState";
import { UsersAccessCard } from "@/features/settings/components/UsersAccessCard";
import { ShippingSettingsCard } from "@/features/shipping/components/settings/ShippingSettingsCard";
import {
  useCompanyPreferencesQuery,
  useCompanyProfileQuery,
} from "@/features/settings/hooks/settings.queries";

const Settings = () => {
  const profileQuery = useCompanyProfileQuery();
  const preferencesQuery = useCompanyPreferencesQuery();

  if (profileQuery.isLoading || preferencesQuery.isLoading) {
    return <SettingsLoading />;
  }

  if (profileQuery.isError || preferencesQuery.isError) {
    return (
      <SettingsLoadError
        error={profileQuery.error ?? preferencesQuery.error}
        onRetry={() => {
          void profileQuery.refetch();
          void preferencesQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Configurações
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Dados da sua empresa, preferências e acesso da equipe.
        </p>
      </div>

      <CompanyProfileForm />
      <PreferencesForm />
      <UsersAccessCard />
      <ShippingSettingsCard />
      <BlingImportCard />
    </div>
  );
};

export default Settings;
