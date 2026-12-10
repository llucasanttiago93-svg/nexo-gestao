import { ACTIVITY_AREAS } from "@/features/activity/activity.format";

interface ActivityAreaFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export function ActivityAreaFilter({ value, onChange }: ActivityAreaFilterProps) {
  return (
    <label className="block w-full sm:w-64">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">Área</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="">Todas</option>
        {Object.entries(ACTIVITY_AREAS).map(([table, label]) => (
          <option key={table} value={table}>{label}</option>
        ))}
      </select>
    </label>
  );
}
