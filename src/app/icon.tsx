import { ImageResponse } from "next/og";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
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
          fontSize: 120,
          fontFamily: "Georgia, serif",
        }}
      >
        Р
      </div>
    ),
    size,
  );
}
