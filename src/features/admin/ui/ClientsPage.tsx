"use client";

import { useState } from "react";
import { Button } from "@/features/shared/components/Fields";
import { useStaffClients } from "../hooks/useUsers";
import { Cards, ListRow, ListSearch, ListToolbar, RowBadge, RowList } from "./kit";
import { Avatar, ClientDetails, clientLine } from "./PersonParts";
import { EmptyState, LoadState, PageHeader } from "./parts";

/** Staff view of clients. Contact details a client has hidden stay hidden here. */
export function ClientsPage() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const { users, isPending, error, refetch } = useStaffClients(q);

  return (
    <>
      <PageHeader title="Clients" lede="The people who send you work. Some contact details may be hidden: that’s their choice." />
      <Cards>
        <ListToolbar>
          <ListSearch value={q} onChange={setQ} />
        </ListToolbar>
        <LoadState isPending={isPending} error={error} onRetry={refetch}>
          {users.length === 0 ? (
            <EmptyState
              title={q ? "No one matches that search" : "No clients yet"}
              text={q ? "Check the spelling, or search by email instead." : "Clients appear here once they create an account on the website."}
            />
          ) : (
            <RowList>
              {users.map((c) => {
                const isOpen = open === c.id;
                return (
                  <ListRow
                    key={c.id}
                    lead={<Avatar user={c} />}
                    title={c.name}
                    text={clientLine(c)}
                    muted={c.status === "disabled"}
                    badges={c.status === "disabled" && <RowBadge tone="bad">Turned off</RowBadge>}
                    open={isOpen}
                    editorId={`client-${c.id}`}
                    actions={
                      <Button
                        variant="quiet"
                        size="sm"
                        aria-expanded={isOpen}
                        aria-controls={`client-${c.id}`}
                        onClick={() => setOpen(isOpen ? null : c.id)}
                      >
                        {isOpen ? "Close" : "View"}
                      </Button>
                    }
                  >
                    <ClientDetails client={c} />
                  </ListRow>
                );
              })}
            </RowList>
          )}
        </LoadState>
      </Cards>
    </>
  );
}
