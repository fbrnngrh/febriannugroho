<script lang="ts">
  import { inview } from "#lib/actions/inview.ts";
  import ArrowLink from "#lib/components/ArrowLink.svelte";
  import ContactBlock from "#lib/components/ContactBlock.svelte";
  import GitHubContributionCalendar from "#lib/components/GitHubContributionCalendar.svelte";
  import HeroProfile from "#lib/components/HeroProfile.svelte";
  import LinkPreview from "#lib/components/LinkPreview.svelte";
  import Logo from "#lib/components/Logo.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import VideoStage from "#lib/components/stage/VideoStage.svelte";
  import ProjectDialog from "#lib/components/work/ProjectDialog.svelte";
  import WorkCarousel from "#lib/components/work/WorkCarousel.svelte";
  import WritingFan from "#lib/components/writing/WritingFan.svelte";
  import WritingRow from "#lib/components/writing/WritingRow.svelte";
  import { allPosts, getPost, postHref, shortReadingTime } from "#lib/content/posts.ts";
  import { ABOUT, DECISIONS, PROJECTS, TOOLS, WRITING_INTRO } from "#lib/content/site.ts";

  let { data } = $props();

  let dialog = $state<ProjectDialog>();

  const posts = allPosts();

  const ciPost = getPost("from-manual-pulls-to-ci-cd")?.metadata;
</script>

<Seo
  title="Febrian Bayu Nugroho · Software engineer"
  description="Febrian Bayu Nugroho, software engineer in Banjarmasin. I build the business systems behind a motorcycle dealer network, with help from a small fleet of coding agents I run myself."
/>

<HeroProfile />

