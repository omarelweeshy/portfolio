import { ViewTransition } from "react";

/** The project picture that travels from a list into the project's own page. */
export default function Morph({ slug, children }: { slug?: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={slug ? `picture-${slug}` : undefined} share={{ "nav-morph": "morph", default: "none" }} default="none">
      {children}
    </ViewTransition>
  );
}
