import { ImageResponse } from "next/og";

// Link-preview card for when the survey is shared on LinkedIn, WhatsApp, email etc.
export const alt = "Careomat Care Technology Survey: help us make care work simpler.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0f1f3d",
          color: "#f8fafc",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>
          careomat<span style={{ color: "#2563eb" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#f59e0b",
            }}
          >
            Care Technology Survey
          </div>
          <div style={{ display: "flex", fontSize: 80, fontWeight: 600, lineHeight: 1.05, letterSpacing: "-0.04em" }}>
            Help us make care work simpler.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#cbd5e1" }}>
          <span>A 3-minute survey for care providers</span>
          <span>careomat.co.uk/survey</span>
        </div>
      </div>
    ),
    size
  );
}
