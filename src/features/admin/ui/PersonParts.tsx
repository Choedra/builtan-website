"use client";

import type { UserView } from "../types/users";
import { formatWhen } from "./parts";
import s from "./people.module.css";

export function Avatar({ user }: { user: Pick<UserView, "name" | "photoUrl"> }) {
  if (user.photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.photoUrl} alt="" className={s.avatar} />;
  }
  return (
    <span className={s.initials} aria-hidden="true">
      {user.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** One line for a client's row: email and phone, saying so where the client has hidden them. */
export function clientLine(client: UserView) {
  const email = client.email ?? "Email hidden by the client";
  const phone = client.phone ?? (client.hidePhone ? "Phone hidden by the client" : "No phone");
  return `${email} · ${phone}`;
}

function Hidden() {
  return <span className={s.hidden}>Hidden by the client</span>;
}

/** Read-only details. Used for clients: only the client can change them. */
export function ClientDetails({ client }: { client: UserView }) {
  return (
    <>
      <dl className={s.details}>
        <dt>Name</dt>
        <dd>{client.name}</dd>
        <dt>Email</dt>
        <dd>{client.email ?? <Hidden />}</dd>
        <dt>Phone</dt>
        <dd>{client.phone ?? (client.hidePhone ? <Hidden /> : "Not given")}</dd>
        <dt>Address</dt>
        <dd>{client.address ?? (client.hideAddress ? <Hidden /> : "Not given")}</dd>
        <dt>Joined</dt>
        <dd>{formatWhen(client.createdAt)}</dd>
        <dt>Last sign-in</dt>
        <dd>{client.lastLoginAt ? formatWhen(client.lastLoginAt) : "Never"}</dd>
        <dt>Account</dt>
        <dd>{client.status === "active" ? "Active" : "Turned off"}</dd>
      </dl>
      <p className={s.readOnly}>Client details are read-only. Clients update their own profile.</p>
    </>
  );
}
