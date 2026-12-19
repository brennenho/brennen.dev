import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const pageTitleClassName =
  "text-[42px] leading-[1.12] font-bold tracking-normal text-foreground sm:text-[48px]";

export function PageTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1 className={cn(pageTitleClassName, "mb-[10px]", className)}>
      {children}
    </h1>
  );
}

type HeadingProps = {
  children: ReactNode;
  className?: string;
  id?: string;
};

export function SectionTitle({ children, className, id }: HeadingProps) {
  return (
    <h2
      id={id}
      className={cn(
        "text-foreground text-[24px] leading-tight font-bold sm:text-[26px]",
        className,
      )}
    >
      {children}
    </h2>
  );
}

export function SubsectionTitle({ children, className, id }: HeadingProps) {
  return (
    <h3
      id={id}
      className={cn(
        "text-foreground text-[20px] leading-tight font-bold",
        className,
      )}
    >
      {children}
    </h3>
  );
}