<div class="sections">
  <VideoStage />

  {#if PROJECTS.length > 0}
    <section id="work" aria-label="Selected work">
      <WorkCarousel onopen={(id, from) => dialog?.open(id, from)} />
    </section>
  {/if}

  <section class="col-text about" aria-labelledby="about-h">
    <h2 id="about-h" class="label-mono" data-reveal use:inview>About</h2>
    <p class="body-text" data-reveal use:inview>
      I'm a software engineer in Banjarmasin, Indonesia. I joined
      <LinkPreview
        href="https://triomotor.co.id"
        label="Trio Motor"
        meta="triomotor.co.id"
        image="/images/previews/triomotor.webp"
        external
      /> as an intern and have spent about three years
      there, now owning several of the systems the business runs on every day.
    </p>
    <p class="body-text" data-reveal use:inview style:--reveal-delay="80ms">
      Most of my recent work is about shipping safely. I moved our deploys from manual pulls on the server to
      <LinkPreview
        href={postHref("from-manual-pulls-to-ci-cd")}
        label="CI/CD pipelines"
        meta="Case study · {ciPost ? shortReadingTime(ciPost.readingTime) : '6 min'} read"
      />, and I'm splitting authentication into one shared service.
    </p>
    <p class="body-text" data-reveal use:inview style:--reveal-delay="160ms">
      Outside work I run a home software factory: agents that plan, build, review and test code while I orchestrate. I'm
      also learning interface design, which is why this site looks the way it does.
    </p>
    <dl class="experience" data-reveal use:inview style:--reveal-delay="240ms">
      {#each ABOUT.experience as row (row.years)}
        <div>
          <dt class="tabular">{row.years}</dt>
          <dd><span class="exp-role">{row.role}</span> <span class="exp-company">{row.company}</span></dd>
        </div>
      {/each}
    </dl>
  </section>

  {#if posts.length > 0}
    <section class="writing" aria-labelledby="writing-h">
      <h2 id="writing-h" class="label-mono col-text" data-reveal use:inview>Writing</h2>
      <!-- phones: a swipeable deck of every post; wider screens: a Molly-style row of every post -->
      <div class="col-wide phone-only"><WritingFan {posts} /></div>
      <div class="wide-only"><WritingRow {posts} /></div>
      <div class="col-text writing-foot">
        <p class="body-text muted">{WRITING_INTRO}</p>
        <ArrowLink href={DECISIONS.writingPath} label="All writing" />
      </div>
    </section>
  {/if}

  <section class="col-text" aria-label="Shipping in public" data-reveal use:inview>
    <GitHubContributionCalendar weeks={data.contributions} />
  </section>

  <section class="col-text tools" aria-labelledby="tools-h">
    <h2 id="tools-h" class="label-mono" data-reveal use:inview>Tools I use</h2>
    <ul class="tool-list" data-reveal="noblur" use:inview>
      {#each TOOLS as t (t.name)}
        <li>
          <LinkPreview
            href={t.href}
            label={t.name}
            meta={new URL(t.href).hostname.replace(/^www\./, "")}
            image="/images/previews/{t.preview}.webp"
            class="tool"
            external
          >
            <Logo name={t.logo} size={16} />
            {#if "logo2" in t}<Logo name={t.logo2} size={16} />{/if}
            <span>{t.name}</span>
          </LinkPreview>
        </li>
      {/each}
    </ul>
    <ArrowLink href="/stack" label="Full stack" />
  </section>

  <section id="contact" class="col-text" aria-label="Contact">
    <ContactBlock />
  </section>
</div>

<ProjectDialog bind:this={dialog} />

<style>
  .sections {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 120px;
  }
  .about { display: grid; gap: 16px; }
  .about :global(p), .about h2 { margin: 0; }
  .about h2, .tools h2, .writing h2 { font-weight: 400; }
  /* quiet timeline: tabular years, a dot per role joined by a hairline, newest dot filled */
  .experience { display: grid; gap: 20px; margin: 0; padding-top: 16px; }
  .experience div { display: grid; grid-template-columns: 88px minmax(0, 1fr); column-gap: 16px; line-height: 1.4; }
  .experience dt { padding-top: 2px; font-size: 13px; color: var(--fg-muted); }
  .experience dd { position: relative; display: grid; margin: 0; padding-inline-start: 20px; }
  .experience dd::before {
    content: "";
    position: absolute;
    inset-inline-start: 0;
    top: 6px;
    width: 9px;
    height: 9px;
    border: 1px solid var(--line-default);
    border-radius: var(--radius-pill);
    background: var(--bg-page);
  }
  .experience div:first-child dd::before { border-color: var(--fg-default); background: var(--fg-default); }
  .experience dd::after {
    content: "";
    position: absolute;
    inset-inline-start: 4px;
    top: 18px;
    bottom: -23px;
    width: 1px;
    background: var(--border-default);
  }
  .experience div:last-child dd::after { content: none; }
  .exp-role { font-size: 15px; font-weight: 500; color: var(--fg-default); }
  .exp-company { font-size: 14px; color: var(--fg-muted); }
  /* the side cards of the fan peek past the viewport on phones: clip at the page edge */
  /* minmax(0, 1fr): the scrolling row must not widen the track and push the text column off-centre */
  .writing { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; overflow-x: clip; }
  .writing h2 { margin: 0 auto; }
  .wide-only { display: none; }
  @media (min-width: 768px) {
    .phone-only { display: none; }
    .wide-only { display: block; }
  }
  .writing-foot { display: grid; gap: 20px; justify-items: start; }
  .writing-foot p { margin: 0; }
  .muted { color: var(--fg-muted); }
  .tools { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; justify-items: start; }
  .tools h2 { margin: 0; }
  .tool-list {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tool-list li { display: inline-flex; max-width: 100%; font-size: 15px; line-height: 1.4; }
  /* the pill bleeds 8 px past the text so names stay on the column edge; 29 px tall hit area */
  .tool-list :global(.tool) {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: -4px -8px;
    padding: 4px 8px;
    border-radius: var(--radius-button);
    color: var(--fg-default);
    text-decoration: none;
    white-space: normal;
    transition: background-color var(--dur-hover) var(--ease-out), scale var(--dur-release) var(--ease-out);
  }
  @media (pointer: coarse) {
    .tool-list :global(.tool::before) { content: ""; position: absolute; inset: -6px -4px; }
  }
  .tool-list :global(.tool:active) { scale: 0.96; transition-duration: var(--dur-press); }
  @media (hover: hover) and (pointer: fine) {
    .tool-list :global(.tool:hover) { background: var(--surface-muted); }
  }
  @media (prefers-reduced-motion: reduce) {
    .tool-list :global(.tool:active) { scale: 1; }
  }

  @media (max-width: 767.98px) {
    .sections { gap: 80px; }
    .experience div { grid-template-columns: 76px minmax(0, 1fr); column-gap: 12px; }
  }
</style>
