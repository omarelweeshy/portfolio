import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { projectBySlug, projects } from "@/lib/content";

export const alt = "Project by Omar Ashraf";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const project = projectBySlug((await params).slug)!;
  const photo = project.image
    ? `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "public", project.image))).toString("base64")}`
    : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0e0b10", backgroundImage: "linear-gradient(160deg, #191320 0%, #3c222e 62%, #6e3f3f 100%)", color: "#f3e7da", fontFamily: "sans-serif" }}>
        <div style={{ width: photo ? 560 : 1200, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 56 }}>
          <span style={{ fontSize: 24, color: project.tone }}>{project.category}</span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: photo ? 76 : 120, fontWeight: 700, lineHeight: 0.95, letterSpacing: -4 }}>{project.name}</span>
            <span style={{ fontSize: 28, lineHeight: 1.3, marginTop: 28, color: "#d9c6c0" }}>{project.tagline}</span>
          </div>
          <span style={{ fontSize: 24 }}>Omar Ashraf</span>
        </div>
        {photo && (
          <div style={{ display: "flex", width: 640, height: "100%", overflow: "hidden", borderLeft: `6px solid ${project.tone}` }}>
            <img src={photo} width={1008} height={630} style={{ marginLeft: -184 }} />
          </div>
        )}
      </div>
    ),
    size,
  );
}
