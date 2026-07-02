import { Role } from "@/types";

interface RoleBadgeProps {
  role: Role;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const styles =
    role === Role.Manager
      ? "bg-emerald-100 text-emerald-800"
      : "bg-gray-100 text-gray-700";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles}`}
    >
      {role === Role.Manager ? "Manager" : "Tenant"}
    </span>
  );
}
