# AGENTS.md

**febriannugroho**: the owner's static portfolio site, a SvelteKit 5 monorepo (TailwindCSS v4, mdsvex, Turborepo, Bun).

This is a personal Fleet repo. The workflow, owner's rules and coding standards come from `$FLEET/AGENTS.md` and `$FLEET_PERSONAL/AGENTS.md`; the area profile (branches, deploy, E2E) is `$FLEET_PERSONAL/projects/portfolio.md`. Start with `fleet ctx` from the repo root. This file adds the repo's own detail and wins where it is stricter.

## Project Map

| Area | Path | Notes |
|------|------|-------|
| Web app (SvelteKit) | `apps/web/` | Routes, components, mdsvex blog |
| Shared config | `packages/config/` | TypeScript base config |
| Turborepo tasks | `turbo.json` | Task pipeline and caching |
| Design and context | `docs/context/`, `docs/redesign-handoff/` | DESIGN.md, current state, redesign handoff |
| Decisions (ADRs) | `docs/decisions/` | |

## Skill Routing

Load skills on demand; do not inline full manuals into chat.

| Task | Skill |
|------|-------|
| Svelte components (`.svelte`, `.svelte.ts`) | `.agents/skills/svelte-core-bestpractices/SKILL.md` |
| Svelte MCP unavailable / CLI fallback | `.agents/skills/svelte-code-writer/SKILL.md` |
| Monorepo tasks, turbo filters, caching | `.agents/skills/turborepo/SKILL.md` |

## Svelte Workflow (required for UI work)

When creating or editing Svelte files under `apps/web/`:

1. Use **Svelte MCP** (`list-sections` → `get-documentation` for relevant topics)
2. Follow **Svelte 5 runes mode**: no legacy syntax (`export let`, `on:click`, `<slot>`)
3. Run **`svelte-autofixer`** on changed code until clean
4. Verify with the checks below

## MCP Configuration (Multi-IDE)

| IDE | Config File |
|-----|-------------|
| Cursor | `.cursor/mcp.json` |
| Devin | `.devin/config.json` |
| Zed | `.zed/settings.json` |
| Claude / Pi / Generic | `.mcp.json` |

Servers: `better-t-stack` (Better T Stack utilities), `context7` (library docs), `svelte` (`https://mcp.svelte.dev/mcp`, Svelte 5 docs and autofixer).

> **Windsurf/Devin:** global MCP config lives in `%USERPROFILE%\.codeium\windsurf\mcp_config.json`; project level is `.devin/config.json`.

## Checks

Run only what the change touches, through the Fleet test lock:

```bash
bash $FLEET/fleet-test.sh bun run -F web check   # SvelteKit sync + svelte-check (UI changes)
bash $FLEET/fleet-test.sh bun run check-types    # TypeScript across the monorepo
```

`bun run build` writes the static site to `apps/web/build/`; builds take the machine lock too.

## Repo rules

- New scripts go in the package's `package.json` and are registered in `turbo.json`, not at the root.

## Agent skills

### Issue tracker

GitHub issues on `fbrnngrh/febriannugroho` (`gh`). See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root, ADRs in `docs/decisions/`. See `docs/agents/domain.md`.
