import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Russian Trainer",
    short_name: "Русский Trainer",
    description: "Grammar drills for Russian adjective endings and cases.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f6f8",
    theme_color: "#f3f6f8",
    lang: "en",
    icons: [
      { src: "/icon", sizes: "192x192", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
