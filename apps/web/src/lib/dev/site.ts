import * as demo from "../content/site.ts";
import type { Agent, AgentId, Project } from "../content/site.ts";

export * from "../content/site.ts";

const mode = import.meta.env.MODE;
const pick = <T>(list: readonly T[], worst: readonly T[]): T[] =>
  mode === "empty" ? [] : mode === "one" ? list.slice(0, 1) : [...worst];

export const PERSON =
  mode === "worst-case"
    ? {
        ...demo.PERSON,
        name: "Aleksandra Wiśniewska-Kowalczyk Montgomery III",
        role: "Senior Product Design Engineer, Platform Infrastructure",
        city: "Kota Administrasi Jakarta Selatan",
        location: "Kota Administrasi Jakarta Selatan, Daerah Khusus Ibukota Jakarta, Indonesia",
        now: "Now: rebuilding the Benachrichtigungseinstellungen for every dealer in the network",
        email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
        github: "northwind-industries-holdings-platform1",
      }
    : demo.PERSON;

export const NAV =
  mode === "worst-case"
    ? [
        { label: "Ausgewählte Arbeiten", href: "/#work", key: "work" },
        { label: "Benachrichtigungen", href: demo.DECISIONS.writingPath, key: "writing" },
        { label: "Đặng Thị Ngọc", href: "/stack", key: "stack" },
        { label: "E-Mail-Adresse", href: `mailto:${PERSON.email}`, key: "email" },
      ]
    : demo.NAV;

const [dealer, pipeline, fleet, sales] = demo.PROJECTS as [Project, Project, Project, Project];
const WORST_PROJECTS: Project[] = [
  {
    ...dealer,
    title: "Benachrichtigungseinstellungen und Händlerverwaltungssystem für Motorradhändler",
    description:
      "Sales, after-sales, lead follow-up, warranty claims and stock transfers for a dealer network of 1,284 branches in 38 provinces.",
    detail: {
      ...dealer.detail!,
      title: "Benachrichtigungseinstellungen und Händlerverwaltungssystem",
      meta: "September 2019 – December 2026 · Web app, mobile app, background workers",
      summary: "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved",
      tech: ["PHP", "EasyPanel", "customer-feedback-from-enterprise-onboarding-service", "PostgreSQL", "Redis", "Docker", "GitHub Actions", "TypeScript", "SvelteKit", "Playwright", "Terraform", "OpenTelemetry"],
    },
  },
  { ...pipeline, title: "CI", description: "王秀英" },
  { ...fleet, title: "Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz", description: "" },
  { ...sales, title: "نور الهدى عبد الرحمن", description: "<b>Sales</b> &amp; **field** staff 👩🏽‍💻" },
  { ...pipeline, id: "sales-tool", title: "Q3 Board Deck (revised) v12 [approved by legal].pdf" },
  { ...pipeline, id: "dealer", title: "Untitled" },
];
export const PROJECTS: Project[] = pick(demo.PROJECTS, WORST_PROJECTS.map((p, i) => (i < 4 ? p : { ...p, id: `extra-${i}` as Project["id"] })));

export const ABOUT = {
  experience: pick(demo.ABOUT.experience, [
    { years: "Sep 2019 – now", role: PERSON.role, company: "Northwind Industries Holdings International" },
    { years: "2018", role: "J", company: "Ó" },
    ...demo.ABOUT.experience,
  ]),
};

export const TOOLS = pick<{ name: string; logo: string; href: string; preview: string; logo2?: string }>(demo.TOOLS, [
  ...demo.TOOLS,
  { name: "Benachrichtigungseinstellungen für Unternehmenskunden", logo: "missing", href: "https://sub.department.region.example.test", preview: "missing" },
  { name: "J", logo: "bun", href: "https://example.com", preview: "missing" },
]);

export const KIT = pick<{ name: string; logo: string; note: string }>(demo.KIT, [
  { name: "Benachrichtigungseinstellungen", logo: "bun", note: "Scripts, fast installs, and everything nobody has moved to the new build yet" },
  { name: "J", logo: "missing", note: "" },
  ...demo.KIT,
]);

export const PLANNED_POSTS = pick<(typeof demo.PLANNED_POSTS)[number]>(
  [],
  [
    {
      slug: "planned-worst-case",
      title: "Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz, explained",
      description: "",
      date: "2027-12-31",
      readingTime: "128 min read",
      tags: ["Notes"],
    },
  ],
);

export const STAGE_CHAPTERS = demo.STAGE_CHAPTERS.map((c, i) =>
  mode === "worst-case" && i === 0
    ? {
        ...c,
        title: "Benachrichtigungseinstellungen und Bereitstellungsprozess",
        caption: `${c.caption} ${c.caption} https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a`,
      }
    : c,
);

export const AGENTS: Record<AgentId, Agent> =
  mode === "worst-case"
    ? {
        ...demo.AGENTS,
        FRIDAY: {
          ...demo.AGENTS.FRIDAY,
          role: "Benachrichtigungseinstellungen · builds features",
          skills: [...demo.AGENTS.FRIDAY.skills!, "customer-feedback-from-enterprise-onboarding-service-review"],
          run: ["$ open https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments"],
        },
        KAREN: { id: "KAREN", role: "", logos: [] },
      }
    : demo.AGENTS;
