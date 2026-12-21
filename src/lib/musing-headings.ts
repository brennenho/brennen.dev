import type { Root } from "mdast";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";

export type MusingHeading = {
  id: string;
  title: string;
  depth: number;
  children: MusingHeading[];
};

function headingId(title: string, used: Set<string>) {
  const base =
    title
      .normalize()
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^\p{L}\p{M}\p{N}_]+/gu, "-")
      .replace(/^-|-$/g, "") || "section";
  let id = base;
  let suffix = 2;
  while (used.has(id)) id = `${base}-${suffix++}`;
  used.add(id);
  return id;
}

export type MusingOutline = {
  headings: MusingHeading[];
  hasTableOfContents: boolean;
};

export function remarkHeadings(outline: MusingOutline) {
  return (tree: Root) => {
    const used = new Set<string>();
    const parents: MusingHeading[] = [];

    // Reserve hand-written anchors even when they appear later in the article.
    visit(tree, (node) => {
      if (!("attributes" in node)) return;
      if (node.name === "TableOfContents") outline.hasTableOfContents = true;
      for (const attr of node.attributes) {
        if (
          attr.type === "mdxJsxAttribute" &&
          attr.name === "id" &&
          typeof attr.value === "string"
        ) {
          used.add(attr.value);
        }
      }
    });

    visit(tree, "heading", (node) => {
      const title = toString(node).trim();
      if (!title) return;

      const id = headingId(title, used);
      node.data ??= {};
      node.data.hProperties = { ...node.data.hProperties, id };

      // Nest under the nearest preceding heading of a shallower depth.
      while ((parents.at(-1)?.depth ?? 0) >= node.depth) parents.pop();
      const entry = { id, title, depth: node.depth, children: [] };
      const siblings = parents.at(-1)?.children ?? outline.headings;
      siblings.push(entry);
      parents.push(entry);
    });
  };
}
