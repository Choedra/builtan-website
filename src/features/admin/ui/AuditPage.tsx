"use client";

import { useState } from "react";
import { SelectField } from "@/features/shared/components/Fields";
import { useAuditLogs } from "../hooks/useUsers";
import { actionLabel, outcomeText, outcomeTone } from "./auditLabels";
import { Cards, CellNote, DataTable, ListToolbar, Pager, RowBadge } from "./kit";
import { EmptyState, LoadState, PageHeader, formatWhen } from "./parts";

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
      <Cards>
        <ListToolbar>
          <SelectField
            label="Show"
            options={ACTIONS}
            value={action || "All actions"}
            onChange={(e) => {
              setAction(e.target.value === "All actions" ? "" : e.target.value);
              setPage(0);
            }}
          />
        </ListToolbar>
        <LoadState isPending={isPending} error={error} onRetry={refetch}>
          {result && (
            <>
              {result.data.length === 0 ? (
                <EmptyState
                  title={action ? "Nothing recorded for this action" : "Nothing recorded yet"}
                  text={action ? "Choose “All actions” to see everything." : "Sign-ins, edits and changes will be listed here as they happen."}
                />
              ) : (
                <DataTable>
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
                        <td>{formatWhen(e.occurredAt)}</td>
                        <td>
                          {e.userEmail ?? "Not signed in"}
                          {e.userRole && <CellNote>{e.userRole}</CellNote>}
                        </td>
                        <td data-wrap>
                          <strong title={e.action}>{actionLabel(e.action)}</strong>
                          <CellNote>
                            {[e.entityType && `${e.entityType}${e.entityId ? ` ${e.entityId}` : ""}`, e.method && e.path && `${e.method} ${e.path}`, e.status]
                              .filter(Boolean)
                              .join(" · ")}
                          </CellNote>
                          {e.details && <CellNote>{e.details}</CellNote>}
                        </td>
                        <td>
                          <RowBadge tone={outcomeTone[e.outcome]}>{outcomeText[e.outcome]}</RowBadge>
                        </td>
                        <td>{e.ipAddress}</td>
                        <td>{e.location}</td>
                      </tr>
                    ))}
                  </tbody>
                </DataTable>
              )}
              <Pager
                label={`Page ${result.page + 1} of ${Math.max(result.totalPages, 1)} · ${result.total} entries`}
                onNewer={page > 0 ? () => setPage((p) => p - 1) : undefined}
                onOlder={page + 1 < result.totalPages ? () => setPage((p) => p + 1) : undefined}
              />
            </>
          )}
        </LoadState>
      </Cards>
    </>
  );
}
