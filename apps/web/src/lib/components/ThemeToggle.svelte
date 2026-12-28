<script lang="ts">
  import Icon from "./Icon.svelte";

  let isDark = $state(false);
  let toggled = $state(false);

  $effect(() => {
    isDark = document.documentElement.classList.contains("dark");
  });

  function toggle() {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    toggled = true;
    isDark = root.classList.toggle("dark");
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = getComputedStyle(root).getPropertyValue("--bg-page").trim();
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {}
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  }
</script>

<button
  type="button"
  class={["theme-toggle icon-button", { toggled }]}
  onclick={toggle}
  aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
>
  <span class="icon" aria-hidden="true">
    <span class={["swap", { on: !isDark }]}><Icon name="moon" size={16} /></span>
    <span class={["swap", { on: isDark }]}><Icon name="sun" size={16} /></span>
  </span>
</button>

<style>
  .theme-toggle {
    position: fixed;
    right: calc(16px + env(safe-area-inset-right));
    bottom: calc(16px + env(safe-area-inset-bottom));
    z-index: 40;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    view-transition-name: theme-toggle;
  }
  @media (min-width: 768px) {
    .theme-toggle {
      right: calc(24px + env(safe-area-inset-right));
      bottom: calc(24px + env(safe-area-inset-bottom));
    }
  }
  .icon {
    display: grid;
    width: 16px;
    height: 16px;
  }
  .swap {
    grid-area: 1 / 1;
    display: grid;
    opacity: 0;
    scale: 0.25;
    filter: blur(4px);
  }
  .swap.on { opacity: 1; scale: 1; filter: none; }
  .toggled .swap,
  :global(.theme-switching) .toggled .swap {
    transition: opacity 300ms var(--ease-flow), scale 300ms var(--ease-flow), filter 300ms var(--ease-flow) !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .swap { scale: 1; filter: none; }
    .toggled .swap,
    :global(.theme-switching) .toggled .swap { transition: opacity 150ms ease-out !important; }
  }
</style>
