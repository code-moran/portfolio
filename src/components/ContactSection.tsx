"use client";

import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Send,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContactContent, ProfileContent } from "@/types/portfolio";

const TOPICS = [
  { id: "build", label: "Build a web or mobile app" },
  { id: "consult", label: "Technical consulting / audit" },
  { id: "data", label: "Data or automation system" },
  { id: "hello", label: "Just saying hello" },
] as const;

const TIMELINES = ["ASAP", "1–2 months", "3+ months", "Flexible"] as const;

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export default function ContactSection({
  contact,
  profile,
}: {
  contact: ContactContent;
  profile: ProfileContent;
}) {
  const firstName = profile.name.split(" ")[0] || profile.name;

  const [step, setStep] = useState<Step>(0);
  const [isTyping, setIsTyping] = useState(false);

  const [topic, setTopic] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneSkipped, setPhoneSkipped] = useState(false);
  const [timeline, setTimeline] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot

  const [topicInput, setTopicInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [notesInput, setNotesInput] = useState("");

  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const box = scrollBoxRef.current;
    if (!box) return;
    box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [step, isTyping, errorMessage]);

  function advanceTo(nextStep: Step) {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const prefersReducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setStep(nextStep);
      return;
    }

    setIsTyping(true);
    timerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setStep(nextStep);
    }, 520);
  }

  function handleSelectTopic(label: string) {
    setErrorMessage("");
    setTopic(label);
    setTopicInput("");
    advanceTo(1);
  }

  function handleSubmitCustomTopic(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = topicInput.trim();
    if (!cleaned) return;
    handleSelectTopic(cleaned);
  }

  function handleSubmitName(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    setErrorMessage("");
    setName(cleaned);
    advanceTo(2);
  }

  function handleSubmitEmail(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = emailInput.trim();
    if (!cleaned || !cleaned.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    setErrorMessage("");
    setEmail(cleaned);
    advanceTo(3);
  }

  function handleSubmitPhone(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = phoneInput.trim();
    setErrorMessage("");
    if (cleaned) {
      setPhone(cleaned);
      setPhoneSkipped(false);
    } else {
      setPhone("");
      setPhoneSkipped(true);
    }
    advanceTo(4);
  }

  function handleSkipPhone() {
    setErrorMessage("");
    setPhone("");
    setPhoneSkipped(true);
    advanceTo(4);
  }

  function handleSelectTimeline(value: string) {
    setErrorMessage("");
    setTimeline(value);
    advanceTo(5);
  }

  async function handleSendFinal(event: React.FormEvent) {
    event.preventDefault();
    const cleanedNotes = notesInput.trim();
    if (cleanedNotes.length < 5) {
      setErrorMessage("Add a quick sentence or two so I know how to help.");
      return;
    }

    setSending(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone || undefined,
          topic,
          timeline,
          notes: cleanedNotes,
          website,
        }),
      });

      const data = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;

      if (!response.ok || !data?.ok) {
        throw new Error(data?.message || "Could not send message right now.");
      }

      setNotes(cleanedNotes);
      advanceTo(6);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not send message right now.");
    } finally {
      setSending(false);
    }
  }

  function handleReset() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setIsTyping(false);
    setStep(0);
    setTopic("");
    setName("");
    setEmail("");
    setPhone("");
    setPhoneSkipped(false);
    setTimeline("");
    setNotes("");
    setTopicInput("");
    setNameInput("");
    setEmailInput("");
    setPhoneInput("");
    setNotesInput("");
    setErrorMessage("");
  }

  async function handleCopySummary() {
    const summary = [
      `To: ${profile.email}`,
      `Subject: ${topic || "Portfolio Inquiry"}${name ? ` — ${name}` : ""}`,
      "",
      `Hi ${firstName},`,
      `I'm ${name || "reaching out"}${email ? ` (${email})` : ""}.`,
      phone ? `Phone / WhatsApp: ${phone}` : "",
      topic ? `Topic: ${topic}` : "",
      timeline ? `Timeline: ${timeline}` : "",
      "",
      notes || notesInput,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <section id="contact" className="section-padding bg-slate-50">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="section-kicker">{contact.kicker}</p>
          <h2 className="section-title">{contact.headline}</h2>
          <p className="section-copy">{contact.body}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[0.82fr_1.18fr]">
          {/* Direct Channels */}
          <div className="space-y-4">
            <div className="panel p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 font-mono text-xs font-bold text-cyan-300">
                  TN
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-950">{profile.name}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
                    Available for local &amp; remote projects
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-600">
                Usually replies within 24 hours (EAT / UTC+3). Answer a few quick prompts on the right or reach out
                directly below.
              </p>
            </div>

            {[
              { icon: Mail, label: "Email directly", value: profile.email, href: `mailto:${profile.email}` },
              { icon: Phone, label: "Call or WhatsApp", value: profile.phone, href: `tel:${profile.phone}` },
              {
                icon: MapPin,
                label: "Based in",
                value: `${profile.location} · Remote worldwide`,
                href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.location)}`,
              },
            ].map(({ icon: Icon, label, value, href }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="panel-interactive group flex items-center justify-between gap-4 p-4"
              >
                <span className="flex min-w-0 items-center gap-3.5">
                  <span className="rounded-xl border border-cyan-200/80 bg-cyan-50/70 p-2.5 text-cyan-800">
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {label}
                    </span>
                    <span className="mt-0.5 block truncate text-sm font-semibold text-slate-950">{value}</span>
                  </span>
                </span>
                <ArrowUpRight
                  size={17}
                  aria-hidden
                  className="shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-900"
                />
              </a>
            ))}

            <div className="panel p-4">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Or find me on
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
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
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-950"
                  >
                    <Icon size={15} aria-hidden />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Progressive Conversational Chat Card */}
          <div className="panel flex min-h-[380px] max-h-[560px] flex-col overflow-hidden">
            {/* Chat Header */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/70 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 font-mono text-[11px] font-bold text-cyan-300">
                  TN
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-950">Chat with {firstName}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {isTyping
                      ? "typing..."
                      : step === 6
                        ? "Message delivered"
                        : `Question ${Math.min(step + 1, 6)} of 6`}
                  </p>
                </div>
              </div>

              {step > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950"
                >
                  <RotateCcw size={12} aria-hidden />
                  Start over
                </button>
              )}
            </div>

            {/* Chat Messages Area */}
            <div
              ref={scrollBoxRef}
              aria-live="polite"
              className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6"
            >
              {/* Q1 */}
              <HostBubble>
                Hey! I&apos;m {firstName}. What are we looking to work on together?
              </HostBubble>

              {step === 0 && !isTyping && (
                <div className="pl-9">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a topic">
                    {TOPICS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTopic(item.label)}
                        className="min-h-10 cursor-pointer touch-manipulation select-none rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors active:scale-[0.98] active:border-slate-950 active:bg-slate-950 active:text-white hover:border-slate-950 hover:bg-slate-950 hover:text-white sm:min-h-9 sm:py-1.5 sm:text-sm"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {topic && <UserBubble>{topic}</UserBubble>}

              {/* Q2 */}
              {step >= 1 && (
                <HostBubble>
                  Sounds good — what&apos;s your name?
                </HostBubble>
              )}

              {name && <UserBubble>{name}</UserBubble>}

              {/* Q3 */}
              {step >= 2 && (
                <HostBubble>
                  Great to meet you, <strong className="font-semibold text-slate-950">{name}</strong>! What&apos;s the
                  best email to reply to?
                </HostBubble>
              )}

              {email && <UserBubble>{email}</UserBubble>}

              {/* Q4: Optional Phone */}
              {step >= 3 && (
                <HostBubble>
                  Want to leave a phone or WhatsApp number too? Totally optional — feel free to skip.
                </HostBubble>
              )}

              {phone && <UserBubble>{phone}</UserBubble>}
              {!phone && phoneSkipped && <UserBubble>Skipped phone number</UserBubble>}

              {/* Q5: Timeline */}
              {step >= 4 && (
                <HostBubble>
                  Got it. What kind of timeline are you aiming for?
                </HostBubble>
              )}

              {step === 4 && !isTyping && (
                <div className="pl-9">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a timeline">
                    {TIMELINES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSelectTimeline(item)}
                        className="min-h-10 cursor-pointer touch-manipulation select-none rounded-full border border-slate-200 bg-white px-4 py-2 font-mono text-xs font-semibold text-slate-800 shadow-2xs transition-colors active:scale-[0.98] active:border-slate-950 active:bg-slate-950 active:text-white hover:border-slate-950 hover:bg-slate-950 hover:text-white sm:min-h-9 sm:py-1.5"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {timeline && <UserBubble>{timeline}</UserBubble>}

              {/* Q6: Project Notes */}
              {step >= 5 && (
                <HostBubble>
                  Last one — tell me a bit about what you&apos;re building or trying to solve.
                </HostBubble>
              )}

              {notes && <UserBubble>{notes}</UserBubble>}

              {/* Confirmation */}
              {step === 6 && (
                <HostBubble highlight>
                  Message received! Thanks, <strong>{name}</strong> — I&apos;ve got your note and will reply to{" "}
                  <strong>{email}</strong> within 24 hours.
                </HostBubble>
              )}

              {/* Animated Typing Indicator */}
              {isTyping && (
                <div className="flex items-end gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-950 font-mono text-[10px] font-bold text-cyan-300">
                    TN
                  </span>
                  <div
                    aria-label={`${firstName} is typing`}
                    className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-100 px-4 py-3"
                  >
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                  </div>
                </div>
              )}

              {errorMessage && (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                >
                  <AlertCircle size={15} aria-hidden className="shrink-0 text-red-600" />
                  {errorMessage}
                </p>
              )}
            </div>

            {/* Interactive Reply Area */}
            <div className="border-t border-slate-200/80 bg-white px-4 py-3.5 sm:px-5">
              {/* Honeypot */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                className="sr-only"
              />

              {isTyping ? (
                <p className="py-2 text-center font-mono text-xs text-slate-400">{firstName} is typing...</p>
              ) : step === 0 ? (
                <form onSubmit={handleSubmitCustomTopic} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(event) => setTopicInput(event.target.value)}
                    placeholder="Pick an option above or type your own topic..."
                    className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-base text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!topicInput.trim()}
                    className="btn-primary min-h-11 shrink-0 px-4 disabled:opacity-50"
                  >
                    <Send size={15} aria-hidden />
                    <span className="hidden sm:inline">Next</span>
                  </button>
                </form>
              ) : step === 1 ? (
                <form onSubmit={handleSubmitName} className="flex items-center gap-2">
                  <input
                    type="text"
                    autoFocus
                    required
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    placeholder="Type your name..."
                    className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-base text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
                  />
                  <button type="submit" className="btn-primary min-h-11 shrink-0 px-4">
                    <Send size={15} aria-hidden />
                    <span className="hidden sm:inline">Next</span>
                  </button>
                </form>
              ) : step === 2 ? (
                <form onSubmit={handleSubmitEmail} className="flex items-center gap-2">
                  <input
                    type="email"
                    autoFocus
                    required
                    value={emailInput}
                    onChange={(event) => setEmailInput(event.target.value)}
                    placeholder="you@example.com"
                    className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-base text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
                  />
                  <button type="submit" className="btn-primary min-h-11 shrink-0 px-4">
                    <Send size={15} aria-hidden />
                    <span className="hidden sm:inline">Next</span>
                  </button>
                </form>
              ) : step === 3 ? (
                <form onSubmit={handleSubmitPhone} className="flex items-center gap-2">
                  <input
                    type="tel"
                    autoFocus
                    value={phoneInput}
                    onChange={(event) => setPhoneInput(event.target.value)}
                    placeholder="+254 7xx xxx xxx (optional)"
                    className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-base text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSkipPhone}
                    className="min-h-11 shrink-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950"
                  >
                    Skip
                  </button>
                  <button type="submit" className="btn-primary min-h-11 shrink-0 px-4">
                    <Send size={15} aria-hidden />
                    <span className="hidden sm:inline">Next</span>
                  </button>
                </form>
              ) : step === 4 ? (
                <p className="py-1.5 text-center text-xs text-slate-500">Pick a timeline option above to continue.</p>
              ) : step === 5 ? (
                <form onSubmit={handleSendFinal} className="space-y-2.5">
                  <textarea
                    autoFocus
                    rows={2}
                    required
                    value={notesInput}
                    onChange={(event) => setNotesInput(event.target.value)}
                    placeholder="Share your goals, rough scope, or any link..."
                    className="w-full resize-none rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
                    >
                      {copied ? (
                        <Check size={13} className="text-emerald-600" aria-hidden />
                      ) : (
                        <Copy size={13} aria-hidden />
                      )}
                      {copied ? "Copied!" : "Copy note"}
                    </button>
                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-primary min-h-10 px-4 py-2 text-xs disabled:opacity-60"
                    >
                      {sending ? (
                        <Loader2 size={14} className="animate-spin" aria-hidden />
                      ) : (
                        <Send size={14} aria-hidden />
                      )}
                      {sending ? "Sending..." : "Send message"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-emerald-700">Conversation sent via email.</span>
                  <button type="button" onClick={handleReset} className="btn-secondary py-2 text-xs">
                    <RotateCcw size={13} aria-hidden />
                    Send another note
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HostBubble({ children, highlight = false }: { children: React.ReactNode; highlight?: boolean }) {
  return (
    <div className="flex items-end gap-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-950 font-mono text-[10px] font-bold text-cyan-300">
        TN
      </span>
      <div
        className={`max-w-[85%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm leading-6 ${
          highlight
            ? "border border-emerald-200 bg-emerald-50 text-emerald-950"
            : "border border-slate-200/90 bg-slate-100/90 text-slate-800"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-slate-950 px-4 py-2.5 text-sm leading-6 text-white shadow-2xs">
        {children}
      </div>
    </div>
  );
}
