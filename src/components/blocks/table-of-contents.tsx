"use client";

import type { MusingHeading } from "@/lib/musing-headings";
import { cn } from "@/lib/utils";
import { ChevronDown, List } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useDisclosure } from "./use-disclosure";

function canHoverOutline() {
  return window.matchMedia("(min-width: 64rem) and (hover: hover)").matches;
}

function flatten(headings: MusingHeading[]): MusingHeading[] {
  return headings.flatMap((heading) => [heading, ...flatten(heading.children)]);
}

function useCurrentHeading(entries: MusingHeading[]) {
  const [current, setCurrent] = useState(entries[0]?.id);

  useEffect(() => {
    const targets = entries
      .map(({ id }) => document.getElementById(id))
      .filter((element) => element !== null);
    if (!targets.length) return;

    function update() {
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      // A short final section may not scroll all the way up to the toolbar.
      if (atEnd) {
        const linked = targets.find((target) => target.matches(":target"));
        if (linked && linked.getBoundingClientRect().top >= 60) {
          setCurrent(linked.id);
          return;
        }
      }
      let active = targets[0];
      for (const target of targets) {
        if (
          (!atEnd || !window.scrollY) &&
          target.getBoundingClientRect().top > 80
        )
          break;
        active = target;
      }
      setCurrent(active?.id);
    }

    // Recalculate when images load or the reader changes the typeface.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", update);
      window.removeEventListener("resize", update);
    };
  }, [entries]);

  return current;
}

function HeadingList({
  headings,
  current,
}: {
  headings: MusingHeading[];
  current?: string;
}) {
  return (
    <ol>
      {headings.map(({ id, title, children }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === current ? "location" : undefined}
            className={cn(
              "text-foreground/70 hover:bg-accent hover:text-foreground focus-visible:outline-primary block rounded-sm px-2 py-2 leading-5 wrap-anywhere -outline-offset-2 focus-visible:outline-2 lg:py-1.5",
              id === current && "bg-accent text-foreground font-medium",
            )}
          >
            {title}
          </a>
          {children.length > 0 && (
            <HeadingList headings={children} current={current} />
          )}
        </li>
      ))}
    </ol>
  );
}

export function TableOfContents({ headings }: { headings: MusingHeading[] }) {
  const entries = useMemo(() => flatten(headings), [headings]);
  const current = useCurrentHeading(entries);
  const { id, trigger, panel, open, setOpen } = useDisclosure();

  useEffect(() => {
    if (!open) return;
    const list = panel.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (link && list && list.scrollHeight > list.clientHeight) {
      list.scrollTo({ top: link.offsetTop - list.clientHeight / 2 });
    }
  }, [open, panel]);

  if (!entries.length) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="relative z-30 -mt-2 mb-1 w-fit font-sans text-sm lg:fixed lg:top-1/2 lg:right-1 lg:m-0 lg:-translate-y-1/2"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && canHoverOutline()) {
          setOpen(true);
        }
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          canHoverOutline() &&
          !panel.current?.matches(":focus-within")
        ) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label="Table of contents"
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          // Hover already opened the desktop outline before the click.
          setOpen((event.detail > 0 && canHoverOutline()) || !open);
        }}
        className="text-foreground/70 hover:text-foreground hover:bg-accent -ml-2 flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 lg:ml-0 lg:w-11 lg:justify-center lg:py-4 lg:hover:bg-transparent"
      >
        <span className="flex items-center gap-2 lg:hidden">
          <List className="size-4" />
          Contents
          <ChevronDown className={cn("size-3.5", open && "rotate-180")} />
        </span>
        <span
          aria-hidden="true"
          className="hidden max-h-[50dvh] w-5 flex-col items-end lg:flex"
        >
          {entries.map((entry) => (
            <span
              key={entry.id}
              className="flex h-3 min-h-0 w-full items-center justify-end"
            >
              <span
                className={cn(
                  "h-0.5 rounded-full",
                  entry.id === current
                    ? "bg-foreground/80"
                    : "bg-foreground/25",
                )}
                style={{ width: Math.max(8, 20 - (entry.depth - 1) * 4) }}
              />
            </span>
          ))}
        </span>
      </button>
      <div
        ref={panel}
        id={id}
        hidden={!open}
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) {
            setOpen(false);
          }
        }}
        className={cn(
          "bg-popover text-popover-foreground border-border absolute top-full -left-2 mt-1 max-h-[min(40dvh,20rem)] w-60 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border p-1.5 shadow-lg [&_ol_ol]:ps-3",
          "lg:top-1/2 lg:right-full lg:left-auto lg:mt-0 lg:max-h-[60dvh] lg:-translate-y-1/2 lg:overscroll-contain",
        )}
      >
        <HeadingList headings={headings} current={current} />
      </div>
    </nav>
  );
}
