import Image from "next/image";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import type { HeroContent, ProfileContent } from "@/types/portfolio";

export default function HeroSection({ hero, profile }: { hero: HeroContent; profile: ProfileContent }) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid-subtle [mask-image:radial-gradient(ellipse_at_top_right,black_30%,transparent_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-100/50 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:px-8 lg:py-20">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/80 bg-cyan-50/70 px-3.5 py-1.5 text-xs font-semibold text-cyan-900">
            <span className="h-2 w-2 rounded-full bg-cyan-600" aria-hidden />
            <span>{hero.kicker}</span>
          </div>

          <h1 className="mt-6 max-w-3xl text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            {hero.headline}
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-slate-600">{hero.body}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#projects" className="btn-primary">
              {hero.primaryCta}
              <ArrowRight size={17} aria-hidden />
            </a>
            <a href={`mailto:${profile.email}`} className="btn-secondary">
              <Mail size={17} aria-hidden />
              {hero.secondaryCta}
            </a>
          </div>

          <dl className="mt-10 grid max-w-xl grid-cols-3 gap-3 border-t border-slate-200/90 pt-7 sm:gap-5">
            {hero.stats.map(({ value, label }) => (
              <div
                key={label}
                className="flex flex-col-reverse rounded-xl border border-slate-200/70 bg-slate-50/70 px-4 py-3"
              >
                <dt className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">{label}</dt>
                <dd className="font-mono text-2xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-3xl">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.3)]">
            <Image
              src={getOptimizedImageUrl(hero.image, { width: 1200 })}
              alt={hero.imageAlt}
              width={900}
              height={1100}
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="aspect-[4/4.3] max-h-[540px] w-full object-cover"
            />
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-xl border border-white/25 bg-slate-950/75 px-4 py-3 text-white backdrop-blur-md">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{profile.name}</p>
                <p className="truncate text-xs text-slate-300">{profile.role}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-cyan-200">
                <MapPin size={13} aria-hidden />
                {profile.location}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
