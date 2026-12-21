"use client";

import { ArrowUpRight, CheckCircle2, Github, Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import type { ContactContent, ProfileContent } from "@/types/portfolio";

export default function ContactSection({
  contact,
  profile,
}: {
  contact: ContactContent;
  profile: ProfileContent;
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSubmitted(false);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(formData.subject || "Portfolio inquiry");
    const body = encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`);
    setSubmitted(true);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="section-padding bg-slate-50">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="section-kicker">{contact.kicker}</p>
          <h2 className="section-title">{contact.headline}</h2>
          <p className="section-copy">{contact.body}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-4">
            {[
              { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
              { icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone}` },
              {
                icon: MapPin,
                label: "Location",
                value: profile.location,
                href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.location)}`,
              },
            ].map(({ icon: Icon, label, value, href }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="panel-interactive group flex items-center justify-between gap-4 p-5"
              >
                <span className="flex min-w-0 items-center gap-4">
                  <span className="rounded-xl border border-cyan-200/80 bg-cyan-50/70 p-3 text-cyan-800">
                    <Icon size={20} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {label}
                    </span>
                    <span className="mt-0.5 block truncate font-semibold text-slate-950">{value}</span>
                  </span>
                </span>
                <ArrowUpRight
                  size={18}
                  aria-hidden
                  className="shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-900"
                />
              </a>
            ))}

            <div className="panel p-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Profiles</h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {[
                  { icon: Github, href: profile.github, label: "GitHub" },
                  { icon: Linkedin, href: profile.linkedin, label: "LinkedIn" },
                  { icon: Mail, href: `mailto:${profile.email}`, label: "Email" },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-950"
                  >
                    <Icon size={16} aria-hidden />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="panel space-y-5 p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field label="Name" id="name" value={formData.name} onChange={handleInputChange} placeholder="Your name" />
              <Field
                label="Email"
                id="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="you@example.com"
              />
            </div>

            <Field
              label="Subject"
              id="subject"
              value={formData.subject}
              onChange={handleInputChange}
              placeholder="Project inquiry"
            />

            <div>
              <label htmlFor="message" className="block text-sm font-semibold text-slate-800">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={5}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3 text-sm text-slate-950 transition-colors placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white"
                placeholder="Tell me about the work, timeline, and what success should look like."
              />
            </div>

            {submitted && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
              >
                <CheckCircle2 size={17} aria-hidden className="shrink-0 text-emerald-700" />
                Opening your email client with your draft message.
              </p>
            )}

            <button type="submit" className="btn-primary w-full sm:w-auto">
              <Send size={17} aria-hidden />
              Send message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  id: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-800">
        {label}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required
        className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3 text-sm text-slate-950 transition-colors placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white"
        placeholder={placeholder}
      />
    </div>
  );
}
