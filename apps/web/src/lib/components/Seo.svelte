<script lang="ts">
  import { page } from "$app/state";
  import { PERSON, SITE_URL } from "#lib/content/site.ts";

  // One head per page: title, description, canonical, Open Graph and Twitter card from the same values.
  let {
    title,
    description,
    image = PERSON.photo,
    type = "website",
    published,
  }: {
    title: string;
    description: string;
    /** site-relative path; a wide image gets the large Twitter card */
    image?: string;
    type?: "website" | "article";
    /** ISO date, articles only */
    published?: string;
  } = $props();

  const url = $derived(SITE_URL + page.url.pathname);
  const imageUrl = $derived(SITE_URL + image);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:site_name" content={PERSON.name} />
  <meta property="og:type" content={type} />
  <meta property="og:url" content={url} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={imageUrl} />
  {#if published}<meta property="article:published_time" content={published} />{/if}
  <meta name="twitter:card" content={image === PERSON.photo ? "summary" : "summary_large_image"} />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={imageUrl} />
</svelte:head>
