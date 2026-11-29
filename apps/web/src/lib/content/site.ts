/**
 * All site copy in one place (docs/redesign-handoff/05-content-assets.md).
 * Open decisions from handoff §4 are switches here so they are easy to flip later.
 */

/** Production origin, for canonical URLs, Open Graph and the sitemap (prerender has no real host). */
export const SITE_URL = "https://febriannugroho.my.id";

export const DECISIONS = {
  /** §4.2 Writing route. Keep "/blog" until Febrian picks "/writing" (+ redirect). */
  writingPath: "/blog",
  /** §4.5 Old 2025 posts (React 19, Next.js 16, Tailwind OKLCH). Kept visible until decided. */
  showLegacyPosts: true,
} as const;

export const PERSON = {
  name: "Febrian Bayu Nugroho",
  role: "Software engineer",
  city: "Banjarmasin",
  location: "Banjarmasin, Indonesia",
  now: "Now: redesigning this site",
  email: "fbrnngrh@gmail.com",
  photo: "/images/profile-photo-2.webp",
  github: "fbrnngrh",
} as const;

export const SOCIALS = [
  // preview: screenshot name in /images/previews/<preview>.webp, shown on hover/focus
  { label: "GitHub", short: "GH", icon: "github", href: "https://github.com/fbrnngrh", preview: "github" },
  { label: "LinkedIn", short: "in", icon: "linkedin", href: "https://www.linkedin.com/in/febrian-bayu-nugroho-ba044a1a0/", preview: "linkedin" },
  { label: "Threads", short: "Th", icon: "threads", href: "https://www.threads.net/@febriannugroho.dev", preview: "threads" },
  { label: "Instagram", short: "IG", icon: "instagram", href: "https://www.instagram.com/febriannugroho.dev" },
] as const;

export const NAV = [
  { label: "Work", href: "/#work", key: "work" },
  { label: "Writing", href: DECISIONS.writingPath, key: "writing" },
  { label: "Stack", href: "/stack", key: "stack" },
  { label: "Email", href: `mailto:${PERSON.email}`, key: "email" },
] as const;

export type Accent = "fleet" | "ci" | "blue" | "orange";

export type ProjectId = "dealer" | "ci-cd" | "fleet" | "sales-tool";

