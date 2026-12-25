"use client";

import { useState } from "react";
import { TextField } from "@/features/shared/components/Fields";
import { useStaffClients } from "../hooks/useUsers";
import type { UserView } from "../types/users";
import { ClientDetails, ClientRow } from "./PersonParts";
import { Dialog, EmptyState, LoadState, PageHeader } from "./parts";
import s from "./people.module.css";

/** Staff view of clients. Contact details a client has hidden stay hidden here. */
export function ClientsPage() {
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState<UserView | null>(null);
  const { users, isPending, error, refetch } = useStaffClients(q);

  return (
    <>
      <PageHeader title="Clients" lede="The people who send you work. Some contact details may be hidden: that’s their choice." />
      <div className={s.toolbar}>
        <div className={s.search}>
          <TextField label="Search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or email" />
        </div>
      </div>
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {users.length === 0 ? (
          <EmptyState
            title={q ? "No one matches that search" : "No clients yet"}
            text={q ? "Check the spelling, or search by email instead." : "Clients appear here once they create an account on the website."}
          />
        ) : (
          <ul className={s.list}>
            {users.map((c) => (
              <ClientRow key={c.id} client={c} onView={() => setViewing(c)} />
            ))}
          </ul>
        )}
      </LoadState>
      <Dialog open={!!viewing} onClose={() => setViewing(null)} title={viewing ? viewing.name : "Client"}>
        {viewing && <ClientDetails client={viewing} />}
      </Dialog>
    </>
  );
}
