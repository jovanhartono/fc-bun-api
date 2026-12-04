import {
  dateAxis,
  headParts,
  ReportChart,
  valueAt,
} from "@/features/reports/components/report-chart";
import type { ChartSeries } from "@/features/reports/components/report-chart";
import { numberFormatter } from "@/features/reports/utils/format";
import { QC_COLORS } from "@/features/reports/utils/palette";

interface CheckDayRow {
  label: string;
  passes: number;
  qc_rejects: number;
}

interface PileDayRow extends CheckDayRow {
  arrived: number;
}

type ChartBucket = "day" | "week";

interface CheckerChecksChartProps {
  rows: CheckDayRow[];
  bucket: ChartBucket;
}

interface QcPileChartProps {
  rows: PileDayRow[];
  bucket: ChartBucket;
}

const count = (value: number) => numberFormatter.format(value);

const axisCount = (value: number) =>
  value < 0 ? `−${count(-value)}` : count(value);

const signedCount = (value: number) =>
  value > 0 ? `+${count(value)}` : axisCount(value);

// A checker's own chart: their passes and QC rejects stacked.
export const CheckerChecksChart = ({
  rows,
  bucket,
}: CheckerChecksChartProps) => {
  const axis = dateAxis(bucket);
  const labels = rows.map((row) => row.label);
  const checked: ChartSeries[] = [
    {
      key: "passes",
      name: "Passed",
      color: QC_COLORS.passes,
      values: rows.map((row) => row.passes),
    },
    {
      key: "qc_rejects",
      name: "QC rejects",
      color: QC_COLORS.qcRejects,
      values: rows.map((row) => row.qc_rejects),
    },
  ];

  return (
    <ReportChart
      labels={labels}
      axis={axis}
      groups={[checked]}
      formatAxis={count}
      head={(index) => {
        const day = index === null ? null : axis.title(labels[index]);
        return {
          label: day ?? "Checks",
          value: count(checked.reduce((sum, s) => sum + valueAt(s, index), 0)),
          caption: day === null ? undefined : "Checks",
          parts: headParts(checked, index, count),
        };
      }}
    />
  );
};

// How much the pile on the QC shelf grew (red, up) or shrank (green, down) each
// day: Items that arrived minus Items checked.
export const QcPileChart = ({ rows, bucket }: QcPileChartProps) => {
  const axis = dateAxis(bucket);
  const labels = rows.map((row) => row.label);
  const arrived = rows.map((row) => row.arrived);
  const checks = rows.map((row) => row.passes + row.qc_rejects);
  const net = rows.map((_, i) => arrived[i] - checks[i]);
  const pile: ChartSeries[] = [
    {
      key: "grew",
      name: "Grew",
      color: QC_COLORS.grew,
      values: net.map((value) => Math.max(value, 0)),
    },
    {
      key: "shrank",
      name: "Shrank",
      color: QC_COLORS.shrank,
      values: net.map((value) => Math.min(value, 0)),
    },
  ];

  return (
    <ReportChart
      labels={labels}
      axis={axis}
      groups={[pile]}
      formatAxis={axisCount}
      hasData={arrived.some((value, i) => value + checks[i] > 0)}
      head={(index) => ({
        label: index === null ? "Pile" : axis.title(labels[index]),
        value: signedCount(pile.reduce((sum, s) => sum + valueAt(s, index), 0)),
        unit: "Items",
        caption:
          index === null
            ? "Arrived minus checked"
            : `${count(arrived[index])} arrived · ${count(checks[index])} checked`,
        parts: headParts(pile, index, signedCount),
      })}
    />
  );
};
