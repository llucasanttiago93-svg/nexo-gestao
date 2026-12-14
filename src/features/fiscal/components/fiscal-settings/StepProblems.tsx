import { AlertCircle } from "lucide-react";

/** Lista curta do que ainda falta preencher na etapa. */
export function StepProblems({ problems }: { problems: string[] }) {
  if (problems.length === 0) return null;

  return (
    <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
      <p className="flex items-center gap-2 font-medium">
        <AlertCircle className="h-4 w-4" aria-hidden="true" />
        Falta preencher:
      </p>
      <ul className="mt-1 list-disc space-y-0.5 pl-6">
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
    </div>
  );
}
