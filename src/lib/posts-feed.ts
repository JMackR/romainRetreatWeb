import { payloadGraphql } from "@/lib/graphql-client";

export const POSTS_PAGE_SIZE = 5;

const POSTS_FEED_QUERY = /* GraphQL */ `
  query PostsFeed($page: Int!, $limit: Int!) {
    Posts(page: $page, limit: $limit, sort: "-publishedAt") {
      docs {
        id
        title
        slug
        excerpt
        publishedAt
      }
      totalDocs
      page
      totalPages
      hasNextPage
      hasPrevPage
    }
  }
`;

const POST_BY_SLUG_QUERY = /* GraphQL */ `
  query PostBySlug($slug: String!) {
    Posts(where: { slug: { equals: $slug } }, limit: 1) {
      docs {
        id
        title
        slug
        excerpt
        body
        publishedAt
      }
    }
  }
`;

export type FeedPost = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  publishedAt: string | null;
};

export type PostsFeedQuery = {
  Posts: {
    docs: FeedPost[];
    totalDocs: number;
    page: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
};

export type PostDetail = FeedPost & { body: unknown };

export type PostBySlugQuery = {
  Posts: {
    docs: PostDetail[];
  };
};

export async function fetchPostsPage(page: number) {
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  return payloadGraphql<PostsFeedQuery>(
    POSTS_FEED_QUERY,
    { page: safePage, limit: POSTS_PAGE_SIZE },
    { revalidate: 60 },
  );
}

export async function fetchPostBySlug(slug: string) {
  return payloadGraphql<PostBySlugQuery>(
    POST_BY_SLUG_QUERY,
    { slug },
    { revalidate: 60 },
  );
}
