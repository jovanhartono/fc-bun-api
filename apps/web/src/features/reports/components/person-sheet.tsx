import { useQuery } from "@tanstack/react-query";

import { Section } from "@/components/section";
import { reportsQueries } from "@/features/reports/api";
import type { PersonRow } from "@/features/reports/api";
import { WorkerServicesChart } from "@/features/reports/components/worker-services-chart";
import {
  ComplaintCards,
  RejectCards,
  ServicesTable,
  WorkerFacts,
  WorkerLoadError,
  WorkerSheetPlaceholder,
  WorkerSheetTitle,
} from "@/features/reports/components/worker-sheet";
import { useStoreCodes } from "@/features/reports/hooks/use-store-codes";
import { numberFormatter, rangeLabel } from "@/features/reports/utils/format";
import { splitTopServices } from "@/features/reports/utils/workers-report";
import { CONTENT_FADE } from "@/lib/content-fade";
import { cn } from "@/lib/utils";
import { useSheet } from "@/stores/sheet-store";

interface PersonSheetTarget {
  from: string;
  to: string;
  person: PersonRow;
}

const count = (value: number) => numberFormatter.format(value);

export const useOpenPersonSheet = () => {
  const openSheet = useSheet((s) => s.openSheet);
  const storeCodes = useStoreCodes();
  return (target: PersonSheetTarget, openServiceId?: number) => {
    const { person } = target;
    const codes = person.row_store_ids.map((id) => storeCodes.get(id) ?? "?");
    openSheet({
      title: (
        <WorkerSheetTitle
          name={person.user_name}
          avatarUrl={person.avatar_url}
          role={person.role}
        />
      ),
      description: `${codes.join(" · ")} · ${rangeLabel(target.from, target.to)}`,
      content: () => (
        <PersonSheetContent target={target} openServiceId={openServiceId} />
      ),
    });
  };
};

interface PersonSheetContentProps {
  target: PersonSheetTarget;
  openServiceId?: number;
}

// The person's own sheet in By Worker: their detail across every Store, with
// the range figures from their row.
const PersonSheetContent = ({
  target,
  openServiceId,
}: PersonSheetContentProps) => {
  const { person } = target;
  const openPersonSheet = useOpenPersonSheet();
  const query = useQuery(
    reportsQueries.workerDetail({
      from: target.from,
      to: target.to,
      user_id: person.user_id,
    })
  );

  if (query.isPending) {
    return <WorkerSheetPlaceholder />;
  }
  const { data } = query;
  if (!data) {
    return <WorkerLoadError onRetry={() => query.refetch()} />;
  }

  const { top } = splitTopServices(data.services);
  const topIds = top.map((s) => s.service_id);

  return (
    <div className={cn("grid gap-5", CONTENT_FADE)}>
      <WorkerFacts facts={person} />

      <Section title="Services Each Day">
        <WorkerServicesChart data={data} topIds={topIds} />
      </Section>

      <Section title="Services Worked">
        <ServicesTable services={data.services} topIds={topIds} />
      </Section>

      <Section
        title="QC Rejects by Service"
        count={count(data.facts.qc_rejects)}
      >
        <RejectCards
          back={{
            label: person.user_name,
            onClick: (serviceId) => openPersonSheet(target, serviceId),
          }}
          openServiceId={openServiceId}
          rejects={data.qc_rejects}
        />
      </Section>

      <Section
        title="Complaints by Service"
        count={count(data.facts.complaints)}
      >
        <ComplaintCards complaints={data.complaints} />
      </Section>
    </div>
  );
};
