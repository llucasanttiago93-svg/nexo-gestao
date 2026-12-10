import type { UsersFeedback } from "@/features/users/hooks/useUsersPage";

export function UsersFeedbackBanner({ feedback }: { feedback: UsersFeedback }) {
  return (
    <div
      role="status"
      className={`rounded-lg border p-3 text-sm ${
        feedback.type === "success"
          ? "border-green-200 bg-green-50 text-green-800"
          : "border-red-200 bg-red-50 text-red-800"
      }`}
    >
      {feedback.message}
    </div>
  );
}
