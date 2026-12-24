"use client";

import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/admin";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email: email.trim(),
      password,
      redirect: false,
      callbackUrl,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }

    router.replace(callbackUrl);
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-50 px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid-subtle [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
      />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950"
        >
          <ArrowLeft size={14} aria-hidden />
          Back to portfolio
        </Link>

        <form onSubmit={submit} className="panel p-6 sm:p-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950 font-mono text-sm font-bold text-cyan-300 shadow-xs">
              TN
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-700">
                Portfolio CMS
              </p>
              <h1 className="text-xl font-bold tracking-tight text-slate-950">Admin Sign In</h1>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
            >
              {error}
            </p>
          )}

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Email address</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                placeholder="admin@titusnjiru.dev"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3.5 py-2 text-base text-slate-950 transition-colors placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Password</span>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  placeholder="Enter your password"
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50/40 py-2 pl-3.5 pr-11 text-base text-slate-950 transition-colors placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  {showPassword ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
                </button>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock size={15} aria-hidden />
            {loading ? "Signing in..." : "Sign in to CMS"}
          </button>
        </form>
      </div>
    </main>
  );
}
