import type { AuditEntry } from "../types/users";
import { actionLabel, outcomeText } from "./auditLabels";
import { formatWhen } from "./parts";
import s from "./admin.module.css";

const rtf = new Intl.RelativeTimeFormat("en-AU", { numeric: "auto" });

function ago(iso: string) {
  const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}

const tone = { SUCCESS: s.badgeOn, FAILED: s.badgeBad, DENIED: s.badgeWarn } as const;

/** The latest audit entries, newest first. */
export function ActivityList({ entries }: { entries: AuditEntry[] }) {
  return (
    <ul className={s.activity}>
      {entries.map((e) => (
        <li key={e.id} className={s.activityItem}>
          <div>
            <p className={s.activityWhat}>{actionLabel(e.action)}</p>
            <p className={s.activityWho}>{e.userEmail ?? "Not signed in"}</p>
          </div>
          <span className={`${s.badge} ${tone[e.outcome]}`}>{outcomeText[e.outcome]}</span>
          <time className={s.activityWhen} dateTime={e.occurredAt} title={formatWhen(e.occurredAt)}>
            {ago(e.occurredAt)}
          </time>
        </li>
      ))}
    </ul>
  );
}
