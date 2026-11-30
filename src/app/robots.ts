import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/profile", "/classrooms", "/verify", "/login", "/forgot-password"],
    },
    sitemap: "https://russian-trainer-nine.vercel.app/sitemap.xml",
  };
}
