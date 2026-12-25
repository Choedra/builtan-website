"use client";

import { useState } from "react";
import { Button, SelectField } from "@/features/shared/components/Fields";
import { useAuditLogs } from "../hooks/useUsers";
import { actionLabel, outcomeText, outcomeTone } from "./auditLabels";
import { EmptyState, LoadState, PageHeader, formatWhen } from "./parts";
import s from "./people.module.css";

const ACTIONS = [
  "All actions",
  "LOGIN_SUCCESS",
  "LOGIN_FAILED",
  "ACCOUNT_LOCKED",
  "LOGOUT",
  "REGISTER",
  "PASSWORD_CHANGED",
  "STAFF_CREATED",
  "USER_UPDATED",
  "USER_STATUS_CHANGED",
  "PASSWORD_RESET",
  "PROFILE_UPDATED",
  "CONTENT_UPDATED",
  "PROJECT_CREATED",
  "PROJECT_UPDATED",
  "PROJECT_DELETED",
  "PHOTO_UPLOADED",
  "ACCESS_DENIED",
  "HTTP_REQUEST",
];

/** Everything anyone did, with who, when, from which IP address and roughly where. */
export function AuditPage() {
  const [page, setPage] = useState(0);
  const [action, setAction] = useState("");
  const { result, isPending, error, refetch } = useAuditLogs(page, action);

  return (
    <>
      <PageHeader title="Audit log" lede="A permanent record of what each person did, from which IP address and where. Entries can’t be edited or deleted." />
      <div className={s.toolbar}>
        <SelectField
          label="Show"
          options={ACTIONS}
          value={action || "All actions"}
          onChange={(e) => {
            setAction(e.target.value === "All actions" ? "" : e.target.value);
            setPage(0);
          }}
        />
      </div>
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {result && (
          <>
            {result.data.length === 0 ? (
              <EmptyState
                title={action ? "Nothing recorded for this action" : "Nothing recorded yet"}
                text={action ? "Choose “All actions” to see everything." : "Sign-ins, edits and changes will be listed here as they happen."}
              />
            ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">When</th>
                    <th scope="col">Who</th>
                    <th scope="col">What</th>
                    <th scope="col">Result</th>
                    <th scope="col">IP address</th>
                    <th scope="col">Where</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((e) => (
                    <tr key={e.id}>
                      <td className={s.nowrap}>{formatWhen(e.occurredAt)}</td>
                      <td>
                        {e.userEmail ?? "Not signed in"}
                        {e.userRole && <div className={s.sub}>{e.userRole}</div>}
                      </td>
                      <td>
                        <strong title={e.action}>{actionLabel(e.action)}</strong>
                        <div className={s.sub}>
                          {[e.entityType && `${e.entityType}${e.entityId ? ` ${e.entityId}` : ""}`, e.method && e.path && `${e.method} ${e.path}`, e.status]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                        {e.details && <div className={s.sub}>{e.details}</div>}
                      </td>
                      <td>
                        <span className={s[outcomeTone[e.outcome]]}>{outcomeText[e.outcome]}</span>
                      </td>
                      <td>{e.ipAddress}</td>
                      <td>{e.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
            <div className={s.pager}>
              <Button variant="quiet" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Newer
              </Button>
              <span>
                Page {result.page + 1} of {Math.max(result.totalPages, 1)} · {result.total} entries
              </span>
              <Button variant="quiet" disabled={page + 1 >= result.totalPages} onClick={() => setPage((p) => p + 1)}>
                Older
              </Button>
            </div>
          </>
        )}
      </LoadState>
    </>
  );
}
