import {
  Callout,
  Comment,
  Discussion,
  Divider,
  InlineCode,
  List,
  Spacer,
  TableOfContents,
  TextLink,
  Tweet,
} from "@/components/blocks";
import { CopyHeadingLink } from "@/components/blocks/copy-heading-link";
import { MusingBody } from "@/components/musing-font";
import { remarkHeadings, type MusingOutline } from "@/lib/musing-headings";
import { cn } from "@/lib/utils";
import { compileMDX, type MDXRemoteProps } from "next-mdx-remote/rsc";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

const listClassName =
  "space-y-1.5 pl-5 text-[1em] leading-relaxed font-normal text-inherit marker:text-foreground/65 [&_li>p+p]:mt-2 [&_li>:is(ul,ol)]:mt-1.5";

function MdxCallout({
  children,
  color = "gray",
  icon = "💭",
}: {
  children: ReactNode;
  color?: string;
  icon?: ReactNode;
}) {
  return (
    <Callout
      color={color}
      icon={icon}
      className="gap-2 px-3 font-normal text-inherit sm:gap-3 sm:px-4 sm:leading-relaxed"
      contentClassName="space-y-1"
    >
      {children}
    </Callout>
  );
}

function MdxAnchor({ children, href }: ComponentPropsWithoutRef<"a">) {
  if (!href) return <span>{children}</span>;

  return (
    <TextLink
      href={href}
      className="decoration-foreground/35 underline-offset-[3px]"
    >
      {children}
    </TextLink>
  );
}

function musingHeading(
  Heading: "h2" | "h3" | "h4" | "h5" | "h6",
  style: string,
) {
  return function MdxHeading({ id, children }: ComponentPropsWithoutRef<"h2">) {
    return (
      <div
        className={cn(
          "group/heading text-foreground relative -mb-1.5 font-semibold text-balance first:mt-0 [hr+&]:mt-0",
          style,
          id && "max-sm:pr-9 sm:-ml-8 sm:pl-8",
        )}
      >
        <Heading id={id} className="scroll-mt-16 leading-[1.3]">
          {children}
        </Heading>
        {id && <CopyHeadingLink headingId={id} />}
      </div>
    );
  };
}

const components = {
  a: MdxAnchor,
  blockquote({ children }: ComponentPropsWithoutRef<"blockquote">) {
    return (
      <blockquote className="border-foreground/75 my-1 space-y-3 border-l-[3px] pl-4 sm:pl-5">
        {children}
      </blockquote>
    );
  },
  code: InlineCode,
  // The page title is the article's only h1.
  h1: musingHeading("h2", "mt-6 text-[26px] font-bold sm:text-[28px]"),
  h2: musingHeading("h3", "mt-4 text-[22px] sm:text-2xl"),
  h3: musingHeading("h4", "mt-3 text-xl"),
  h4: musingHeading("h5", "mt-2 text-lg"),
  h5: musingHeading("h6", "mt-2 text-base"),
  h6: musingHeading("h6", "mt-2 text-sm"),
  hr() {
    return <Divider />;
  },
  li({ children }: ComponentPropsWithoutRef<"li">) {
    return <li className="pl-1">{children}</li>;
  },
  ol({ children }: ComponentPropsWithoutRef<"ol">) {
    return (
      <List ordered className={listClassName}>
        {children}
      </List>
    );
  },
  pre({ children }: ComponentPropsWithoutRef<"pre">) {
    return (
      <pre className="bg-muted text-foreground overflow-x-auto rounded-md p-4 font-mono text-[13px] leading-normal">
        {children}
      </pre>
    );
  },
  strong({ children }: ComponentPropsWithoutRef<"strong">) {
    return <strong className="text-foreground font-bold">{children}</strong>;
  },
  ul({ children }: ComponentPropsWithoutRef<"ul">) {
    return <List className={listClassName}>{children}</List>;
  },
  Callout: MdxCallout,
  Comment,
  Discussion,
  Spacer,
  Tweet,
  // A single responsive outline is rendered outside the article flow.
  TableOfContents: () => null,
} satisfies MDXRemoteProps["components"];

export async function MdxContent({ source }: { source: string }) {
  const outline: MusingOutline = { headings: [], hasTableOfContents: false };
  const { content } = await compileMDX({
    source,
    components,
    options: {
      blockJS: false,
      mdxOptions: { remarkPlugins: [[remarkHeadings, outline]] },
    },
  });

  const { headings, hasTableOfContents } = outline;
  const showContents =
    hasTableOfContents || headings.length > 1 || !!headings[0]?.children.length;

  return (
    <>
      {showContents && <TableOfContents headings={headings} />}
      <MusingBody>{content}</MusingBody>
    </>
  );
}
