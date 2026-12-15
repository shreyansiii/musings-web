"use client";

import { useEffect, useState } from "react";
import { subscribeToNewsletter } from "@/lib/api";

export default function SubscribeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || status === "loading") return;

    setStatus("loading");
    setError(null);
    try {
      await subscribeToNewsletter(trimmed);
      setStatus("success");
      setEmail("");
      setTimeout(() => {
        onClose();
        setStatus("idle");
      }, 1800);
    } catch {
      setStatus("error");
      setError("Something went wrong. Try again in a moment.");
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center px-4 sm:px-6"
      style={{ background: "rgba(12,15,36,0.55)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="mz-panel w-full max-w-md rounded-3xl p-7 sm:p-10 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="mz-text absolute top-5 right-6 font-display text-sm"
          aria-label="Close"
        >
          &#10005;
        </button>

        <p
          className="font-display uppercase mb-3 text-2xl sm:text-3xl tracking-[0.2em]"
          style={{ color: "var(--pink)" }}
        >
          The newsletter
        </p>
        <h3 className="font-block text-3xl sm:text-4xl mb-3">Subscribe</h3>
        <p className="mz-muted font-body text-base mb-7 leading-relaxed">
          New pieces, straight to your inbox. No spam, unsubscribe anytime.
        </p>

        {status === "success" ? (
          <p className="font-accent text-2xl">You&apos;re in, thanks for subscribing!</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="w-full font-body px-5 py-3.5 rounded-full outline-none"
              disabled={status === "loading"}
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={status === "loading"}
              className="mz-solid text-sm px-4 py-3.5 rounded-full disabled:opacity-50"
            >
              {status === "loading" ? "Subscribing\u2026" : "Subscribe"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}