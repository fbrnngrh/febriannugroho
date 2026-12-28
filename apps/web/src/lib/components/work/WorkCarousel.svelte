<script lang="ts">
  import { inview } from "#lib/actions/inview.ts";
  import { PROJECTS, type ProjectId } from "#lib/content/site.ts";
  import { prefersReducedMotion } from "#lib/motion.ts";
  import Icon from "../Icon.svelte";
  import WorkCover from "./WorkCover.svelte";

  let { onopen }: { onopen: (id: ProjectId, from: HTMLElement) => void } = $props();

  const GLIDE_MS = 200;

  let track = $state<HTMLUListElement>();
  let atStart = $state(true);
  let atEnd = $state(false);

  function update() {
    if (!track) return;
    atStart = track.scrollLeft <= 4;
    atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  }

  $effect(() => {
    if (!track) return;
    const ro = new ResizeObserver(update);
    ro.observe(track);
    return () => ro.disconnect();
  });

  function page(dir: 1 | -1) {
    if (!track || (dir < 0 && atStart) || (dir > 0 && atEnd)) return;
    const card = track.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 16 : track.clientWidth * 0.8;
    track.scrollBy({ left: dir * step, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  // "drag for more": mouse drag scrolls the track; touch uses native scrolling + snap
  let drag: { x: number; left: number; moved: boolean; lastX: number; lastT: number; v: number } | null = null;
  let settling: AbortController | undefined;
  $effect(() => () => settling?.abort());
  function down(e: PointerEvent) {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track) return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  }
  function move(e: PointerEvent) {
    if (!drag || !track) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4 && !drag.moved) {
      drag.moved = true;
      settling?.abort();
      drag.left = track.scrollLeft + dx;
      track.setPointerCapture(e.pointerId);
      track.classList.add("dragging");
    }
    if (!drag.moved) return;
    track.scrollLeft = drag.left - dx;
    const dt = e.timeStamp - drag.lastT;
    if (dt > 0) drag.v = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
  }

  // the snap grid stays off until the glide ends, or the browser jumps to the nearest card in one frame
  function settle(list: HTMLUListElement, velocity: number) {
    const start = parseFloat(getComputedStyle(list).paddingLeft);
    const max = list.scrollWidth - list.clientWidth;
    const goal = list.scrollLeft - velocity * GLIDE_MS;
    const stops = [...list.children].map((li) => Math.min(max, (li as HTMLElement).offsetLeft - start));
    const stop = stops.reduce((a, b) => (Math.abs(b - goal) < Math.abs(a - goal) ? b : a));
    settling?.abort();
    settling = new AbortController();
    const { signal } = settling;
    const done = () => settling?.abort();
    list.classList.add("settling");
    signal.addEventListener("abort", () => list.classList.remove("settling"));
    list.addEventListener("scrollend", done, { signal });
    list.addEventListener("wheel", done, { signal, passive: true });
    const timer = setTimeout(done, 1000);
    signal.addEventListener("abort", () => clearTimeout(timer));
    if (Math.abs(list.scrollLeft - stop) < 1) done();
    else list.scrollTo({ left: stop, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function up(e: PointerEvent) {
    if (!track) return;
    // swallow the click that ends a drag
    if (drag?.moved) {
      const list = track;
      const swallow = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      list.addEventListener("click", swallow, { capture: true });
      setTimeout(() => list.removeEventListener("click", swallow, { capture: true }));
      settle(list, e.timeStamp - drag.lastT > 80 ? 0 : drag.v);
    }
    track.classList.remove("dragging");
    drag = null;
  }
</script>

<div class="work">
  <div class="label-row col-text">
    <h2 class="label-mono" data-reveal use:inview>Selected work <span class="hint" class:off={atStart && atEnd} aria-hidden="true">drag for more</span></h2>
    <div class="arrows" class:off={atStart && atEnd}>
      <button type="button" class="icon-button" aria-label="Previous project" aria-disabled={atStart} onclick={() => page(-1)}>
        <Icon name="arrow-left" size={14} />
      </button>
      <button type="button" class="icon-button" aria-label="Next project" aria-disabled={atEnd} onclick={() => page(1)}>
        <Icon name="arrow-right" size={14} />
      </button>
    </div>
  </div>

  <div class="viewport" class:at-end={atEnd}>
    <ul
      class="track"
      bind:this={track}
      onscroll={update}
      onpointerdown={down}
      onpointermove={move}
      onpointerup={up}
      onpointercancel={up}
      aria-label="Selected work"
      use:inview={{ class: "revealed" }}
    >
      {#each PROJECTS as p, i (p.id)}
        <li style:--reveal-delay="{[0, 60][i] ?? 120}ms">
          {#if p.detail}
            <button type="button" class="work-card" onclick={(e) => onopen(p.id, e.currentTarget)} aria-haspopup="dialog">
              <span class="cover-wrap card"><WorkCover project={p} /></span>
              <span class="meta">
                <span class="title">{p.title}<Icon name="expand" size={14} class="expand" /></span>
                <span class="desc">{p.description}</span>
              </span>
            </button>
          {:else}
            <a href={p.href} class="work-card">
              <span class="cover-wrap card"><WorkCover project={p} /></span>
              <span class="meta">
                <span class="title">{p.title}<Icon name="arrow-up-right" size={14} class="expand" /></span>
                <span class="desc">{p.description}</span>
              </span>
            </a>
          {/if}
        </li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .label-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 16px;
  }
  .label-row h2 { margin: 0; font-weight: 400; }
  .hint { margin-left: 12px; }
  .arrows { display: flex; gap: 12px; }
  .off { visibility: hidden; }

  /* Full-bleed like Molly: the first card starts on the text column's left edge, cards scroll out past
     both screen edges instead of being cut at the column, and the next card peeks on the right. */
  .viewport {
    --start: max(var(--gutter), (100% - var(--col-text)) / 2);
    position: relative;
  }
  .track {
    display: flex;
    gap: 16px;
    margin: 0;
    /* top/bottom room for the 4 px hover lift and its shadow */
    padding: 8px var(--gutter) 24px var(--start);
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--start) var(--gutter);
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    cursor: grab;
  }
  .track::-webkit-scrollbar { display: none; }
  .track:is(:global(.dragging), :global(.settling)) { scroll-snap-type: none; }
  .track:global(.dragging) { cursor: grabbing; }
  /* cards reveal together when the list enters (off-screen cards are clipped, so per-card triggers never fire) */
  :global(.js) .track li { opacity: 0; translate: 0 12px; filter: blur(4px); }
  :global(.js) .track:global(.revealed) li {
    opacity: 1;
    translate: none;
    filter: none;
    transition: opacity var(--dur-reveal) var(--ease-out), translate var(--dur-reveal) var(--ease-out), filter var(--dur-reveal) var(--ease-out);
    transition-delay: var(--reveal-delay);
  }
  @media (prefers-reduced-motion: reduce) {
    :global(.js) .track li { translate: none; filter: none; }
    :global(.js) .track:global(.revealed) li { transition: opacity 200ms ease-out; }
  }
  li {
    /* Molly-sized: about 2.5 cards across a wide screen */
    flex: 0 0 clamp(280px, 40vw, 680px);
    scroll-snap-align: start;
  }
  .work-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    text-decoration: none;
    user-select: none;
    -webkit-user-drag: none;
  }
  .work-card:focus-visible { outline: none; }
  .work-card:focus-visible .cover-wrap { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
  .cover-wrap {
    display: block;
    border-radius: var(--radius-card);
    overflow: hidden;
  }
  .meta { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; }
  .title {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  .title :global(.expand) { flex: none; margin-top: 2px; color: var(--fg-muted); }
  .desc { font-size: 15px; line-height: 1.4; color: var(--fg-muted); }
  @media (hover: hover) and (pointer: fine) {
    .work-card:hover .cover-wrap { box-shadow: var(--shadow-ring-1), 0 18px 40px -14px rgb(0 0 0 / 0.22); }
    :global(.dark) .work-card:hover .cover-wrap { box-shadow: var(--shadow-ring-1), 0 18px 40px -14px rgb(0 0 0 / 0.6); }
    .work-card:hover .cover-wrap::before { opacity: 0.04; }
  }
  /* review §3: the card itself may lift 4 px; its text and buttons never move */
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .cover-wrap { transition: translate var(--dur-card) var(--ease-out), box-shadow var(--dur-card) var(--ease-out); }
    .work-card:hover .cover-wrap { translate: 0 -4px; }
    .cover-wrap > :global(*) { transition: scale var(--dur-reveal) var(--ease-out); }
    .work-card:hover .cover-wrap > :global(*) { scale: 1.03; }
    .title :global(.expand) { transition: translate var(--dur-card) var(--ease-out); }
    .work-card:hover .title :global(.expand) { translate: 2px -2px; }
  }
  .work-card:active .cover-wrap::before { opacity: 0.08; transition-duration: var(--dur-press); }
</style>
