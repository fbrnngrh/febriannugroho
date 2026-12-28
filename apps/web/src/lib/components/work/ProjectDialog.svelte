<script lang="ts">
  import { tick } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { PROJECTS, type Project, type ProjectId } from "#lib/content/site.ts";
  import { closeOverlay, isBackdropClick, openOverlay } from "#lib/overlay.ts";
  import { sheetDrag } from "#lib/sheet.ts";
  import ArrowLink from "../ArrowLink.svelte";
  import Icon from "../Icon.svelte";
  import Logo from "../Logo.svelte";
  import WorkCover from "./WorkCover.svelte";

  // Project detail: modal on desktop, sheet on phones (Figma 67:2607 / 67:3226, 213:10640, 213:12031).
  // URL hash /#work/<id> makes it shareable; back closes it.
  let dialog = $state<HTMLDialogElement>();
  let heading = $state<HTMLHeadingElement>();
  let trigger: HTMLElement | null = null;
  let deepLinked = false;

  const id = $derived(page.state.project as ProjectId | undefined);
  const project = $derived(PROJECTS.find((p) => p.id === id && p.detail));
  // keep the last project rendered while the close transition plays
  let shown = $state<Project>();
  $effect(() => {
    if (project) shown = project;
  });

  const TECH_LOGO: Record<string, string> = { Docker: "docker", EasyPanel: "easypanel", Bun: "bun" };

  // trigger passed explicitly: Safari does not focus buttons on click
  export function open(projectId: ProjectId, from?: HTMLElement | null) {
    trigger = from ?? (document.activeElement as HTMLElement | null);
    deepLinked = false;
    openOverlay({ project: projectId }, `work/${projectId}`);
  }

  // shared links: /#work/ci-cd opens the dialog on load
  $effect(() => {
    const m = /^#work\/([\w-]+)$/.exec(window.location.hash);
    if (m && PROJECTS.some((p) => p.id === m[1] && p.detail)) {
      deepLinked = true;
      const url = new URL(window.location.href);
      goto(url.href, { shallow: true, replace: true, state: { project: m[1] }, reset: false });
    }
  });

  $effect(() => {
    if (!dialog) return;
    if (project && !dialog.open) {
      dialog.showModal();
      tick().then(() => heading?.focus());
    } else if (!project && dialog.open) {
      dialog.close();
    }
  });

  function close() {
    if (deepLinked) {
      deepLinked = false;
      const url = new URL(page.url.href);
      url.hash = "";
      goto(url.href, { shallow: true, replace: true, state: {}, reset: false });
    } else {
      closeOverlay("project");
    }
  }

  function onclose() {
    // return focus to the card that opened it
    trigger?.focus();
    trigger = null;
  }

  function onclick(e: MouseEvent) {
    if (isBackdropClick(e, dialog)) close();
  }
</script>

<dialog
  class="modal lock-scroll project"
  bind:this={dialog}
  aria-labelledby="project-title"
  oncancel={(e) => {
    e.preventDefault();
    close();
  }}
  {onclose}
  {onclick}
  {@attach sheetDrag(close)}
>
  {#if shown?.detail}
    {@const d = shown.detail}
    <div class="grab" aria-hidden="true"></div>
    <button type="button" class="close icon-button" aria-label="Close" onclick={close}>
      <Icon name="close" size={14} />
    </button>
    <!-- one narrow reading column, the cover wide underneath -->
    <div class="content" data-sheet-scroll>
      <header class="col">
        <h2 id="project-title" tabindex="-1" bind:this={heading}>{d.title}</h2>
        <p class="summary">{d.summary}</p>
        <p class="meta">{d.tag} · {d.meta}{#if d.draft}{" · Draft"}{/if}</p>
      </header>
      <hr class="col" />
      <div class="col prose">
        {#each d.intro as p (p)}<p>{p}</p>{/each}
      </div>
      <div class="cover"><WorkCover project={shown} variant="detail" /></div>
      <div class="col sections">
        {#each d.sections as s (s.title)}
          <section class="prose">
            <h3>{s.title}</h3>
            {#each s.body as p (p)}<p>{p}</p>{/each}
          </section>
        {/each}
      </div>
      <div class="col foot">
        <ul class="tech" aria-label="Technologies">
          {#each d.tech as t (t)}
            <li class="tag">{#if TECH_LOGO[t]}<Logo name={TECH_LOGO[t]} size={12} />{/if}{t}</li>
          {/each}
        </ul>
        {#if d.writeUp}<ArrowLink href={d.writeUp} label="Read the full write-up" />{/if}
      </div>
    </div>
  {/if}
</dialog>

<style>
  .project { overflow: hidden; display: none; }
  .project[open] { display: flex; flex-direction: column; }
  .grab {
    display: none;
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    height: 44px;
  }
  .grab::before {
    content: "";
    position: absolute;
    top: 8px;
    left: 50%;
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--line-soft);
    translate: -50% 0;
  }
  @media (min-width: 768px) {
    /* rises from the bottom edge like a page sheet: open at the bottom, rounded only on top */
    .project {
      width: min(1140px, 100% - 48px);
      height: calc(100dvh - 16px);
      max-height: none;
      margin: auto auto 0;
      border-radius: var(--radius-stage) var(--radius-stage) 0 0;
    }
  }
  .close {
    position: absolute;
    top: 24px;
    right: 24px;
    z-index: 2;
    width: 40px;
    height: 40px;
    border-radius: 20px;
  }
  .close::after { content: ""; position: absolute; inset: -4px; }
  .content {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    /* max-content: a fixed-height scroller otherwise shrinks the overflow-hidden cover to 0 */
    grid-auto-rows: max-content;
    padding: 96px 48px 48px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .col { width: 100%; max-width: 460px; justify-self: center; }
  header { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -0.015em;
  }
  h2:focus { outline: none; }
  .summary { margin: 0; font-size: 18px; line-height: 1.5; color: var(--fg-secondary); }
  .meta { margin: 8px 0 0; font-size: 14px; color: var(--fg-muted); }
  hr { margin: 48px 0; border: 0; border-top: 1px solid var(--line-soft); }
  .prose { display: grid; gap: 10px; }
  .prose p { margin: 0; font-size: 18px; line-height: 1.5; color: var(--fg-secondary); text-wrap: pretty; }
  .sections { display: grid; gap: 64px; }
  h3 { margin: 0 0 6px; font-size: 17px; font-weight: 600; line-height: 1.35; color: var(--fg-default); text-wrap: balance; }
  .foot { display: grid; gap: 20px; justify-items: start; margin-top: 64px; }
  .tech { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
  .cover {
    width: 100%;
    max-width: 912px;
    justify-self: center;
    margin: 72px 0;
    border-radius: 24px;
    overflow: hidden;
  }
  @media (max-width: 767.98px) {
    .grab { display: block; touch-action: none; }
    .close { top: 20px; right: 16px; width: 44px; height: 44px; border-radius: 22px; }
    .content { padding: 60px var(--gutter) 32px; touch-action: pan-y; }
    hr { margin: 32px 0; }
    .sections { gap: 40px; }
    .summary, .prose p { font-size: 17px; }
    .cover { margin: 40px 0; border-radius: 16px; }
  }
</style>
