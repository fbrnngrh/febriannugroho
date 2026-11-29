<script lang="ts">
  import type { Project } from "#lib/content/site.ts";

  // Abstract covers: show what each project does, never real names, numbers or tools.
  let { project, variant = "card" }: { project: Project; variant?: "card" | "detail" } = $props();

  const dealers = [
    [70, 55],
    [330, 55],
    [50, 180],
    [350, 180],
    [200, 236],
  ];
  // Delays line up with the packet passing each stage on the track.
  const stages = [
    { x: 90, d: 0.8 },
    { x: 170, d: 1.75 },
    { x: 250, d: 2.7 },
  ];
  const agents = [
    { orbit: 0, x: 262, y: 130 },
    { orbit: 0, x: 138, y: 130 },
    { orbit: 1, x: 252, y: 40 },
    { orbit: 1, x: 96, y: 130 },
    { orbit: 1, x: 252, y: 220 },
  ];
  const tasks = [140, 172, 204];
</script>

<div class="cover {project.accent}" class:detail={variant === "detail"} style:--glow={project.glow} aria-hidden="true">
  <svg viewBox="0 0 400 260" fill="none">
    {#if project.id === "dealer"}
      <!-- one hub hands leads out to many dealers -->
      <g style:--dur="3s">
        {#each dealers as [x, y], i (i)}
          <line x1="200" y1="125" x2={x} y2={y} class="track" />
          <line x1="200" y1="125" x2={x} y2={y} pathLength="100" class="packet" style:--d="{i * 0.6}s" />
          <circle cx={x} cy={y} r="12" class="ping" style:--d="{i * 0.6}s" />
          <circle cx={x} cy={y} r="12" class="node" />
          <circle cx={x} cy={y} r="4" class="soft" />
        {/each}
        <rect x="178" y="103" width="44" height="44" rx="12" class="ink" />
        {#each [[189, 114], [203, 114], [189, 128], [203, 128]] as [x, y], i (i)}
          <rect {x} {y} width="8" height="8" rx="2" class="surface" />
        {/each}
      </g>
    {:else if project.id === "ci-cd"}
      <!-- a change flows through every stage and lands live -->
      <g style:--dur="4s">
        <line x1="40" y1="130" x2="360" y2="130" class="track wide" />
        <line x1="40" y1="130" x2="360" y2="130" pathLength="100" class="packet wide" style:--d="0s" />
        {#each stages as s (s.x)}
          <circle cx={s.x} cy="130" r="18" class="node" />
          <g class="on" style:--d="{s.d}s">
            <circle cx={s.x} cy="130" r="18" class="ink" />
            <polyline points="{s.x - 7},130 {s.x - 2},135 {s.x + 7},125" class="check" />
          </g>
        {/each}
        <rect x="300" y="100" width="60" height="60" rx="12" class="node" />
        <rect x="312" y="114" width="36" height="8" rx="4" class="soft" />
        <rect x="312" y="128" width="24" height="8" rx="4" class="soft" />
        <circle cx="342" cy="146" r="5" class="ink on" style:--d="3.3s" />
      </g>
    {:else if project.id === "fleet"}
      <!-- agents circling one shared core -->
      <circle cx="200" cy="130" r="62" class="orbit" />
      <circle cx="200" cy="130" r="104" class="orbit" />
      {#each [0, 1] as orbit (orbit)}
        <g class="spin" class:reverse={orbit === 1}>
          {#each agents.filter((a) => a.orbit === orbit) as a (a.x + a.y)}
            <circle cx={a.x} cy={a.y} r="12" class="node strong" />
            <circle cx={a.x} cy={a.y} r="4" class="ink" />
          {/each}
        </g>
      {/each}
      <rect x="176" y="106" width="48" height="48" rx="14" class="ping" style:--dur="2.4s" style:--d="0s" />
      <rect x="176" y="106" width="48" height="48" rx="14" class="ink" />
      <circle cx="200" cy="130" r="8" class="surface" />
    {:else}
      <!-- a phone in the field: today's tasks ticking off toward a target -->
      <g style:--dur="5s">
        <path d="M300 128 C 300 170, 262 176, 262 204" class="route" />
        <rect x="140" y="28" width="120" height="260" rx="20" class="node" />
        <circle cx="200" cy="86" r="24" class="track wide" />
        <circle cx="200" cy="86" r="24" pathLength="100" class="ring" style:--d="0s" />
        {#each tasks as y, i (y)}
          <rect x="156" {y} width="88" height="22" rx="6" class="soft" />
          <circle cx="170" cy={y + 11} r="6" class="node" />
          <circle cx="170" cy={y + 11} r="6" class="ink on" style:--d="{0.6 + i * 0.8}s" />
          <rect x="184" y={y + 8} width={i === 1 ? 32 : 46} height="6" rx="3" class="surface" />
        {/each}
        <g class="bob">
          <path d="M300 80a14 14 0 0 1 14 14c0 10-14 24-14 24s-14-14-14-24a14 14 0 0 1 14-14z" class="ink" />
          <circle cx="300" cy="94" r="5" class="surface" />
        </g>
      </g>
    {/if}
  </svg>
</div>

<style>
  .cover {
    position: relative;
    aspect-ratio: 420 / 300;
    overflow: hidden;
    border-radius: inherit;
    background:
      radial-gradient(120% 90% at 85% 10%, color-mix(in srgb, var(--glow) calc(var(--glow-opacity) * 200%), transparent), transparent 70%),
      color-mix(in srgb, var(--glow) calc(var(--glow-opacity) * 100%), var(--surface-cover));
  }
  .blue { --ink: var(--blue-solid); --soft: var(--blue-muted); }
  .ci { --ink: var(--ci-solid); --soft: var(--ci-muted); }
  .fleet { --ink: var(--fleet-solid); --soft: var(--fleet-muted); }
  .orange { --ink: var(--orange-text); --soft: var(--orange-muted); }
  .detail { aspect-ratio: 16 / 9; }
  svg { position: absolute; inset: 8%; width: 84%; height: 84%; }

  .ink { fill: var(--ink); }
  .soft { fill: var(--soft); }
  .surface { fill: var(--surface-default); }
  .node { fill: var(--surface-default); stroke: var(--soft); stroke-width: 2; }
  .node.strong { stroke: var(--ink); }
  .track { stroke: var(--soft); stroke-width: 2; stroke-linecap: round; fill: none; }
  .wide { stroke-width: 4; }
  .orbit { stroke: var(--soft); stroke-width: 2; stroke-dasharray: 2 8; stroke-linecap: round; }
  .check { stroke: var(--surface-default); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; fill: none; }
  .route { stroke: var(--ink); stroke-width: 2; stroke-dasharray: 4 6; stroke-linecap: round; opacity: 0.5; }
  .packet { stroke: var(--ink); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 6 200; stroke-dashoffset: 6; }
  .ring { fill: none; stroke: var(--ink); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: 28; transform: rotate(-90deg); transform-origin: 200px 86px; }
  .ping { fill: none; stroke: var(--ink); stroke-width: 2; opacity: 0; }
  .ping, .on, .bob { transform-box: fill-box; transform-origin: center; }
  .spin { transform-origin: 200px 130px; }

  @media (prefers-reduced-motion: no-preference) {
    .packet { animation: travel var(--dur) linear var(--d) infinite both; }
    .ping { animation: ping var(--dur) ease-out var(--d) infinite both; }
    .on { animation: on var(--dur) ease-out var(--d) infinite both; }
    .ring { animation: fill var(--dur) ease-in-out var(--d) infinite both; }
    .route { animation: march 1.2s linear infinite; }
    .bob { animation: bob 2.4s ease-in-out infinite alternate; }
    .spin { animation: spin 28s linear infinite; }
    .spin.reverse { animation-duration: 44s; animation-direction: reverse; }
  }
  @keyframes travel { 0% { stroke-dashoffset: 6; } 60%, 100% { stroke-dashoffset: -100; } }
  @keyframes ping {
    0%, 55% { opacity: 0; transform: scale(1); }
    60% { opacity: 0.7; transform: scale(1); }
    100% { opacity: 0; transform: scale(2.2); }
  }
  @keyframes on {
    0% { opacity: 0; transform: scale(0.4); }
    8%, 70% { opacity: 1; transform: scale(1); }
    80%, 100% { opacity: 0; transform: scale(1); }
  }
  @keyframes fill {
    0% { stroke-dashoffset: 100; opacity: 1; }
    50%, 85% { stroke-dashoffset: 28; opacity: 1; }
    100% { stroke-dashoffset: 28; opacity: 0; }
  }
  @keyframes march { to { stroke-dashoffset: -20; } }
  @keyframes bob { to { transform: translateY(-6px); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 767.98px) {
    .detail { aspect-ratio: auto; min-height: 220px; }
  }
</style>
