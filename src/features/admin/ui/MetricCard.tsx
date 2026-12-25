import type { ReactNode } from "react";
import s from "./admin.module.css";

/** One figure in the overview's metric strip. Shows a skeleton while loading and a dash if it failed. */
export function MetricCard({
  label,
  value,
  note,
  isPending = false,
  failed = false,
  primary = false,
}: {
  label: string;
  value: number | string;
  note?: ReactNode;
  isPending?: boolean;
  failed?: boolean;
  primary?: boolean;
}) {
  return (
    <div className={`${s.metric} ${primary ? s.metricPrimary : ""}`}>
      <dt className={s.metricLabel}>{label}</dt>
      <dd className={s.metricValue} data-num="">
        {isPending ? <span className={s.metricSkeleton} aria-label="Loading" /> : failed ? "—" : value}
      </dd>
      {!isPending && <dd className={s.metricNote}>{failed ? "Couldn’t load" : note}</dd>}
    </div>
  );
}

/** "+2 vs last month" style comparison. Only shown when there is a previous period to compare with. */
export function Delta({ current, previous, period }: { current: number; previous: number; period: string }) {
  const diff = current - previous;
  if (diff === 0) return <>Same as {period}</>;
  return (
    <>
      <span className={diff > 0 ? s.deltaUp : s.deltaDown}>
        {diff > 0 ? "▲" : "▼"} {Math.abs(diff)}
      </span>{" "}
      vs {period}
    </>
  );
}
