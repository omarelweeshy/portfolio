import Page from "@/components/Page";
import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Work from "@/components/Work";
import World from "@/components/World";
import Marquee from "@/components/Marquee";
import Shore from "@/components/Shore";
import Services from "@/components/Services";
import About from "@/components/About";

export default function Home() {
  return (
    <>
      <Preloader />
      <Page>
        <World>
          <Hero />
          <Statement />
          <Work />
        </World>
        <Shore>
          <Marquee />
          <Services />
          <About />
        </Shore>
      </Page>
    </>
  );
}
