const CLOUDINARY_UPLOAD_MARKER = "/image/upload/";

export type OptimizeImageOptions = {
  width?: number;
  height?: number;
  crop?: "limit" | "fill" | "fit";
  quality?: "auto" | "auto:eco" | "auto:good" | "auto:best";
};

export function isCloudinaryUrl(url?: string | null): url is string {
  if (!url) return false;
  return url.startsWith("https://res.cloudinary.com/") && url.includes(CLOUDINARY_UPLOAD_MARKER);
}

/**
 * Injects Cloudinary automatic format (AVIF/WebP), quality, DPR, and responsive width
 * transformations into any res.cloudinary.com URL. Non-Cloudinary URLs are returned as-is.
 */
export function getOptimizedImageUrl(src: string, options: OptimizeImageOptions = {}): string {
  if (!isCloudinaryUrl(src)) {
    return src;
  }

  const { width = 1400, height, crop = "limit", quality = "auto:good" } = options;
  const [prefix, remainder] = src.split(CLOUDINARY_UPLOAD_MARKER);
  if (!remainder) return src;

  // Strip any existing transformation segment (before v123456/ or folder/publicId)
  const segments = remainder.split("/");
  const firstSegment = segments[0] ?? "";
  const looksLikeTransform =
    firstSegment.includes("_") && !firstSegment.startsWith("v") && !firstSegment.includes(".");
  const assetPath = looksLikeTransform ? segments.slice(1).join("/") : remainder;

  const transforms = ["f_auto", `q_${quality}`, "dpr_auto"];
  if (crop === "fill" && width && height) {
    transforms.push(`c_fill,g_auto,w_${width},h_${height}`);
  } else if (width) {
    transforms.push(`c_${crop},w_${width}`);
  }

  return `${prefix}${CLOUDINARY_UPLOAD_MARKER}${transforms.join(",")}/${assetPath}`;
}

export function getCloudinarySrcSet(src: string, widths: number[] = [480, 768, 1080, 1440]): string | undefined {
  if (!isCloudinaryUrl(src)) {
    return undefined;
  }

  return widths.map((w) => `${getOptimizedImageUrl(src, { width: w })} ${w}w`).join(", ");
}
