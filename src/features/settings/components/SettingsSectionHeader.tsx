import type { LucideIcon } from "lucide-react";

interface SettingsSectionHeaderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

export function SettingsSectionHeader({
  icon: Icon,
  title,
  description,
  className = "",
}: SettingsSectionHeaderProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
        <Icon size={20} className="text-gray-700" />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );
}
