import { ViewTransition } from "react";
import Contact from "./Contact";

/** Wraps every page: gives it the wipe between pages and the shared contact section at the end. */
export default function Page({ children }: { children: React.ReactNode }) {
  const map = (dir: "in" | "out") => ({
    "nav-forward": `page-${dir}`,
    "nav-back": `page-${dir}-back`,
    "nav-morph": `page-${dir}-soft`,
    default: "none",
  });
  return (
    <ViewTransition enter={map("in")} exit={map("out")} default="none">
      <div className="page">
        <main id="main" className="main" tabIndex={-1}>
          {children}
        </main>
        <Contact />
      </div>
    </ViewTransition>
  );
}