export type Project = {
  id: ProjectId;
  title: string;
  description: string;
  glow: string;
  accent: Accent;
  detail?: {
    tag: string;
    meta: string;
    title: string;
    summary: string;
    /** paragraphs above the cover */
    intro: string[];
    /** short titled sections below the cover */
    sections: { title: string; body: string[] }[];
    tech: string[];
    writeUp?: string;
    draft?: boolean;
  };
  /** projects without a dialog link somewhere else */
  href?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "dealer",
    title: "Dealer management system",
    description: "Sales, after-sales and lead follow-up for a dealer network.",
    glow: "var(--glow-dealer)",
    accent: "blue",
    detail: {
      tag: "Dealer",
      meta: "2024 – now · Web app",
      title: "Dealer management system",
      summary: "Sales, after-sales and lead follow-up for a dealer network, in one web app.",
      intro: [
        "A motorcycle dealer network runs its sales, after-sales and lead follow-up from one web app.",
        "Leads are shared out to many dealers, and every follow-up has a deadline to keep. When the app changes, every dealer gets the change.",
      ],
      sections: [
        {
          title: "Shipping it safely.",
          body: [
            "I designed how the app deploys to staging and production.",
            "Every staging and production release now goes through that plan.",
          ],
        },
        {
          title: "Taking over a module.",
          body: ["I took over one module of the system and carry its changes from there."],
        },
        {
          title: "One feature, start to finish.",
          body: ["I built a sales feature end to end on my own, from the first version to the release."],
        },
      ],
      tech: ["PHP", "EasyPanel"],
      draft: true,
    },
  },
  {
    id: "ci-cd",
    title: "From manual deploys to CI/CD",
    description: "More than eight APIs moved to automated pipelines.",
    glow: "var(--glow-ci)",
    accent: "ci",
    detail: {
      tag: "CI/CD",
      meta: "2025 · Pipelines",
      title: "Deploy pipeline for 8+ APIs",
      summary: "From manual pulls on the server to pipelines that test, build and ship on every push.",
      intro: [
        "Shipping used to mean opening a terminal on the server, pulling the latest code and hoping nothing broke.",
        "That worked while there were only a few services. Past eight APIs, every release hung on a checklist nobody had written down, and one missed step meant a broken build in front of users.",
      ],
      sections: [
        {
          title: "The same path for every push.",
          body: [
            "GitHub Actions workflows run the tests, build a Docker image and deploy it to staging on EasyPanel.",
            "A release that holds up on staging is then promoted to production.",
          ],
        },
        {
          title: "Releases got boring.",
          body: [
            "Every push ships the same way, so nobody has to remember the steps any more.",
            "Rolling back is one click instead of a late night.",
          ],
        },
      ],
      tech: ["GitHub Actions", "Docker", "EasyPanel", "Bun"],
      writeUp: `${DECISIONS.writingPath}/from-manual-pulls-to-ci-cd`,
    },
  },
  {
    id: "fleet",
    title: "Fleet",
    description: "My home software factory of coding agents.",
    glow: "var(--glow-fleet)",
    accent: "fleet",
    href: "/stack",
  },
  {
    id: "sales-tool",
    title: "Sales Tool",
    description: "The mobile app sales staff use in the field.",
    glow: "var(--glow-sales)",
    accent: "orange",
    detail: {
      tag: "Mobile app",
      meta: "Mobile app · Backend",
      title: "Sales Tool",
      summary: "The app sales staff use in the field for prospects, follow-ups and monthly targets.",
      intro: [
        "Sales staff spend their day in the field, away from a desk.",
        "They needed one place on their phone for today's follow-ups, their prospects and how far they are from this month's target.",
      ],
      sections: [
        {
          title: "Two people, one app.",
          body: [
            "I built it with one colleague and wrote most of the backend.",
            "I now own its ongoing development.",
          ],
        },
        {
          title: "One screen to start the day.",
          body: ["Each salesperson opens a wallboard with today's tasks, their activity and their progress against target."],
        },
      ],
      tech: ["PHP", "Mobile app"],
      draft: true,
    },
  },
];

export const ABOUT = {
  experience: [
    { years: "2024–now", role: "Software engineer", company: "Trio Motor" },
    { years: "2023–2024", role: "Programmer intern", company: "Trio Motor" },
  ],
};

export const WRITING_INTRO = "Notes from shipping systems at work and running an agent fleet at home.";

export const WRITING_FILTERS = ["All", "Shipping", "Agents", "Design"] as const;
export type WritingTag = (typeof WRITING_FILTERS)[number];

/** Posts in the design that have no body in the repo yet (placeholder, handoff 05 §4). Both earlier
 *  placeholders are published now (content/blog); add an entry here to show a "coming soon" card. */
export const PLANNED_POSTS: readonly {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  tags: readonly string[];
}[] = [];

export const TOOLS = [
  { name: "T3 Code", logo: "t3code", href: "https://t3.codes", preview: "t3code" },
  { name: "Claude", logo: "claude", href: "https://claude.ai", preview: "claude" },
  { name: "Antigravity", logo: "antigravity", href: "https://antigravity.google", preview: "antigravity" },
  { name: "SvelteKit", logo: "svelte", href: "https://svelte.dev/docs/kit", preview: "sveltekit" },
  { name: "Docker + EasyPanel", logo: "docker", logo2: "easypanel", href: "https://easypanel.io", preview: "easypanel" },
  { name: "Figma", logo: "figma", href: "https://www.figma.com", preview: "figma" },
] as const;

export const KIT = [
  { name: "Antigravity", logo: "antigravity", note: "Trying new agent workflows" },
  { name: "PostgreSQL", logo: "postgresql", note: "Default database" },
  { name: "Bun", logo: "bun", note: "Scripts and fast installs" },
  { name: "Figma", logo: "figma", note: "Where this redesign started" },
  { name: "Notion", logo: "notion", note: "Notes and plans" },
] as const;

