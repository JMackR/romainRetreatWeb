import Link from "next/link";

import { fetchMediaSample } from "@/lib/payload-graphql";

/** Avoid prerender hanging on GraphQL when the CMS is not running during `next build`. */
export const dynamic = "force-dynamic";

export default async function Home() {
  const result = await fetchMediaSample();

  return (
    <div className="bg-muted/30 text-foreground flex min-h-full flex-1 flex-col px-6 py-16 font-sans">
      <main className="mx-auto w-full max-w-2xl">
        <p className="mb-6 text-sm">
          <Link
            href="/posts"
            className="text-primary font-medium underline decoration-border underline-offset-4 hover:decoration-primary"
          >
            Paginated posts feed →
          </Link>
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Payload GraphQL sample</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Server-rendered query: <code className="rounded bg-zinc-200 px-1 py-0.5 text-xs dark:bg-zinc-800">allMedia(limit: 5)</code>{" "}
          (public read on the Media collection).
        </p>

        {!result.ok ? (
          <p className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            {result.message}
            <span className="mt-2 block text-xs text-amber-800/90 dark:text-amber-200/80">
              Start the CMS with{" "}
              <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/80">yarn fullstack:dev</code> or{" "}
              <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/80">yarn cms:dev</code>. Use{" "}
              <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/80">http://127.0.0.1:3001/api/graphql</code> in{" "}
              <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/80">.env.local</code> if <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/80">localhost</code> fails (IPv4 vs IPv6).
            </span>
          </p>
        ) : (
          <section className="mt-8">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Total media in CMS:{" "}
                <span className="text-foreground font-medium">
                {result.data.allMedia.totalDocs}
              </span>
            </p>
            <ul className="mt-4 space-y-3">
              {result.data.allMedia.docs.length === 0 ? (
                <li className="text-sm text-zinc-500">
                  No media yet. Upload items in the Payload admin → Media.
                </li>
              ) : (
                result.data.allMedia.docs.map((doc) => (
                  <li
                    key={doc.id}
                    className="bg-card text-card-foreground rounded-lg border border-border p-4 text-sm"
                  >
                    <span className="font-medium">{doc.alt}</span>
                    <span className="text-muted-foreground ml-2">#{doc.id}</span>
                    {doc.url ? (
                      <div className="text-muted-foreground mt-1 truncate font-mono text-xs">
                        {doc.url}
                      </div>
                    ) : null}
                  </li>
                ))
              )}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
