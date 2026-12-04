import type { ReactNode } from "react";

import { CollapsibleCard } from "@/features/reports/components/collapsible-card";
import { BadCount } from "@/features/reports/components/tone-chip";
import {
  numberFormatter,
  oneDecimalFormatter,
} from "@/features/reports/utils/format";
import type { WorkerTotals } from "@/features/reports/utils/workers-report";

interface StoreGroupProps {
  storeCode: string;
  totals: WorkerTotals;
  isOpenAtStart?: boolean;
  children: ReactNode;
}

// One closed row per Store, so the owner opens the Store they came for.
export const StoreGroup = ({
  storeCode,
  totals,
  isOpenAtStart,
  children,
}: StoreGroupProps) => (
  <CollapsibleCard
    isOpenAtStart={isOpenAtStart}
    header={
      <>
        <span className="font-medium">{storeCode}</span>
        <span className="mr-auto text-muted-foreground tabular-nums">
          {`${numberFormatter.format(totals.people)} ${totals.people === 1 ? "person" : "people"} · `}
          <span className="font-medium text-foreground">
            {`${numberFormatter.format(totals.services)} ${totals.services === 1 ? "Service" : "Services"}`}
          </span>
          {totals.perDayWorked !== null &&
            ` · ${oneDecimalFormatter.format(totals.perDayWorked)}/day`}
        </span>
        <span className="flex gap-4 text-muted-foreground tabular-nums">
          <span>
            QC rejects{" "}
            <BadCount
              bad={totals.qcRejects}
              total={totals.qcChecks}
              zeroClassName="text-tone-good-foreground"
            />
          </span>
          <span>
            Complaints{" "}
            <BadCount
              bad={totals.complaints}
              total={totals.complaintCohort}
              zeroClassName="text-tone-good-foreground"
            />
          </span>
        </span>
      </>
    }
  >
    {children}
  </CollapsibleCard>
);
