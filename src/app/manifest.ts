import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Bench — learn AI by doing",
    short_name: "Bench",
    description:
      "A pixel lab where complete beginners learn to actually use AI. Quests, bosses, tools, evals, MCP, APIs and a terminal.",
    start_url: "/campus",
    scope: "/",
    display: "standalone",
    background_color: "#060a09",
    theme_color: "#060a09",
    lang: "en-IN",
    dir: "ltr",
    categories: ["education", "productivity"],
    prefer_related_applications: false,
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Continue",
        short_name: "Continue",
        description: "Open the campus and continue the next lesson.",
        url: "/campus",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Notebook",
        short_name: "Notebook",
        description: "Open every artifact you have earned.",
        url: "/notebook",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Daily drill",
        short_name: "Drill",
        description: "Review three cards from the ranks you have opened.",
        url: "/drill",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
