"use client";

import Link from "next/link";

export default function PostsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16 font-sans text-zinc-900 dark:text-zinc-50">
      <div className="rounded-lg border border-amber-900/40 bg-amber-950/50 px-4 py-3 text-amber-50">
        <p className="font-semibold">Something went wrong.</p>
        {error.message ? (
          <p className="mt-2 text-sm text-amber-100/90">{error.message}</p>
        ) : null}
        {error.digest ? <p className="mt-1 font-mono text-xs text-amber-200/70">{error.digest}</p> : null}
      </div>
      <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
        Run <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">yarn fullstack:dev</code> (or{" "}
        <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">yarn cms:dev</code> in another terminal) and seed with{" "}
        <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">yarn cms:seed:posts</code>. If the CMS is up but this still fails, set{" "}
        <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">NEXT_PUBLIC_PAYLOAD_GRAPHQL_URL</code> to{" "}
        <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">http://127.0.0.1:3001/api/graphql</code> in{" "}
        <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">.env.local</code>, then restart the web dev server.
      </p>
      <div className="mt-6 flex gap-4 text-sm">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-900 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Try again
        </button>
        <Link href="/" className="text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
          ← Home
        </Link>
      </div>
    </div>
  );
}
