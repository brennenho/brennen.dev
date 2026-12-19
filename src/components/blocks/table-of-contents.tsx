import type { MusingHeading } from "@/lib/musing-headings";

function HeadingList({ headings }: { headings: MusingHeading[] }) {
  return (
    <ol>
      {headings.map(({ id, title, children }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            className="text-foreground/70 decoration-foreground/25 hover:bg-accent hover:text-foreground focus-visible:outline-primary block rounded-sm px-1.5 py-1 leading-5 wrap-anywhere underline underline-offset-4 focus-visible:outline-2"
          >
            {title}
          </a>
          {children.length > 0 && <HeadingList headings={children} />}
        </li>
      ))}
    </ol>
  );
}

export function TableOfContents({ headings }: { headings: MusingHeading[] }) {
  if (!headings.length) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="-mx-1.5 my-1 text-sm [&_ol_ol]:ps-6"
    >
      <HeadingList headings={headings} />
    </nav>
  );
}
