"use client";

import { useDisclosure } from "@/components/blocks/use-disclosure";
import { cn } from "@/lib/utils";
import { useSyncExternalStore, type ReactNode } from "react";
import styles from "./mdx.module.css";

const fonts = {
  Default: "font-sans",
  Serif: "font-serif",
  Mono: "font-mono",
};
type Font = keyof typeof fonts;
const storageKey = "brennen.dev:musing-font";
let temporaryFont: Font | undefined;

function readFont(): Font {
  if (temporaryFont) return temporaryFont;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === "Serif" || stored === "Mono") return stored;
  } catch {
    // The browser may block storage.
  }
  return "Default";
}

function saveFont(font: Font) {
  try {
    window.localStorage.setItem(storageKey, font);
    temporaryFont = undefined;
  } catch {
    temporaryFont = font;
  }
  window.dispatchEvent(new Event(storageKey));
}

function subscribe(update: () => void) {
  window.addEventListener(storageKey, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(storageKey, update);
    window.removeEventListener("storage", update);
  };
}

function useMusingFont() {
  return useSyncExternalStore<Font>(subscribe, readFont, () => "Default");
}

export function MusingFontMenu() {
  const font = useMusingFont();
  const { id, trigger, panel, open, setOpen } = useDisclosure();

  function select(next: Font) {
    saveFont(next);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div className="relative -my-2.5 -mr-2 shrink-0 sm:-my-1.5">
      <button
        type="button"
        ref={trigger}
        aria-label="Reading font"
        title="Reading font"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="hover:bg-accent hover:text-foreground focus-visible:outline-foreground/60 aria-expanded:bg-accent aria-expanded:text-foreground flex size-10 cursor-pointer items-center justify-center rounded text-base font-medium -outline-offset-2 focus-visible:outline-2 sm:h-8"
      >
        Aa
      </button>
      <div
        id={id}
        ref={panel}
        role="group"
        aria-label="Reading font"
        hidden={!open}
        className="bg-popover text-popover-foreground border-border absolute top-full right-0 z-35 mt-1 w-56 rounded-lg border p-1.25 shadow-lg"
      >
        <div className="grid grid-cols-3 gap-1">
          {(Object.keys(fonts) as Font[]).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={font === name}
              onClick={() => select(name)}
              className="hover:bg-accent focus-visible:outline-foreground/60 aria-pressed:bg-accent flex cursor-pointer flex-col items-center gap-1 rounded py-2 -outline-offset-2 focus-visible:outline-2 aria-pressed:text-[#1769b6] dark:aria-pressed:text-[#67b5f5]"
            >
              <span aria-hidden="true" className={cn("text-2xl", fonts[name])}>
                Ag
              </span>
              <span className="text-xs">{name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MusingBody({ children }: { children: ReactNode }) {
  const font = useMusingFont();
  return (
    <div
      className={cn(
        styles.prose,
        fonts[font],
        font === "Default" && "text-base sm:text-lg",
        font === "Serif" && "text-lg sm:text-xl",
        font === "Mono" && "text-[15px] sm:text-base",
      )}
    >
      {children}
    </div>
  );
}
