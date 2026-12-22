import type { Metadata } from "next";
import Page from "@/components/Page";
import WorkIndex from "@/components/WorkIndex";
import { projects } from "@/lib/content";

const title = "Work | Omar Ashraf";
const description = `${projects.length} projects by Omar Ashraf: AI, automation, forecasting and real-time 3D websites, each with what is real and what is simulated.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/work" },
  openGraph: { type: "website", siteName: "Omar Ashraf", title, description, url: "/work" },
  twitter: { card: "summary_large_image", title, description },
};

export default function WorkPage() {
  return (
    <Page>
      <section className="index-page" aria-labelledby="index-title">
        <h1 id="index-title" className="index-title">
          Work<sup>{projects.length}</sup>
        </h1>
        <WorkIndex />
      </section>
    </Page>
  );
}
