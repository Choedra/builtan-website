"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { routes } from "@/config/routes";
import { useSession } from "@/features/auth/hooks/useSession";
import { useBusinessDetails } from "../hooks/useBusinessDetails";
import { useProjects } from "../hooks/useProjects";
import { useServices } from "../hooks/useServices";
import { useAuditLogs, useStaffClients, useUsers } from "../hooks/useUsers";
import type { UserView } from "../types/users";
import { ActivityList } from "./ActivityList";
import { Icon, type IconName } from "./icons";
import { Delta, MetricCard } from "./MetricCard";
import { EmptyState, LoadState, PageHeader } from "./parts";
import { SignupsChart } from "./SignupsChart";
import s from "./admin.module.css";

const firstName = (name?: string) => name?.trim().split(/\s+/)[0] || null;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const today = new Intl.DateTimeFormat("en-AU", { weekday: "long", day: "numeric", month: "long" });

/** Accounts created this calendar month and last calendar month. */
function monthCounts(users: UserView[]) {
  const now = new Date();
  const thisStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const lastStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
  let current = 0;
  let previous = 0;
  for (const u of users) {
    const t = new Date(u.createdAt).getTime();
    if (t >= thisStart) current += 1;
    else if (t >= lastStart) previous += 1;
  }
  return { current, previous };
}

export function OverviewPage() {
  const { user } = useSession();
  const role = user?.role ?? "client";
  const name = firstName(user?.name);

  return (
    <>
      <PageHeader title="Overview" />
      <div className={s.greeting}>
        <h2 className={s.greetingTitle}>{name ? `Hello, ${name}` : "Welcome back"}</h2>
        <p className={s.greetingText}>{today.format(new Date())}</p>
      </div>
      {role === "admin" && <AdminOverview />}
      {role === "staff" && <StaffOverview />}
      {role === "client" && (
        <EmptyState
          title="Your jobs will appear here"
          text="Once Builtan starts a job for you, you’ll be able to follow its progress here. In the meantime, keep your contact details up to date."
          action={
            <Link href={routes.dashboard.profile} className={s.cardLink}>
              Go to my profile <Icon name="arrowRight" size={14} />
            </Link>
          }
        />
      )}
    </>
  );
}

