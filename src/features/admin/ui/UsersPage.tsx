"use client";

import { useState, type FormEvent } from "react";
import { Button, TextField, isEmail } from "@/features/shared/components/Fields";
import {
  useCreateStaff,
  useResetStaffPassword,
  useSetUserStatus,
  useUpdateStaff,
  useUsers,
} from "../hooks/useUsers";
import type { UserView } from "../types/users";
import { Avatar, ClientDetails, ClientRow } from "./PersonParts";
import { Dialog, EmptyState, LoadState, PageHeader, formatWhen } from "./parts";
import a from "./admin.module.css";
import s from "./people.module.css";

type Tab = "staff" | "client";

export function UsersPage() {
  const [tab, setTab] = useState<Tab>("staff");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<UserView | null>(null);
  const [viewing, setViewing] = useState<UserView | null>(null);
  const [notice, setNotice] = useState<{ text: string; warn?: boolean } | null>(null);
  const { users, isPending, error, refetch } = useUsers(tab, q);
  const setStatus = useSetUserStatus();
  const reset = useResetStaffPassword();

  function toggle(user: UserView) {
    const status = user.status === "active" ? "disabled" : "active";
    if (status === "disabled" && !window.confirm(`Turn off ${user.name}? They will be signed out and can’t sign in until you turn them back on.`)) return;
    setStatus.mutate(
      { id: user.id, status },
      { onSuccess: () => setNotice({ text: `${user.name} is now ${status === "active" ? "active" : "turned off"}.` }), onError: (e) => setNotice({ text: e.message, warn: true }) },
    );
  }

  function resetPassword(user: UserView) {
    if (!window.confirm(`Email ${user.name} a new temporary password? Their current password will stop working.`)) return;
    reset.mutate(user.id, {
      onSuccess: ({ emailSent }) =>
        setNotice(emailSent ? { text: `A new temporary password was emailed to ${user.email}.` } : { text: "The password was reset but the email couldn’t be sent. Try again in a moment.", warn: true }),
      onError: (e) => setNotice({ text: e.message, warn: true }),
    });
  }

  return (
    <>
      <PageHeader
        title="Users"
        lede="Add and manage staff. Clients sign themselves up and manage their own details, so you can see them here but not edit them."
        actions={tab === "staff" ? <Button onClick={() => setAdding(true)}>Add staff member</Button> : undefined}
      />

      <div className={s.toolbar}>
        <div className={s.tabs} role="group" aria-label="Type of user">
          <button type="button" className={s.tab} aria-pressed={tab === "staff"} onClick={() => setTab("staff")}>Staff</button>
          <button type="button" className={s.tab} aria-pressed={tab === "client"} onClick={() => setTab("client")}>Clients</button>
        </div>
        <div className={s.search}>
          <TextField label="Search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or email" />
        </div>
      </div>

      {notice && (
        <p className={`${s.notice} ${notice.warn ? s.noticeWarn : ""}`} role="status">
          {notice.text}
        </p>
      )}

      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {users.length === 0 ? (
          <EmptyState
            title={q ? "No one matches that search" : tab === "staff" ? "No staff yet" : "No clients yet"}
            text={
              q
                ? "Check the spelling, or search by email instead."
                : tab === "staff"
                  ? "Add your team so they can sign in. Each person gets a temporary password by email."
                  : "Clients appear here once they create an account on the website."
            }
            action={!q && tab === "staff" ? <Button onClick={() => setAdding(true)}>Add staff member</Button> : undefined}
          />
        ) : tab === "client" ? (
          <ul className={s.list}>
            {users.map((c) => (
              <ClientRow
                key={c.id}
                client={c}
                onView={() => setViewing(c)}
                extra={
                  <Button variant="quiet" size="sm" onClick={() => toggle(c)} disabled={setStatus.isPending}>
                    {c.status === "active" ? "Turn off" : "Turn on"}
                  </Button>
                }
              />
            ))}
          </ul>
        ) : (
          <ul className={s.list}>
            {users.map((u) => (
              <li key={u.id} className={s.person}>
                <Avatar user={u} />
                <div>
                  <p className={s.name}>{u.name}</p>
                  <p className={s.sub}>{u.email}</p>
                  <p className={s.sub}>{u.phone ?? "No phone"} · {u.lastLoginAt ? `Last sign-in ${formatWhen(u.lastLoginAt)}` : "Never signed in"}</p>
                  <div className={s.badges}>
                    {u.status === "disabled" && <span className={`${s.badge} ${s.badgeOff}`}>Turned off</span>}
                    {u.mustChangePassword && <span className={`${s.badge} ${s.badgeWarn}`}>Hasn’t chosen a password yet</span>}
                  </div>
                </div>
                <div className={s.actions}>
                  <Button variant="quiet" size="sm" onClick={() => setEditing(u)}>Edit</Button>
                  <Button variant="quiet" size="sm" onClick={() => resetPassword(u)} disabled={reset.isPending}>Reset password</Button>
                  <Button variant="quiet" size="sm" onClick={() => toggle(u)} disabled={setStatus.isPending}>
                    {u.status === "active" ? "Turn off" : "Turn on"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </LoadState>

      <Dialog open={adding} onClose={() => setAdding(false)} title="Add staff member">
        <StaffForm
          onDone={(emailSent, email) => {
            setAdding(false);
            setNotice(
              emailSent
                ? { text: `Account created. A temporary password was emailed to ${email}. They must choose their own password when they first sign in.` }
                : { text: `Account created, but the email to ${email} couldn’t be sent. Use “Reset password” to try again.`, warn: true },
            );
          }}
        />
      </Dialog>

      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing ? `Edit ${editing.name}` : "Edit staff member"}>
        {editing && <StaffForm staff={editing} onDone={() => { setEditing(null); setNotice({ text: "Saved." }); }} />}
      </Dialog>

      <Dialog open={!!viewing} onClose={() => setViewing(null)} title={viewing ? viewing.name : "Client"}>
        {viewing && <ClientDetails client={viewing} />}
      </Dialog>
    </>
  );
}

type Errors = Partial<Record<"name" | "email", string>>;

function StaffForm({ staff, onDone }: { staff?: UserView; onDone: (emailSent: boolean, email: string) => void }) {
  const create = useCreateStaff();
  const update = useUpdateStaff();
  const [name, setName] = useState(staff?.name ?? "");
  const [email, setEmail] = useState(staff?.email ?? "");
  const [phone, setPhone] = useState(staff?.phone ?? "");
  const [address, setAddress] = useState(staff?.address ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const mutation = staff ? update : create;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the staff member’s name.";
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const input = { name: name.trim(), email: email.trim(), phone: phone.trim(), address: address.trim() };
    if (staff) update.mutate({ id: staff.id, input }, { onSuccess: () => onDone(true, input.email) });
    else create.mutate(input, { onSuccess: (r) => onDone(r.emailSent, input.email) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={a.dialogBody}>
      <TextField label="Full name" value={name} maxLength={120} error={errors.name} onChange={(e) => setName(e.target.value)} />
      <TextField
        label="Email"
        type="email"
        value={email}
        error={errors.email}
        hint={staff ? "They sign in with this address." : "A temporary password is emailed here. They choose their own at first sign-in."}
        onChange={(e) => setEmail(e.target.value)}
      />
      <TextField label="Phone" type="tel" value={phone} maxLength={40} onChange={(e) => setPhone(e.target.value)} />
      <TextField label="Address" value={address} maxLength={255} onChange={(e) => setAddress(e.target.value)} />
      {mutation.error && (
        <p className={a.saveError} role="alert">
          {mutation.error.message}
        </p>
      )}
      <div className={a.dialogActions}>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : staff ? "Save changes" : "Create and email password"}
        </Button>
      </div>
    </form>
  );
}
