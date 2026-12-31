import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIContext } from "astro";

export async function GET(context: APIContext) {
  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt),
  );

  return rss({
    title: "Greg Andrew Octa — Blog",
    description:
      "Technical write-ups on static analysis, backend reliability, and web tooling.",
    site: context.site ?? "https://yehey123.github.io",
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: new Date(`${post.data.publishedAt}T00:00:00Z`),
      description: post.data.description,
      link: `/blog/${post.id}/`,
    })),
  });
}
