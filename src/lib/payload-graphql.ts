import { payloadGraphql } from "@/lib/graphql-client";

const MEDIA_SAMPLE_QUERY = /* GraphQL */ `
  query MediaSample {
    allMedia(limit: 5) {
      docs {
        id
        alt
        url
      }
      totalDocs
    }
  }
`;

export type MediaSampleQuery = {
  allMedia: {
    docs: Array<{ id: number; alt: string; url: string | null }>;
    totalDocs: number;
  };
};

export async function fetchMediaSample(): Promise<
  | { ok: true; data: MediaSampleQuery }
  | { ok: false; message: string }
> {
  return payloadGraphql<MediaSampleQuery>(MEDIA_SAMPLE_QUERY);
}
