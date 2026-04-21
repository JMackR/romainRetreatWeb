import Link from "next/link";

import { POSTS_PAGE_SIZE, fetchPostsPage } from "@/lib/posts-feed";

type Props = {
  searchParams: Promise<{ page?: string }>;
};

export default async function PostsFeedPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);
  const result = await fetchPostsPage(page);

  if (!result.ok) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 font-sans text-zinc-900 dark:text-zinc-50">
        <h1 className="text-lg font-semibold text-zinc-100">Can’t load posts</h1>
        <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          {result.message}
        </p>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Run <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">yarn fullstack:dev</code> (or <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">yarn cms:dev</code> in another terminal) and seed with{" "}
          <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">yarn cms:seed:posts</code>. If the CMS is up but this still fails, set{" "}
          <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">NEXT_PUBLIC_PAYLOAD_GRAPHQL_URL</code> to{" "}
          <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">http://127.0.0.1:3001/api/graphql</code> in{" "}
          <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">.env.local</code>.
        </p>
      </div>
    );
  }

  const postsConnection = result.data.Posts;
  if (postsConnection == null) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 font-sans text-zinc-900 dark:text-zinc-50">
        <h1 className="text-lg font-semibold text-zinc-100">Can’t load posts</h1>
        <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          GraphQL returned no <code className="font-mono">Posts</code> data. Regenerate the CMS schema or check collection access.
        </p>
      </div>
    );
  }

  const { docs, totalDocs, totalPages, hasNextPage, hasPrevPage } = postsConnection;

  return (
    <div className="mx-auto max-w-2xl px-6 py-16 font-sans text-zinc-900 dark:text-zinc-50">
      <nav className="mb-8 text-sm">
        <Link href="/" className="text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
          ← Home
        </Link>
      </nav>

      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight">Posts</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {totalDocs} published {totalDocs === 1 ? "post" : "posts"} · {POSTS_PAGE_SIZE} per page
        </p>
      </header>

      <ul className="space-y-6">
        {docs.length === 0 ? (
          <li className="text-sm text-zinc-500">
            No posts yet. In the CMS admin go to <strong>Posts</strong> and publish one, or run{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">yarn cms:seed:posts</code>.
          </li>
        ) : (
          docs.map((post) => (
            <li
              key={post.id}
              className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <article>
                <time
                  dateTime={post.publishedAt ?? undefined}
                  className="text-xs font-medium uppercase tracking-wide text-zinc-500"
                >
                  {post.publishedAt
                    ? new Date(post.publishedAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "Draft date"}
                </time>
                <h2 className="mt-2 text-xl font-semibold">
                  <Link href={`/posts/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>
                {post.excerpt ? (
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{post.excerpt}</p>
                ) : null}
                <p className="mt-4">
                  <Link
                    href={`/posts/${post.slug}`}
                    className="text-sm font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-900 dark:text-zinc-100 dark:decoration-zinc-600 dark:hover:decoration-zinc-100"
                  >
                    Read full post
                  </Link>
                </p>
              </article>
            </li>
          ))
        )}
      </ul>

      {totalPages > 1 ? (
        <nav
          className="mt-12 flex items-center justify-between border-t border-zinc-200 pt-8 dark:border-zinc-800"
          aria-label="Pagination"
        >
          <div>
            {hasPrevPage ? (
              <Link
                href={page <= 2 ? "/posts" : `/posts?page=${page - 1}`}
                className="text-sm font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
              >
                Previous
              </Link>
            ) : (
              <span className="text-sm text-zinc-400">Previous</span>
            )}
          </div>
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            Page {page} of {totalPages}
          </span>
          <div>
            {hasNextPage ? (
              <Link
                href={`/posts?page=${page + 1}`}
                className="text-sm font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
              >
                Next
              </Link>
            ) : (
              <span className="text-sm text-zinc-400">Next</span>
            )}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
