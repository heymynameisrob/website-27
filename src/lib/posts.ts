import { isBefore } from "date-fns";
import type { CollectionEntry } from "astro:content";

type Post = CollectionEntry<"posts">;

export function filterPosts(posts: Post[]): Post[] {
  const isDev = process.env.NODE_ENV === "development";

  /** In production, filter out future posts and hidden posts. */
  const validPosts = !isDev
    ? posts.filter(post => isBefore(post.data.date, new Date()) && !post.data.hide)
    : posts;

  return validPosts.sort(
    (a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime()
  );
}
