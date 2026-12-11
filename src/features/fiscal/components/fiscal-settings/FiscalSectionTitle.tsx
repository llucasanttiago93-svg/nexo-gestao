export function FiscalSectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-base font-semibold text-[var(--color-text-primary)]">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">{description}</p>
    </div>
  );
}
