import {
  Callout,
  Comment,
  Discussion,
  Divider,
  InlineCode,
  List,
  Paragraph,
  SectionTitle,
  Spacer,
  SubsectionTitle,
  TableOfContents,
  TextLink,
  Tweet,
} from "@/components/blocks";
import { CopyHeadingLink } from "@/components/blocks/copy-heading-link";
import { remarkHeadings, type MusingHeading } from "@/lib/musing-headings";
import { cn } from "@/lib/utils";
import { compileMDX, type MDXRemoteProps } from "next-mdx-remote/rsc";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

const blockGapClassName = "gap-[12px] sm:gap-[14px]";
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
    <Callout color={color} icon={icon}>
      {children}
    </Callout>
  );
}

function MdxAnchor({ children, href }: ComponentPropsWithoutRef<"a">) {
  if (!href) return <span>{children}</span>;

  return <TextLink href={href}>{children}</TextLink>;
}

function musingHeading(
  Heading: typeof SectionTitle | "h4" | "h5" | "h6",
  spacing?: string,
) {
  return function MdxHeading({ id, children }: ComponentPropsWithoutRef<"h2">) {
    return (
      <div
        className={cn(
          "group/heading relative",
          spacing,
          id && "max-sm:pr-9 sm:-ml-8 sm:pl-8",
        )}
      >
        <Heading id={id}>{children}</Heading>
        {id && <CopyHeadingLink headingId={id} />}
      </div>
    );
  };
}

const components = {
  a: MdxAnchor,
  blockquote({ children }: ComponentPropsWithoutRef<"blockquote">) {
    return <MdxCallout>{children}</MdxCallout>;
  },
  code: InlineCode,
  h1: musingHeading(SectionTitle),
  h2: musingHeading(SectionTitle, "mt-7"),
  h3: musingHeading(SubsectionTitle, "mt-4"),
  h4: musingHeading("h4"),
  h5: musingHeading("h5"),
  h6: musingHeading("h6"),
  hr() {
    return <Divider />;
  },
  li({ children }: ComponentPropsWithoutRef<"li">) {
    return <li className="pl-1">{children}</li>;
  },
  ol({ children }: ComponentPropsWithoutRef<"ol">) {
    return <List ordered>{children}</List>;
  },
  p({ children }: ComponentPropsWithoutRef<"p">) {
    return <Paragraph>{children}</Paragraph>;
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
    return <List>{children}</List>;
  },
  Callout: MdxCallout,
  Comment,
  Discussion,
  Spacer,
  Tweet,
} satisfies MDXRemoteProps["components"];

export async function MdxContent({ source }: { source: string }) {
  const headings: MusingHeading[] = [];
  const { content } = await compileMDX({
    source,
    components: {
      ...components,
      TableOfContents: () => <TableOfContents headings={headings} />,
    },
    options: {
      blockJS: false,
      mdxOptions: { remarkPlugins: [[remarkHeadings, headings]] },
    },
  });

  return (
    <div
      className={`flex flex-col ${blockGapClassName} [&_:is(h1,h2,h3,h4,h5,h6)]:scroll-mt-16`}
    >
      {content}
    </div>
  );
}
