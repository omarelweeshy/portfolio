import type { Metadata } from "next";
import Page from "@/components/Page";
import Roll from "@/components/Roll";
import Sea from "@/components/Sea";
import TLink from "@/components/TLink";

export const metadata: Metadata = { title: "Page not found | Omar Ashraf" };

export default function NotFound() {
  return (
    <Page>
      <section className="lost" aria-labelledby="lost-title">
        <Sea className="case-field" from={[0.8, 0.66]} to={[0.76, 0.3]} tall={[[0.76, 0.62], [0.72, 0.4]]} />
        <h1 id="lost-title">
          Off the <em>map</em>
        </h1>
        <div>
          <p>This page does not exist or has moved.</p>
          <TLink className="text-link" href="/work">
            <Roll>See the work</Roll>
          </TLink>
          <TLink className="text-link" href="/" move="back">
            <Roll>Go home</Roll>
          </TLink>
        </div>
      </section>
    </Page>
  );
}
