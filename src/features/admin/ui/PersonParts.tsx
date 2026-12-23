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

export function Hidden() {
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

export function ClientRow({
  client,
  onView,
  extra,
}: {
  client: UserView;
  onView: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <li className={s.person}>
      <Avatar user={client} />
      <div>
        <p className={s.name}>{client.name}</p>
        <p className={s.sub}>{client.email ?? <Hidden />}</p>
        <p className={s.sub}>{client.phone ?? (client.hidePhone ? <Hidden /> : "No phone")}</p>
        {client.status === "disabled" && (
          <div className={s.badges}>
            <span className={`${s.badge} ${s.badgeOff}`}>Turned off</span>
          </div>
        )}
      </div>
      <div className={s.actions}>
        <button type="button" className="btn-quiet" onClick={onView} style={{ minHeight: 44, padding: "0 16px", border: "1.5px solid #2c3a33", borderRadius: 6, background: "transparent", fontWeight: 600, cursor: "pointer" }}>
          View
        </button>
        {extra}
      </div>
    </li>
  );
}