export const FOOTER = "Built with SvelteKit. Designed with Claude and a few design skills.";

/** Stage chapters (07-panggung-v3 §3). Shots live in components/stage/VideoStage.svelte; tone = html[data-stage]. */
export const STAGE_CHAPTERS = [
  {
    id: "fleet",
    title: "Fleet workflow",
    caption: "From an issue to a shipped PR: agents build and review, I approve the spec and the release.",
    link: { label: "Full fleet map", href: "/stack" },
  },
  {
    id: "ci",
    title: "CI/CD pipeline",
    caption: "Every change goes through the same checks, a Docker build and a deploy on EasyPanel.",
  },
  {
    id: "site",
    title: "How this site was built",
    caption: "Designed in Figma, built with SvelteKit, shipped in PR #1 and deployed to Cloudflare in PR #2.",
    link: { label: "How it was made", href: "/blog/redesigning-this-site-with-claude" },
  },
] as const satisfies readonly { id: string; title: string; caption: string; link?: { label: string; href: string } }[];

export type StageChapterId = (typeof STAGE_CHAPTERS)[number]["id"];

export type AgentId = "JARVIS" | "FRIDAY" | "ULTRON" | "EDITH" | "KAREN";

export type Agent = {
  id: AgentId;
  role: string;
  summary?: string;
  model?: string;
  stack?: string[];
  skills?: string[];
  run?: string[];
  logos: string[];
};

/** Only FRIDAY has final copy; the rest are placeholders (handoff 05 §4). */
export const AGENTS: Record<AgentId, Agent> = {
  JARVIS: {
    id: "JARVIS",
    role: "lead · orchestrator",
    summary: "Splits a spec into tickets, delegates each to a child agent, triages findings and ships without writing or committing code.",
    model: "Claude Opus",
    skills: ["grill-with-docs", "to-spec", "to-tickets"],
    run: ["$ spec: add account settings", "✓ 4 tickets · delegated in order", "→ all checks green · ready to ship"],
    logos: ["claude"],
  },
  FRIDAY: {
    id: "FRIDAY",
    role: "builds features",
    summary: "Takes a task from JARVIS, writes the change on its own branch and opens it for review.",
    model: "Claude",
    stack: ["SvelteKit", "Laravel", "TypeScript"],
    skills: ["tdd", "codebase-design", "prototype"],
    run: ["$ task: add retry to uploads", "✓ 3 files changed · 18 tests pass", "→ handed to ULTRON for review"],
    logos: ["claude", "svelte", "laravel", "typescript"],
  },
  ULTRON: {
    id: "ULTRON",
    role: "code review",
    summary: "Reviews every code change read-only against repo standards, the spec and security checks, then posts the review.",
    model: "Claude Opus",
    skills: ["code-review", "insecure-defaults", "security-audit"],
    run: ["$ review: PR adds settings page", "✓ standards · spec · auth checked", "→ 1 finding posted · read-only"],
    logos: ["claude", "github"],
  },
  EDITH: {
    id: "EDITH",
    role: "UI review · E2E",
    summary: "Reviews each screen read-only against an interface checklist and worst-case data, then runs the end-to-end gate.",
    model: "Claude Opus",
    skills: ["better-interface", "break-ui", "agent-browser"],
    run: ["$ review: settings screen + E2E", "✓ checklist · worst-case data", "→ E2E gate passed · read-only"],
    logos: ["claude", "tailwind"],
  },
  KAREN: {
    id: "KAREN",
    role: "copy · docs",
    summary: "Drafts UI copy, release notes and QA test cases from named sources, marks missing facts to check and never commits.",
    model: "Gemini 4 Neon · Antigravity",
    skills: ["better-writing", "fleet-e2e-cases"],
    run: ["$ copy: release notes + QA cases", "✓ sourced · 1 missing fact flagged", "→ saved draft · no commit"],
    logos: ["antigravity"],
  },
};
