import { PageContent, PageIcon, PageTitle } from "@/components/blocks";
import { MdxContent } from "@/components/mdx";
import { MusingFontMenu } from "@/components/musing-font";
import { WorkspaceShell } from "@/components/workspace";
import { getPageEditedMetadata } from "@/lib/git";
import { isLocalPageId } from "@/lib/local-page-id";
import {
  formatMusingDate,
  getMusingPost,
  getMusingSummaries,
} from "@/lib/musings";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { formatViewCount, getViewCount } from "@/lib/views";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const posts = await getMusingSummaries();

  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getMusingPost(slug);

  if (!post) {
    if (!isLocalPageId(slug)) return {};

    return {
      title: null,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description = `${formatMusingDate(post.date)} • ${post.readTime}`;

  return {
    title: null,
    alternates: {
      canonical: post.href,
    },
    description,
    openGraph: {
      title: post.title,
      description,
      url: `${SITE_URL}${post.href}`,
      siteName: SITE_NAME,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
    },
  };
}

export default async function MusingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getMusingPost(slug);

  if (!post) {
    if (!isLocalPageId(slug)) notFound();

    return <WorkspaceShell activePath={`/musings/${slug}`} />;
  }

  const [commit, views] = await Promise.all([
    getPageEditedMetadata(post.filePath),
    getViewCount(post.href),
  ]);

  return (
    <WorkspaceShell
      commit={commit}
      activePath={post.href}
      pageIcon={post.emoji}
      pageTitle={post.title}
    >
      <PageContent className="max-w-[46rem]">
        <PageIcon>{post.emoji}</PageIcon>
        <PageTitle>{post.title}</PageTitle>
        <div className="text-foreground/70 mb-3 flex items-center justify-between gap-2 text-sm">
          <p className="text-pretty">
            {formatMusingDate(post.date)} • {post.readTime}
            {views !== null && views > 0 && (
              <>
                {" "}
                • {formatViewCount(views)} {views === 1 ? "view" : "views"}
              </>
            )}
          </p>
          <MusingFontMenu />
        </div>
        <MdxContent source={post.content} />
      </PageContent>
    </WorkspaceShell>
  );
}
