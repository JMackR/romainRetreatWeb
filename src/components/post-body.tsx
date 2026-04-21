import { convertLexicalToHTML } from "@payloadcms/richtext-lexical/html";
import type { SerializedEditorState } from "lexical";

function parseBody(raw: unknown): SerializedEditorState {
  if (raw == null) {
    return { root: { type: "root", children: [], direction: null, format: "", indent: 0, version: 1 } } as unknown as SerializedEditorState;
  }
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as SerializedEditorState;
    } catch {
      return {
        root: {
          type: "root",
          children: [
            {
              type: "paragraph",
              children: [{ type: "text", detail: 0, format: 0, mode: "normal", style: "", text: raw, version: 1 }],
              direction: null,
              format: "",
              indent: 0,
              textFormat: 0,
              textStyle: "",
              version: 1,
            },
          ],
          direction: null,
          format: "",
          indent: 0,
          version: 1,
        },
      } as unknown as SerializedEditorState;
    }
  }
  return raw as SerializedEditorState;
}

type Props = {
  data: unknown;
};

export function PostBody({ data }: Props) {
  const state = parseBody(data);
  const html = convertLexicalToHTML({
    data: state,
    disableContainer: true,
  });

  return (
    <div
      className="payload-richtext prose prose-zinc mt-10 max-w-none dark:prose-invert prose-headings:scroll-mt-20 prose-p:leading-relaxed prose-a:text-zinc-900 prose-a:underline dark:prose-a:text-zinc-100"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
