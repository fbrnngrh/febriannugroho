<script lang="ts">
  // Home hero: a centered profile. Past a line near the top it hands the photo to FloatingProfile: the
  // whole block flies into the corner, the text fading out early so only the photo lands.
  import { untrack } from "svelte";
  import { PERSON, SOCIALS } from "#lib/content/site.ts";
  import { profileDock } from "#lib/profile-dock.svelte.ts";
  import Icon from "./Icon.svelte";
  import LinkPreview from "./LinkPreview.svelte";
  import SiteNav from "./SiteNav.svelte";
  import StatusDot from "./StatusDot.svelte";

  // shrinking gaps read as one wave rather than a metronome (4 socials, then email)
  const DELAYS = [260, 300, 335, 365, 390];
  // the photo hands off when its top reaches this share of the viewport
  const LINE = 0.1;
  // on-screen travel: --ease-in-out. The trip home is shorter: the system answering the scroll.
  const ease = bezier(0.77, 0, 0.175, 1);
  const OUT_MS = 900;
  const BACK_MS = 650;
  const REDUCED_MS = 150;
  // the text is gone by this share of the trip, so only the photo lands (and it returns in the last share)
  const TEXT_SPAN = 0.35;

  let block = $state<HTMLElement>();
  let avatar = $state<HTMLImageElement>();
  let ghost = $state<HTMLElement>();
  let docked = $state(false); // the photo belongs to the corner, or is on its way there
  let flying = $state(false);
  const hidden = $derived(docked || flying);

  // Progress of the hand-off: 0 = in the hero, 1 = in the corner. A rAF tween rather than WAAPI because both
  // ends move: the hero scrolls under the ghost. Every frame re-reads the live photo position, so the ghost
  // leaves from and lands on where the photo really is (a fixed end measured at the start made the block
  // land off its spot and snap back), and a reversal mid-way turns around from the current point.
  let q = 0;
  let target = 0;
  let frame = 0;
  let last = 0;
  // On the way out the photo leaves from where it was at the hand-off; following it live dragged the ghost up
  // and off screen with the scroll. On the way home it lands on the live position.
  let leftFrom: DOMRect | undefined;

  // the ghost scales around the photo's corner, so a placed (x, y) is where the photo sits
  let ox = 0;
  let oy = 0;
  // measured when it moves, after web fonts settle, so the copy wraps exactly like the block
  function fitGhost() {
    if (!ghost || !block || !avatar) return;
    const b = block.getBoundingClientRect();
    const a = avatar.getBoundingClientRect();
    ox = a.left - b.left;
    oy = a.top - b.top;
    ghost.style.width = `${block.offsetWidth}px`;
    ghost.style.transformOrigin = `${ox}px ${oy}px`;
  }

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const corner = () => document.querySelector(".floating-profile .trigger img")?.getBoundingClientRect();

  function render() {
    if (!ghost || !avatar) return;
    const a = target === 1 && leftFrom ? leftFrom : avatar.getBoundingClientRect();
    const t = corner() ?? a;
    const e = ease(q);
    if (reduced()) {
      // no travel: the photo fades in where it lands
      ghost.style.transform = `translate(${t.left - ox}px, ${t.top - oy}px) scale(${t.width / a.width})`;
      ghost.style.opacity = String(q);
    } else {
      const x = a.left + (t.left - a.left) * e;
      const y = a.top + (t.top - a.top) * e;
      const s = 1 + (t.width / a.width - 1) * e;
      ghost.style.transform = `translate(${x - ox}px, ${y - oy}px) scale(${s})`;
      ghost.style.opacity = "";
    }
    const shown = reduced() ? 0 : Math.max(0, 1 - q / TEXT_SPAN);
    for (const el of ghost.querySelectorAll<HTMLElement>(".gtext")) {
      el.style.opacity = String(shown);
      el.style.filter = `blur(${(1 - shown) * 4}px)`;
    }
  }

  function step(now: number) {
    const dur = reduced() ? REDUCED_MS : target === 1 ? OUT_MS : BACK_MS;
    const dq = (now - last) / dur;
    last = now;
    q = target === 1 ? Math.min(1, q + dq) : Math.max(0, q - dq);
    render();
    if (q !== target) {
      frame = requestAnimationFrame(step);
      return;
    }
    frame = 0;
    flying = false;
    if (target === 1) profileDock.floating = true;
  }

  function go(to: 0 | 1) {
    // the live spot the trip home was using, so a turnaround mid-way continues without a jump
    // shortcut: the reverse turn (out, then home mid-way) still shifts by how far the page scrolled meanwhile;
    // rebase the start if that ever shows
    if (to === 1) leftFrom = avatar?.getBoundingClientRect();
    target = to;
    docked = to === 1;
    if (to === 0) profileDock.floating = false;
    if (frame) return; // already moving: it just turns around
    fitGhost();
    flying = true;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  function update() {
    if (!avatar) return;
    const past = avatar.getBoundingClientRect().top <= innerHeight * LINE;
    if (past !== docked) go(past ? 1 : 0);
  }

  // untracked: set up once; update() reads state that must not re-run the setup
  $effect(() =>
    untrack(() => {
      profileDock.floating = false;
      let raf = 0;
      const onscroll = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(update);
      };
      // a page opened already scrolled past the line starts docked, without a flight
      if (avatar && avatar.getBoundingClientRect().top <= innerHeight * LINE) {
        q = target = 1;
        docked = true;
        profileDock.floating = true;
      }
      addEventListener("scroll", onscroll, { passive: true });
      addEventListener("resize", onscroll);
      return () => {
        cancelAnimationFrame(raf);
        cancelAnimationFrame(frame);
        removeEventListener("scroll", onscroll);
        removeEventListener("resize", onscroll);
        profileDock.floating = true;
      };
    }),
  );

  // CSS cubic-bezier(x1, y1, x2, y2) as a function of progress, so the tween uses the site's curve tokens
  function bezier(x1: number, y1: number, x2: number, y2: number) {
    const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    return (x: number) => {
      if (x <= 0 || x >= 1) return x;
      let lo = 0;
      let hi = 1;
      let t = x;
      for (let i = 0; i < 24; i++) {
        if (at(x1, x2, t) < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
      return at(y1, y2, t);
    };
  }
</script>

{#snippet identity(copy: boolean)}
  <div class="identity">
    {#if copy}
      <img src={PERSON.photo} alt="" width="88" height="88" class="avatar" />
    {:else}
      <img
        bind:this={avatar}
        src={PERSON.photo}
        alt={PERSON.name}
        width="88"
        height="88"
        class="avatar in"
        style:visibility={hidden ? "hidden" : null}
      />
    {/if}
    <div class="who" class:gtext={copy} style:visibility={!copy && hidden ? "hidden" : null}>
      {#if copy}
        <p class="name">{PERSON.name}</p>
      {:else}
        <h1 id="hero-name" class="name in" style:--d="60ms">{PERSON.name}</h1>
      {/if}
      <p class="role" class:in={!copy} style:--d="100ms">{PERSON.role} · {PERSON.location}</p>
      <div class:in={!copy} style:--d="150ms"><StatusDot /></div>
    </div>
  </div>
{/snippet}

<section class="hero" aria-labelledby="hero-name">
  <div class="hero-nav"><SiteNav /></div>
  <div class="block" bind:this={block}>
    {@render identity(false)}
    <!-- same hover preview as the Contact socials -->
    <ul class="socials" aria-label="Find me elsewhere" style:visibility={hidden ? "hidden" : null}>
      {#each SOCIALS as s, i (s.label)}
        <li class="in" style:--d="{DELAYS[i]}ms">
          {#if "preview" in s}
            <LinkPreview
              href={s.href}
              label={s.label}
              meta={new URL(s.href).hostname.replace(/^www\./, "")}
              image="/images/previews/{s.preview}.webp"
              class="social"
              placement="bottom"
              external
            >
              <Icon name={s.icon} size={18} /><span class="sr-only">{s.label}</span>
            </LinkPreview>
          {:else}
            <a class="social" href={s.href} target="_blank" rel="noopener noreferrer" title={s.label}>
              <Icon name={s.icon} size={18} /><span class="sr-only">{s.label} (opens in a new tab)</span>
            </a>
          {/if}
        </li>
      {/each}
      <li class="in" style:--d="{DELAYS[4]}ms">
        <a class="social" href="mailto:{PERSON.email}" title="Email">
          <Icon name="mail" size={18} /><span class="sr-only">Email</span>
        </a>
      </li>
    </ul>
  </div>
</section>

<!-- the moving copy: fixed to the viewport so it can travel to the fixed corner while the page scrolls -->
<div class="ghost block" class:show={flying} bind:this={ghost} aria-hidden="true" inert>
  {@render identity(true)}
  <ul class="socials gtext">
    {#each [...SOCIALS.map((s) => s.icon), "mail" as const] as g (g)}
      <li><span class="social"><Icon name={g} size={18} /></span></li>
    {/each}
  </ul>
</div>

<style>
  .hero {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 100dvh;
    padding-inline: var(--gutter);
    z-index: 1;
  }
  .hero-nav { position: absolute; top: 32px; right: 40px; z-index: 2; }
  .block { display: grid; justify-items: center; gap: 14px; }
  .identity { display: flex; flex-direction: column; align-items: center; gap: 10px; }
  .who { display: grid; justify-items: center; text-align: center; }
  .who :global(.status) { margin-top: 4px; }
  .avatar {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    object-fit: cover;
    outline: 1px solid var(--image-outline);
    outline-offset: -1px;
  }
  .name { margin: 0; font-size: 20px; font-weight: 500; line-height: 1.35; letter-spacing: -0.01em; }
  .role { margin: 0; font-size: 15px; line-height: 1.4; color: var(--fg-secondary); }

  .socials { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
  /* Keep each preview wrapper in one box around its grid link. */
  .socials > li { display: grid; }
  .socials :global(.social) {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--fg-secondary);
    box-shadow: inset 0 0 0 1px var(--border-default);
    transition: background-color var(--dur-hover) var(--ease-out), color var(--dur-hover) var(--ease-out),
      scale var(--dur-release) var(--ease-out);
  }
  .socials :global(a.social:active) { scale: 0.96; transition-duration: var(--dur-press); }
  .socials :global(a.social:focus-visible) { outline: 2px solid var(--fg-default); outline-offset: 2px; }
  @media (hover: hover) and (pointer: fine) {
    .socials :global(a.social:hover) { background: var(--surface-muted); color: var(--fg-default); }
  }

  .ghost {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 41; /* over the parked corner profile (40) */
    pointer-events: none;
    visibility: hidden;
  }
  .ghost.show { visibility: visible; }
  .ghost .avatar { box-shadow: var(--shadow-profile); }

  /* entrance: photo first, then name, role and status, then the icons as one wave */
  .in { animation: rise 400ms var(--ease-out) var(--d, 0ms) both; }
  @keyframes rise {
    from { opacity: 0; translate: 0 10px; filter: blur(4px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .in { animation-name: fade; }
    .socials :global(a.social:active) { scale: 1; }
  }
  @keyframes fade {
    from { opacity: 0; }
  }

  @media (max-width: 767.98px) {
    .hero-nav { display: none; }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
