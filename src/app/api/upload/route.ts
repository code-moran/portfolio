import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdminSession } from "@/lib/auth";
import { getOptimizedImageUrl } from "@/lib/cloudinary";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

function getCloudinaryConfig() {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";
  const baseFolder = process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "portfolio";

  return {
    cloudName,
    apiKey,
    apiSecret,
    baseFolder,
    configured: Boolean(cloudName && apiKey && apiSecret),
  };
}

function signParams(params: Record<string, string>, apiSecret: string) {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto.createHash("sha1").update(`${sorted}${apiSecret}`).digest("hex");
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!isAdminSession(session)) {
    return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  }

  const { configured, cloudName } = getCloudinaryConfig();
  return NextResponse.json({ configured, cloudName: configured ? cloudName : null });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!isAdminSession(session)) {
    return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  }

  const config = getCloudinaryConfig();
  if (!config.configured) {
    return NextResponse.json(
      {
        message:
          "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      },
      { status: 503 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folderSuffix = String(formData.get("folder") || "general")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "No image file provided." }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { message: "Unsupported file type. Upload JPEG, PNG, WebP, AVIF, or GIF." },
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json({ message: "File exceeds 10 MB upload limit." }, { status: 400 });
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = folderSuffix ? `${config.baseFolder}/${folderSuffix}` : config.baseFolder;

  // Optimize on save: cap stored dimensions to 1920px and apply smart compression
  const incomingTransformation = "c_limit,w_1920,h_1920,q_auto:good";

  const paramsToSign: Record<string, string> = {
    folder,
    timestamp,
    transformation: incomingTransformation,
  };
  const signature = signParams(paramsToSign, config.apiSecret);

  const uploadBody = new FormData();
  uploadBody.append("file", file);
  uploadBody.append("api_key", config.apiKey);
  uploadBody.append("timestamp", timestamp);
  uploadBody.append("folder", folder);
  uploadBody.append("transformation", incomingTransformation);
  uploadBody.append("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`, {
    method: "POST",
    body: uploadBody,
  });

  const payload = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
    bytes?: number;
    format?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.secure_url) {
    return NextResponse.json(
      { message: payload.error?.message || "Cloudinary upload failed." },
      { status: 502 },
    );
  }

  // Return delivery-optimized URL (f_auto, q_auto:good, dpr_auto)
  const optimizedUrl = getOptimizedImageUrl(payload.secure_url, { width: 1600 });

  return NextResponse.json({
    ok: true,
    url: optimizedUrl,
    rawUrl: payload.secure_url,
    publicId: payload.public_id,
    width: payload.width,
    height: payload.height,
    bytes: payload.bytes,
    format: payload.format,
  });
}
