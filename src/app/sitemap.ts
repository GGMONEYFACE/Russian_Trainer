import type { MetadataRoute } from "next";

const base = "https://russian-trainer-nine.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/learn",
    "/practice",
    "/practice/gender",
    "/practice/case-endings",
    "/practice/genitive",
    "/reference",
    "/suggestions",
    "/login",
    "/register",
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));
}
