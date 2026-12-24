"use client";

import { CheckCircle2, CloudUpload, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { getOptimizedImageUrl } from "@/lib/cloudinary";

export default function ImageUploadField({
  label,
  value,
  folder = "general",
  placeholder = "/workspace.jpg or upload via Cloudinary",
  onChange,
}: {
  label: string;
  value: string;
  folder?: string;
  placeholder?: string;
  onChange: (nextUrl: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [uploadMeta, setUploadMeta] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function uploadFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (JPEG, PNG, WebP, AVIF, or GIF).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be under 10 MB.");
      return;
    }

    setUploading(true);
    setError("");
    setUploadMeta("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        url?: string;
        bytes?: number;
        width?: number;
        height?: number;
        format?: string;
        message?: string;
      };

      if (!response.ok || !data.url) {
        throw new Error(data.message || "Upload failed.");
      }

      onChange(data.url);
      if (data.bytes && data.width && data.height) {
        const kb = Math.round(data.bytes / 1024);
        setUploadMeta(`Optimized via Cloudinary · ${data.width}×${data.height} · ${kb} KB`);
      } else {
        setUploadMeta("Uploaded & optimized via Cloudinary");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-slate-700">{label}</span>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        className={`rounded-xl border border-dashed p-3 transition-colors ${
          dragOver
            ? "border-cyan-600 bg-cyan-50/70"
            : "border-slate-300 bg-slate-50/60 hover:border-slate-400"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void uploadFile(file);
            event.target.value = "";
          }}
        />

        <div className="flex flex-wrap items-center gap-3">
          {value.trim() && (
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getOptimizedImageUrl(value, { width: 240, crop: "fill", height: 168 })}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 size={14} className="animate-spin" aria-hidden />
                ) : (
                  <CloudUpload size={14} aria-hidden />
                )}
                {uploading ? "Optimizing & uploading..." : "Upload image"}
              </button>

              {value.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setUploadMeta("");
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 size={13} aria-hidden />
                  Clear
                </button>
              )}

              <span className="text-[11px] text-slate-500">or drag &amp; drop (auto-optimized to WebP/AVIF)</span>
            </div>

            <input
              type="text"
              value={value}
              placeholder={placeholder}
              onChange={(event) => {
                setUploadMeta("");
                onChange(event.target.value);
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-cyan-700"
            />
          </div>
        </div>

        {uploadMeta && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 size={13} aria-hidden />
            {uploadMeta}
          </p>
        )}

        {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
      </div>
    </div>
  );
}
