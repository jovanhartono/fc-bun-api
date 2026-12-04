import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";

interface CollapsibleCardProps {
  header: ReactNode;
  // Initial state only; the owner's own open and close is never overridden.
  isOpenAtStart?: boolean;
  children: ReactNode;
}

export const CollapsibleCard = ({
  header,
  isOpenAtStart = false,
  children,
}: CollapsibleCardProps) => (
  <details
    className="group overflow-hidden rounded-lg border bg-card"
    open={isOpenAtStart}
  >
    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-body [&::-webkit-details-marker]:hidden">
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
      />
      {header}
    </summary>
    <div className="border-t border-border">{children}</div>
  </details>
);
