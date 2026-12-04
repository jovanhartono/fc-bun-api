import type { ReactNode } from "react";

import { CollapsibleCard } from "@/features/reports/components/collapsible-card";

interface ServiceGroupProps {
  name: string;
  chip: ReactNode;
  isOpenAtStart: boolean;
  children: ReactNode;
}

// The Service heads its own card, as the Item heads the Order's Item card,
// closed so a worker's 27 rejects don't bury the next Service.
export const ServiceGroup = ({
  name,
  chip,
  isOpenAtStart,
  children,
}: ServiceGroupProps) => (
  <CollapsibleCard
    isOpenAtStart={isOpenAtStart}
    header={
      <>
        <span className="mr-auto font-medium">{name}</span>
        {chip}
      </>
    }
  >
    <ul className="divide-y px-4">{children}</ul>
  </CollapsibleCard>
);
