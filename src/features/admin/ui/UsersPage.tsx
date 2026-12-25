"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, TextField, isEmail } from "@/features/shared/components/Fields";
import { useCreateStaff, useResetStaffPassword, useSetUserStatus, useUpdateStaff, useUsers } from "../hooks/useUsers";
import type { UserView } from "../types/users";
import {
  Cards,
  FieldGrid,
  ListRow,
  ListSearch,
  ListToolbar,
  RowBadge,
  RowEditorActions,
  RowList,
  SaveButton,
  SaveError,
  Segmented,
  Stack,
  formatSaved,
  useLeaveWarning,
  useScrollToError,
} from "./kit";
import { Avatar, ClientDetails, clientLine } from "./PersonParts";
import { EmptyState, LoadState, Notice, PageHeader, useNotice } from "./parts";

type Tab = "staff" | "client";

export function UsersPage() {
  const [tab, setTab] = useState<Tab>("staff");
  const [q, setQ] = useState("");
  /** Which row is open: a user's id, or "new" for the staff member being added. */
  const [open, setOpen] = useState<string | null>(null);
  const [openDirty, setOpenDirty] = useState(false);
  const { notice, show, clear } = useNotice();
  const { users, isPending, error, refetch } = useUsers(tab, q);
  const setStatus = useSetUserStatus();
  const reset = useResetStaffPassword();

  /** One row open at a time: ask before dropping unsaved changes in the row that's open. */
  function openRow(next: string | null) {
    if (openDirty && next !== open && !window.confirm("Discard the changes you haven’t saved?")) return false;
    setOpenDirty(false);
    setOpen(next);
    return true;
  }

  function switchTab(next: Tab) {
    if (openRow(null)) setTab(next);
  }

  function toggle(user: UserView) {
    const status = user.status === "active" ? "disabled" : "active";
    if (status === "disabled" && !window.confirm(`Turn off ${user.name}? They will be signed out and can’t sign in until you turn them back on.`)) return;
    setStatus.mutate(
      { id: user.id, status },
      {
        onSuccess: () => show(`${user.name} is now ${status === "active" ? "active" : "turned off"}.`),
        onError: (e) => show(e.message, "error"),
      },
    );
  }

  function resetPassword(user: UserView) {
    if (!window.confirm(`Email ${user.name} a new temporary password? Their current password will stop working.`)) return;
    reset.mutate(user.id, {
      onSuccess: ({ emailSent }) =>
        emailSent
          ? show(`A new temporary password was emailed to ${user.email}.`)
          : show("The password was reset but the email couldn’t be sent. Try again in a moment.", "error"),
      onError: (e) => show(e.message, "error"),
    });
  }

  const closeRow = () => {
    setOpenDirty(false);
    setOpen(null);
  };

  const addButton = (
    <Button variant="gold" onClick={() => openRow("new")}>
      Add staff member
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Users"
        lede="Add and manage staff. Clients manage their own details, so you can see them here but not edit them."
        actions={tab === "staff" ? addButton : undefined}
      />
      <Cards>
        <ListToolbar>
          <Segmented
            label="Type of user"
            options={[
              { value: "staff", label: "Staff" },
              { value: "client", label: "Clients" },
            ]}
            value={tab}
            onChange={switchTab}
          />
          <ListSearch value={q} onChange={setQ} />
        </ListToolbar>

        <Notice notice={notice} onDismiss={clear} />

        <LoadState isPending={isPending} error={error} onRetry={refetch}>
          {users.length === 0 && open !== "new" ? (
            <EmptyState
              title={q ? "No one matches that search" : tab === "staff" ? "No staff yet" : "No clients yet"}
              text={
                q
                  ? "Check the spelling, or search by email instead."
                  : tab === "staff"
                    ? "Add your team so they can sign in. Each person gets a temporary password by email."
                    : "Clients appear here once they create an account on the website."
              }
              action={!q && tab === "staff" ? addButton : undefined}
            />
          ) : (
            <RowList>
              {open === "new" && (
                <ListRow title="New staff member" open editorId="staff-new" actions={null}>
                  <StaffForm
                    onDirtyChange={setOpenDirty}
                    onCancel={() => openRow(null)}
                    onDone={(emailSent, email) => {
                      closeRow();
                      if (emailSent)
                        show(`Account created. A temporary password was emailed to ${email}. They must choose their own password when they first sign in.`);
                      else show(`Account created, but the email to ${email} couldn’t be sent. Use “Reset password” to try again.`, "error");
                    }}
                  />
                </ListRow>
              )}
              {users.map((u) => {
                const isOpen = open === u.id;
                const id = `user-${u.id}`;
                const off = u.status === "disabled";
                const statusButton = (
                  <Button variant="quiet" size="sm" onClick={() => toggle(u)} disabled={setStatus.isPending}>
                    {off ? "Turn on" : "Turn off"}
                  </Button>
                );
                const openButton = (
                  <Button variant="quiet" size="sm" aria-expanded={isOpen} aria-controls={id} onClick={() => openRow(isOpen ? null : u.id)}>
                    {isOpen ? "Close" : tab === "staff" ? "Edit" : "View"}
                  </Button>
                );

                if (tab === "client") {
                  return (
                    <ListRow
                      key={u.id}
                      lead={<Avatar user={u} />}
                      title={u.name}
                      text={clientLine(u)}
                      muted={off}
                      badges={off && <RowBadge tone="bad">Turned off</RowBadge>}
                      open={isOpen}
                      editorId={id}
                      actions={
                        <>
                          {statusButton}
                          {openButton}
                        </>
                      }
                    >
                      <ClientDetails client={u} />
                    </ListRow>
                  );
                }

                return (
                  <ListRow
                    key={u.id}
                    lead={<Avatar user={u} />}
                    title={u.name}
                    text={`${u.email} · ${u.lastLoginAt ? `Last sign-in ${formatSaved(u.lastLoginAt)}` : "Never signed in"}`}
                    muted={off}
                    badges={
                      <>
                        {off && <RowBadge tone="bad">Turned off</RowBadge>}
                        {u.mustChangePassword && <RowBadge tone="warn">No password yet</RowBadge>}
                      </>
                    }
                    open={isOpen}
                    editorId={id}
                    actions={
                      <>
                        <Button variant="quiet" size="sm" onClick={() => resetPassword(u)} disabled={reset.isPending}>
                          Reset password
                        </Button>
                        {statusButton}
                        {openButton}
                      </>
                    }
                  >
                    <StaffForm
                      staff={u}
                      onDirtyChange={setOpenDirty}
                      onCancel={() => openRow(null)}
                      onDone={() => {
                        closeRow();
                        show(`Saved. ${u.name}’s details are updated.`);
                      }}
                    />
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

type Errors = Partial<Record<"name" | "email", string>>;

function StaffForm({
  staff,
  onDirtyChange,
  onDone,
  onCancel,
}: {
  staff?: UserView;
  onDirtyChange: (dirty: boolean) => void;
  onDone: (emailSent: boolean, email: string) => void;
  onCancel: () => void;
}) {
  const create = useCreateStaff();
  const update = useUpdateStaff();
  const [name, setName] = useState(staff?.name ?? "");
  const [email, setEmail] = useState(staff?.email ?? "");
  const [phone, setPhone] = useState(staff?.phone ?? "");
  const [address, setAddress] = useState(staff?.address ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const { formRef, scrollToError } = useScrollToError();
  const mutation = staff ? update : create;

  const dirty = staff
    ? name !== staff.name || email !== (staff.email ?? "") || phone !== (staff.phone ?? "") || address !== (staff.address ?? "")
    : !!(name || email || phone || address);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  const leaveDialog = useLeaveWarning(dirty && !mutation.isPending);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the staff member’s name.";
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length) return scrollToError();

    const input = { name: name.trim(), email: email.trim(), phone: phone.trim(), address: address.trim() };
    if (staff) update.mutate({ id: staff.id, input }, { onSuccess: () => onDone(true, input.email) });
    else create.mutate(input, { onSuccess: (r) => onDone(r.emailSent, input.email) });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      {leaveDialog}
      <Stack>
        <FieldGrid>
          <TextField
            label="Full name"
            autoFocus
            value={name}
            maxLength={120}
            error={errors.name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((x) => ({ ...x, name: undefined }));
            }}
          />
          <TextField
            label="Email"
            type="email"
            value={email}
            error={errors.email}
            hint={staff ? "They sign in with this address." : "A temporary password is emailed here. They choose their own at first sign-in."}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((x) => ({ ...x, email: undefined }));
            }}
          />
          <TextField label="Phone" type="tel" value={phone} maxLength={40} onChange={(e) => setPhone(e.target.value)} />
          <TextField label="Address" value={address} maxLength={255} onChange={(e) => setAddress(e.target.value)} />
        </FieldGrid>
        {mutation.error && <SaveError message={mutation.error.message} />}
        <RowEditorActions>
          <SaveButton dirty={dirty} pending={mutation.isPending} label={staff ? "Save changes" : "Create and email password"} />
          <Button variant="quiet" onClick={onCancel}>
            Cancel
          </Button>
        </RowEditorActions>
      </Stack>
    </form>
  );
}
