import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MdxContent } from "./mdx";

async function renderMdx(source: string) {
  return renderToStaticMarkup(await MdxContent({ source }));
}

describe("MDX table of contents", () => {
  it("links to the whole document and nests subsections under their parents", async () => {
    const html = await renderMdx(`
## First

<TableOfContents />

### A **bold** idea

#### Going deeper

## Last
`);
    const nav = /<nav.*?<\/nav>/s.exec(html)?.[0];
    expect(nav).toContain('aria-label="Table of contents"');
    expect(nav).toContain("First</a><ol>");
    expect(nav).toContain("A bold idea</a><ol>");
    expect(nav).toContain("Going deeper</a></li></ol></li></ol></li><li>");
    for (const id of ["first", "a-bold-idea", "going-deeper", "last"]) {
      expect(nav).toContain(`href="#${id}"`);
      expect(html).toContain(`id="${id}"`);
    }
  });

  it("handles repeated, non-Latin, and symbol-only headings without indexing code", async () => {
    const html = await renderMdx(`
<TableOfContents />

# Café 東京
## Café 東京
## Café 東京 2
### 🌻

~~~md
## Example
~~~
`);
    expect(html.match(/href="#[^"]+"/g)).toEqual([
      'href="#café-東京"',
      'href="#café-東京-2"',
      'href="#café-東京-2-2"',
      'href="#section"',
    ]);
  });

  it("automatically indexes multiple sections, including nested sections", async () => {
    for (const source of ["# First\n\n# Second", "# First\n\n## Second"]) {
      const html = await renderMdx(source);
      expect(html.match(/<nav /g)).toHaveLength(1);
      expect(html).toContain('href="#first"');
      expect(html).toContain('href="#second"');
      expect(html).toContain('aria-current="location"');
    }
  });

  it("skips empty outlines and allows a single section to opt in", async () => {
    expect(await renderMdx("<TableOfContents />\n\nHello")).not.toContain(
      "<nav",
    );
    expect(await renderMdx("## Hello")).not.toContain("<nav");
    expect(await renderMdx("<TableOfContents />\n\n## Hello")).toContain(
      'href="#hello"',
    );
  });

  it("keeps manually authored anchors unique", async () => {
    const html = await renderMdx(`
<TableOfContents />

## <span id="intro">Intro</span>

<div id="intro-2" />
`);
    expect(html.match(/id="intro"/g)).toHaveLength(1);
    expect(html).toContain('href="#intro-3"');
    expect(html).toContain('id="intro-3"');
  });
});

describe("MDX heading links", () => {
  it("reserves h1 for the page title and provides a copy button for every level", async () => {
    const html = await renderMdx(`
# First
## A **bold** idea
### First
#### Four
##### Five
###### Six

~~~md
## Example
~~~
`);
    expect(html.match(/aria-label="Copy link to heading"/g)).toHaveLength(6);
    expect(html).not.toContain("<h1 ");
    expect(html).toContain('<h2 id="first"');
    expect(html).toContain('<h3 id="a-bold-idea"');
    expect(html).toContain('<h4 id="first-2"');
    for (const id of [
      "first",
      "a-bold-idea",
      "first-2",
      "four",
      "five",
      "six",
    ]) {
      expect(html).toContain(`id="${id}"`);
      expect(html).toContain(`aria-describedby="${id}"`);
    }
  });
});

it("renders a Markdown quote separately from an explicit callout", async () => {
  const html = await renderMdx(`
> A quote with **emphasis**

<Callout icon="💡" color="blue">A tip</Callout>
`);
  expect(html).toMatch(
    /<blockquote[^>]*>.*A quote with <strong.*emphasis.*<\/blockquote>/s,
  );
  expect(html.match(/block-callout/g)).toHaveLength(1);
  expect(html).toContain("💡");
  expect(html).not.toContain("💭");
});
