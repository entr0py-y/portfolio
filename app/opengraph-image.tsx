import { ImageResponse } from "next/og";

// Social preview for link cards (Open Graph and Twitter). Latin text only: the
// built-in font has no Japanese glyphs.
export const alt = "Pushkar Jha, computer science student and developer in New Delhi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          padding: "80px",
          background: "#fdfdfb",
          color: "#1a1a1a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color: "#747878" }}>Quiet Space</div>
        <div style={{ fontSize: 40, marginTop: 28, color: "#1a1a1a" }}>Hi! I&apos;m</div>
        <div style={{ fontSize: 150, fontWeight: 700, lineHeight: 1, color: "#aa8970" }}>Pushkar</div>
        <div style={{ fontSize: 34, marginTop: 28, color: "#747878" }}>
          Computer science student &amp; software developer · New Delhi
        </div>
      </div>
    ),
    { ...size }
  );
}
