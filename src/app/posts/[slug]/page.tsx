import Link from "next/link";
import { notFound } from "next/navigation";

import { PostBody } from "@/components/post-body";
import { fetchPostBySlug } from "@/lib/posts-feed";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const result = await fetchPostBySlug(slug);

  if (!result.ok) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 font-sans text-zinc-900 dark:text-zinc-50">
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          {result.message}
        </p>
      </div>
    );
  }

  const post = result.data.Posts.docs[0];
  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-2xl px-6 py-16 font-sans text-zinc-900 dark:text-zinc-50">
      <nav className="mb-8 text-sm">
        <Link href="/posts" className="text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
          ← All posts
        </Link>
      </nav>

      <header className="border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <time
          dateTime={post.publishedAt ?? undefined}
          className="text-xs font-medium uppercase tracking-wide text-zinc-500"
        >
          {post.publishedAt
            ? new Date(post.publishedAt).toLocaleString(undefined, {
                dateStyle: "long",
                timeStyle: "short",
              })
            : ""}
        </time>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{post.title}</h1>
        {post.excerpt ? <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">{post.excerpt}</p> : null}
      </header>

      <PostBody data={post.body} />
    </article>
  );
}
