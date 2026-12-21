import { ImageResponse } from "next/og";

export function generateImageMetadata() {
  return [
    {
      id: "192",
      size: { width: 192, height: 192 },
      contentType: "image/png",
      alt: "Titus Njiru icon",
    },
    {
      id: "512",
      size: { width: 512, height: 512 },
      contentType: "image/png",
      alt: "Titus Njiru icon",
    },
  ];
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const resolvedId = await id;
  const dimension = resolvedId === "192" ? 192 : 512;
  const fontSize = Math.round(dimension * 0.52);
  const borderRadius = Math.round(dimension * 0.16);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f172a",
          color: "#67e8f9",
          fontSize,
          fontWeight: 700,
          borderRadius,
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        TN
      </div>
    ),
    {
      width: dimension,
      height: dimension,
    },
  );
}
