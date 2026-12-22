import Page from "@/components/Page";
import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Work from "@/components/Work";
import Marquee from "@/components/Marquee";
import Services from "@/components/Services";
import About from "@/components/About";

export default function Home() {
  return (
    <>
      <Preloader />
      <Page>
        <Hero />
        <Statement />
        <Work />
        <Marquee />
        <Services />
        <About />
      </Page>
    </>
  );
}
