"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, Link2 } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyHeadingLink({ headingId }: { headingId: string }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Link2;
  const label = copied ? "Heading link copied" : "Copy link to heading";

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = headingId;

    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
    } catch {
      window.prompt("Copy link to heading", url.href);
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-describedby={headingId}
      title={label}
      onClick={copyLink}
      className={cn(
        // Align to the first line, even when the heading wraps.
        "absolute top-3 -right-2 -translate-y-1/2 group-has-[>h2]/heading:top-4 sm:right-auto sm:left-0 sm:size-6",
        "text-muted-foreground cursor-pointer transition-colors motion-reduce:transition-none",
        !copied &&
          "group-hover/heading:opacity-100 focus-visible:opacity-100 sm:[@media(hover:hover)]:opacity-0",
      )}
    >
      <Icon
        aria-hidden="true"
        className={copied ? "text-primary" : undefined}
      />
    </Button>
  );
}
