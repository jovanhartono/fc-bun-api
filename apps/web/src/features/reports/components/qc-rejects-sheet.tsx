import { CancelCircleIcon } from "@hugeicons/core-free-icons";
import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/empty-state";
import { MessageRowContent, ROW_TAP, RowLabel } from "@/components/message-row";
import { Skeleton } from "@/components/ui/skeleton";
import { reportsQueries } from "@/features/reports/api";
import type { QcRejectItem } from "@/features/reports/api";
import { ServiceGroup } from "@/features/reports/components/service-group";
import { BadCount } from "@/features/reports/components/tone-chip";
import { useOpenLineSheet } from "@/features/reports/components/worker-sheet";
import { rangeLabel } from "@/features/reports/utils/format";
import { formatDay } from "@/lib/dayjs";
import { getItemName } from "@/lib/order-service-item-details";
import { useSheet } from "@/stores/sheet-store";

interface QcRejectsTarget {
  from: string;
  to: string;
  storeId?: number;
  checkerId?: number;
}

interface QcRejectsListProps {
  target: QcRejectsTarget;
  // Where the line's sheet goes back to: this list's own sheet, with the
  // Service the admin left open.
  back: { label: string; onClick: (serviceId: number | null) => void };
  openServiceId?: number | null;
}

// Biggest Service first; each keeps the newest-first order. Keyed by id, since
// two Services can share a name.
const groupByService = (items: QcRejectItem[]) => {
  const groups = new Map<
    number | null,
    { name: string; rejects: QcRejectItem[] }
  >();
  for (const item of items) {
    const group = groups.get(item.service_id) ?? {
      name: item.service_name ?? "—",
      rejects: [],
    };
    group.rejects.push(item);
    groups.set(item.service_id, group);
  }
  return [...groups].toSorted(
    ([, a], [, b]) =>
      b.rejects.length - a.rejects.length || a.name.localeCompare(b.name)
  );
};

export const QcRejectsList = ({
  target,
  back,
  openServiceId,
}: QcRejectsListProps) => {
  const openLineSheet = useOpenLineSheet();
  const query = useQuery(
    reportsQueries.qcRejectsAll({
      from: target.from,
      to: target.to,
      store_id: target.storeId,
      checker_id: target.checkerId,
    })
  );
  if (query.isPending) {
    return <Skeleton className="h-24 w-full rounded-lg" />;
  }
  const items = query.data ?? [];
  if (items.length === 0) {
    return (
      <EmptyState icon={CancelCircleIcon}>No QC rejects in range.</EmptyState>
    );
  }
  const groups = groupByService(items);
  return (
    <div className="grid gap-3">
      {groups.map(([serviceId, { name, rejects }]) => (
        <ServiceGroup
          key={serviceId ?? "none"}
          name={name}
          chip={<BadCount bad={rejects.length} />}
          isOpenAtStart={groups.length === 1 || serviceId === openServiceId}
        >
          {rejects.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={ROW_TAP}
                onClick={() =>
                  openLineSheet(item, {
                    label: back.label,
                    onClick: () => back.onClick(serviceId),
                  })
                }
              >
                <MessageRowContent
                  item={getItemName(item)}
                  date={formatDay(item.rejected_at)}
                  details={[
                    <RowLabel key="cleaned" label="Cleaned by">
                      {item.cleaned_by_name ?? "—"}
                    </RowLabel>,
                    // One checker's sheet already names who rejected it.
                    target.checkerId === undefined ? (
                      <RowLabel key="rejected" label="rejected by">
                        {item.rejected_by_name}
                      </RowLabel>
                    ) : null,
                  ]}
                  text={item.reason}
                />
              </button>
            </li>
          ))}
        </ServiceGroup>
      ))}
    </div>
  );
};

export const useOpenQcRejectsSheet = () => {
  const openSheet = useSheet((s) => s.openSheet);
  const open = (target: QcRejectsTarget, serviceId?: number | null) =>
    openSheet({
      title: "QC Rejects",
      description: rangeLabel(target.from, target.to),
      content: () => (
        <QcRejectsList
          target={target}
          openServiceId={serviceId}
          back={{
            label: "QC Rejects",
            onClick: (next) => open(target, next),
          }}
        />
      ),
    });
  return open;
};
