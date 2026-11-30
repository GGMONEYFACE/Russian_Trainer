import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Russian Trainer grammar lab";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "#f3f6f8",
          color: "#1f4b6e",
        }}
      >
        <div style={{ fontSize: 42, letterSpacing: 2 }}>GRAMMAR LAB</div>
        <div style={{ fontSize: 84, marginTop: 12 }}>Русский Trainer</div>
        <div style={{ fontSize: 36, marginTop: 24, color: "#243044" }}>
          Adjective endings, cases, and genitive quantities
        </div>
      </div>
    ),
    size,
  );
}
