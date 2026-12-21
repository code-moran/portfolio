import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export function renderOgCard({
  kicker,
  title,
  subtitle,
  footerLeft = "Titus Njiru",
  footerRight = "titusnjiru.dev",
}: {
  kicker: string;
  title: string;
  subtitle: string;
  footerLeft?: string;
  footerRight?: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(145deg, #0f172a 0%, #164e63 55%, #083344 100%)",
          color: "#f8fafc",
          padding: "64px",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#67e8f9",
            fontFamily: "Arial, Helvetica, sans-serif",
            fontWeight: 700,
          }}
        >
          {kicker}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 64, lineHeight: 1.08, fontWeight: 700, maxWidth: 1020 }}>
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 32,
              lineHeight: 1.35,
              color: "#e2e8f0",
              maxWidth: 960,
              fontFamily: "Arial, Helvetica, sans-serif",
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "Arial, Helvetica, sans-serif",
            fontSize: 24,
            color: "#cbd5e1",
          }}
        >
          <span>{footerLeft}</span>
          <span>{footerRight}</span>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE,
  );
}
