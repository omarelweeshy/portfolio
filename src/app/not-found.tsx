import type { Metadata } from "next";
import Page from "@/components/Page";
import Roll from "@/components/Roll";
import ShaderField from "@/components/ShaderField";
import TLink from "@/components/TLink";

export const metadata: Metadata = { title: "Page not found | Omar Ashraf" };

export default function NotFound() {
  return (
    <Page>
      <section className="lost" aria-labelledby="lost-title">
        <ShaderField className="case-field" />
        <h1 id="lost-title">
          Off the <em>map</em>
        </h1>
        <div>
          <p>This page does not exist, or it moved. The work is still here.</p>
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
