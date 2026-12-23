import type { Metadata } from "next";
import Page from "@/components/Page";
import Sea from "@/components/Sea";
import WorkIndex from "@/components/WorkIndex";
import { projects } from "@/lib/content";

const title = "Work | Omar Ashraf";
const description = `${projects.length} projects by Omar Ashraf: AI, automation, forecasting and 3D websites.`;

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
        <div className="index-sky" data-sea>
          <Sea from={[0.8, 0.34]} to={[0.78, 0.06]} tall={[[0.84, 0.66], [0.8, 0.2]]} horizon={0.26} />
        </div>
        <h1 id="index-title" className="index-title">
          Work<sup>{projects.length}</sup>
        </h1>
        <WorkIndex />
      </section>
    </Page>
  );
}
