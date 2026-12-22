import type { CollectionEntry } from "astro:content";

type Post = CollectionEntry<"posts">;

export function filterPosts(posts: Post[]): Post[] {
  return posts.sort(
    (a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime(),
  );
}
