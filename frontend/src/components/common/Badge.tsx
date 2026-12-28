import type { BadgeMeta } from "@/constants/ticketConstants";

interface BadgeProps {
  meta: BadgeMeta;
}

export function Badge({ meta }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.className}`}>
      {meta.label}
    </span>
  );
}
