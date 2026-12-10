import { CompanyProfileForm } from "@/features/settings/components/company-profile/CompanyProfileForm";
import { PreferencesForm } from "@/features/settings/components/preferences/PreferencesForm";
import {
  SettingsLoadError,
  SettingsLoading,
} from "@/features/settings/components/SettingsLoadState";
import { UsersAccessCard } from "@/features/settings/components/UsersAccessCard";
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
    return <SettingsLoadError />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Configurações
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Gerencie as informações e preferências do sistema.
        </p>
      </div>

      <CompanyProfileForm />
      <PreferencesForm />
      <UsersAccessCard />
    </div>
  );
};

export default Settings;
