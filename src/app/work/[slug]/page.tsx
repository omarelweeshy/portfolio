import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudy from "@/components/CaseStudy";
import Page from "@/components/Page";
import { projectBySlug, projects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectBySlug((await params).slug);
  if (!project) return {};
  const title = `${project.name} | Omar Ashraf`;
  const url = `/work/${project.slug}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "Omar Ashraf", title, description: project.tagline, url },
    twitter: { card: "summary_large_image", title, description: project.tagline },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();
  return (
    <Page>
      <CaseStudy key={project.slug} project={project} />
    </Page>
  );
}
