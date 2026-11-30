import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1f4b6e",
          color: "#f3f6f8",
          fontSize: 108,
          fontFamily: "Georgia, serif",
        }}
      >
        Р
      </div>
    ),
    size,
  );
}