function AdminOverview() {
  const staff = useUsers("staff", "");
  const clients = useUsers("client", "");
  const services = useServices();
  const projects = useProjects();
  const audit = useAuditLogs(0, "");
  const { business } = useBusinessDetails();

  const months = monthCounts(clients.users);
  const activeStaff = staff.users.filter((u) => u.status === "active").length;
  const activeClients = clients.users.filter((u) => u.status === "active").length;
  const shownServices = services.services.filter((x) => x.active).length;
  const shownProjects = projects.projects.filter((x) => x.active).length;
  // Raw page requests are noise here; the audit log still lists them.
  const activity = (audit.result?.data ?? []).filter((e) => e.action !== "HTTP_REQUEST").slice(0, 8);

  return (
    <>
      <dl className={s.metrics}>
        <MetricCard
          primary
          label="New clients this month"
          value={months.current}
          note={<Delta current={months.current} previous={months.previous} period="last month" />}
          isPending={clients.isPending}
          failed={!!clients.error}
        />
        <MetricCard
          label="Clients"
          value={clients.users.length}
          note={`${activeClients} active`}
          isPending={clients.isPending}
          failed={!!clients.error}
        />
        <MetricCard
          label="Active staff"
          value={activeStaff}
          note={`of ${plural(staff.users.length, "staff account")}`}
          isPending={staff.isPending}
          failed={!!staff.error}
        />
        <MetricCard
          label="Services on website"
          value={shownServices}
          note={`of ${plural(services.services.length, "service")}`}
          isPending={services.isPending}
          failed={!!services.error}
        />
      </dl>

      <div className={s.overviewGrid}>
        <div className={s.mainCol}>
          <Card title="Client sign-ups" sub="Accounts created on the website, per week" link={{ href: routes.dashboard.users, label: "View clients" }}>
            <LoadState isPending={clients.isPending} error={clients.error} onRetry={clients.refetch}>
              <SignupsChart dates={clients.users.map((u) => u.createdAt)} />
            </LoadState>
          </Card>

          <Card title="Recent activity" sub="Sign-ins and changes across the workspace" link={{ href: routes.dashboard.audit, label: "View audit log" }}>
            <LoadState isPending={audit.isPending} error={audit.error} onRetry={audit.refetch}>
              {activity.length > 0 ? (
                <ActivityList entries={activity} />
              ) : (
                <p className={s.cardEmpty}>Nothing recorded yet. Sign-ins and edits will be listed here.</p>
              )}
            </LoadState>
          </Card>
        </div>

        <div className={s.sideCol}>
          <Card title="Website" sub="What visitors see on builtan.com.au" link={{ href: routes.dashboard.settings, label: "All pages" }}>
            <dl className={s.facts}>
              <Fact label="Services shown" value={services.isPending ? "…" : `${shownServices} of ${services.services.length}`} />
              <Fact label="Project photos" value={projects.isPending ? "…" : `${shownProjects} of ${projects.projects.length}`} />
              <Fact label="Phone" value={business?.phone ?? "…"} />
              <Fact label="Email" value={business?.email ?? "…"} />
            </dl>
            <ul className={s.quickLinks}>
              <QuickLink href={routes.dashboard.website.homePage} icon="home" label="Edit home page" />
              <QuickLink href={routes.dashboard.website.services} icon="services" label="Edit services" />
              <QuickLink href={routes.dashboard.website.projects} icon="projects" label="Add a project" />
              <QuickLink href={routes.dashboard.website.details} icon="phone" label="Contact details" />
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

function StaffOverview() {
  const clients = useStaffClients("");
  const months = monthCounts(clients.users);
  const recent = [...clients.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

  return (
    <>
      <dl className={s.metrics}>
        <MetricCard
          primary
          label="New clients this month"
          value={months.current}
          note={<Delta current={months.current} previous={months.previous} period="last month" />}
          isPending={clients.isPending}
          failed={!!clients.error}
        />
        <MetricCard label="Clients" value={clients.users.length} note="who have an account" isPending={clients.isPending} failed={!!clients.error} />
      </dl>
      <div className={s.overviewGrid}>
        <div className={s.mainCol}>
          <Card title="Client sign-ups" sub="Accounts created on the website, per week" link={{ href: routes.dashboard.clients, label: "View clients" }}>
            <LoadState isPending={clients.isPending} error={clients.error} onRetry={clients.refetch}>
              <SignupsChart dates={clients.users.map((u) => u.createdAt)} />
            </LoadState>
          </Card>
        </div>
        <div className={s.sideCol}>
          <Card title="Newest clients">
            <LoadState isPending={clients.isPending} error={clients.error} onRetry={clients.refetch}>
              {recent.length === 0 ? (
                <p className={s.cardEmpty}>No clients yet.</p>
              ) : (
                <dl className={s.facts}>
                  {recent.map((c) => (
                    <Fact key={c.id} label={c.name} value={new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short" }).format(new Date(c.createdAt))} />
                  ))}
                </dl>
              )}
            </LoadState>
          </Card>
        </div>
      </div>
    </>
  );
}

function Card({ title, sub, link, children }: { title: string; sub?: string; link?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section className={s.card} aria-label={title}>
      <div className={s.cardHead}>
        <div>
          <h3 className={s.cardTitle}>{title}</h3>
          {sub && <p className={s.cardSub}>{sub}</p>}
        </div>
        {link && (
          <Link href={link.href} className={s.cardLink}>
            {link.label} <Icon name="arrowRight" size={14} />
          </Link>
        )}
      </div>
      <div className={s.cardBody}>{children}</div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className={s.fact}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function QuickLink({ href, icon, label }: { href: string; icon: IconName; label: string }) {
  return (
    <li>
      <Link href={href} className={s.quickLink}>
        <Icon name={icon} size={16} />
        {label}
      </Link>
    </li>
  );
}
