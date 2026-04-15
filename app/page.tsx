"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const HEALTH_GOALS = [
  "NONE",
  "WEIGHT LOSS",
  "MUSCLE GAIN",
  "ENERGY BOOST",
  "MENTAL FOCUS",
  "BETTER SLEEP",
  "GUT HEALTH",
  "IMMUNITY",
  "OTHER",
];

export default function HomePage() {
  const [ingredients, setIngredients] = useState<string[]>(["", ""]);
  const [healthGoal, setHealthGoal] = useState("NONE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const updateIngredient = (index: number, value: string) => {
    setIngredients((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const addIngredient = () => {
    setIngredients((prev) => [...prev, ""]);
    setTimeout(() => {
      inputRefs.current[ingredients.length]?.focus();
    }, 50);
  };

  const removeIngredient = (index: number) => {
    if (ingredients.length <= 2) return;
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMix = async () => {
    const filled = ingredients.filter((i) => i.trim().length > 0);
    if (filled.length < 2) {
      setError("Please enter at least 2 ingredients.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/mix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients: filled, health_goal: healthGoal }),
      });
      const data = await res.json();
      if (res.status === 422 && data.error === "not_food") {
        setError(data.message);
        return;
      }
      if (!res.ok) throw new Error("API error");
      sessionStorage.setItem(
        "mixResult",
        JSON.stringify({
          ...data,
          ingredients: filled,
          health_goal: healthGoal,
          created_at: new Date().toISOString(),
        })
      );
      router.push("/results");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--m3-background)" }}
    >
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">

        {/* ── Card ──────────────────────────────────────────────────────── */}
        <div
          className="w-full max-w-2xl p-5 sm:p-7 md:p-10"
          style={{
            background: "var(--m3-surface-container-lowest)",
            borderRadius: "16px",
            boxShadow: "var(--ad-shadow-ambient)",
          }}
        >

          {/* ── Row 1: Heading (left) + Health goal (right) ───────────── */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6 mb-8">

            {/* Heading */}
            <div>
              <h1
                className="m3-display-medium mb-3"
                style={{
                  color: "var(--m3-on-surface)",
                  fontWeight: 800,
                }}
              >
                Let&apos;s create<br />something.
              </h1>
              <div
                style={{
                  width: '3rem',
                  height: '4px',
                  borderRadius: '2px',
                  background: 'var(--m3-primary-container)',
                  marginBottom: '2rem',
                }}
              />
            </div>

            {/* Health goal */}
            <div className="flex flex-col gap-2 sm:flex-shrink-0 sm:pt-1">
              <p
                className="m3-label-small tracking-widest"
                style={{
                  color: "var(--m3-on-surface-variant)",
                  fontSize: "16px",
                }}
              >
                Personalize for your health:
              </p>
              {/* Custom select wrapper */}
              <div className="relative">
                <select
                  value={healthGoal}
                  onChange={(e) => setHealthGoal(e.target.value)}
                  className="appearance-none w-full sm:w-48 px-5 py-2.5 m3-label-large uppercase tracking-wide outline-none cursor-pointer transition-all"
                  style={{
                    background: "var(--m3-surface-container-lowest)",
                    color: "var(--m3-on-surface)",
                    border: "1.5px solid color-mix(in srgb, var(--m3-outline-variant) 20%, transparent)",
                    borderRadius: "12px",
                    paddingRight: "2.75rem",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.border =
                      "1.5px solid var(--m3-primary)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.border =
                      "1.5px solid color-mix(in srgb, var(--m3-outline-variant) 20%, transparent)";
                  }}
                >
                  {HEALTH_GOALS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                {/* Chevron icon */}
                <span
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* ── Row 2: "ADD" + Ingredients ────────────────────────────── */}
          <div className="flex flex-wrap items-center gap-3 mb-10">
            <span
              className="m3-title-small tracking-widest select-none"
              style={{
                color: "var(--m3-on-surface-variant)",
                fontSize: "24px",
                fontWeight: 800,
              }}
            >
              Add
            </span>


            {ingredients.map((val, idx) => (
              <div key={idx} className="flex items-center gap-3">
                {idx > 0 && (
                  <span
                    className="m3-label-large select-none"
                    style={{
                      color: "var(--m3-on-surface-variant)",
                      opacity: 0.35,
                    }}
                  >
                    ,
                  </span>
                )}
                <div className="relative group">
                  <input
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    value={val}
                    onChange={(e) =>
                      updateIngredient(idx, e.target.value.toUpperCase())
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleMix();
                    }}
                    placeholder={`INGREDIENT ${idx + 1}`}
                    className="outline-none transition-all m3-label-large uppercase tracking-widest"
                    style={{
                      background: "var(--m3-surface-container-lowest)",
                      color: "var(--m3-on-surface)",
                      border: "1.5px solid color-mix(in srgb, var(--m3-outline-variant) 20%, transparent)",
                      borderRadius: "9999px",
                      minWidth: "120px",
                      flex: "1 1 140px",
                      padding: "10px 20px",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.border =
                        "1.5px solid var(--m3-primary)";
                      e.currentTarget.style.boxShadow =
                        "0 0 0 3px color-mix(in srgb, var(--m3-primary) 18%, transparent)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.border =
                        "1.5px solid color-mix(in srgb, var(--m3-outline-variant) 20%, transparent)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  />
                  {idx >= 2 && (
                    <button
                      onClick={() => removeIngredient(idx)}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs hidden group-hover:flex items-center justify-center cursor-pointer"
                      style={{
                        background: "var(--m3-secondary-container)",
                        color: "var(--m3-on-secondary-container)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      aria-label="Remove ingredient"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Add ingredient button */}
            <button
              onClick={addIngredient}
              className="m3-state w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer transition-all flex-shrink-0"
              style={{
                background: "var(--m3-secondary-container)",
                color: "var(--m3-on-secondary-container)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Add ingredient"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>

          {/* Error */}
          {error && (
            <div
              className="mb-6 flex items-center gap-2.5 rounded-xl px-4 py-3"
              style={{
                background: "var(--m3-error-container)",
                color: "var(--m3-on-error-container)",
              }}
              role="alert"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="flex-shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <p className="m3-body-medium">{error}</p>
            </div>
          )}

          {/* ── Row 3: MIX IT — centered ──────────────────────────────── */}
          <div className="flex justify-center">
            <button
              onClick={handleMix}
              disabled={loading}
              className="m3-state flex items-center justify-center gap-3 uppercase cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
              style={{
                background: "var(--m3-primary-container)",
                color: "var(--m3-on-primary-container)",
                fontWeight: 800,
                fontSize: "15px",
                letterSpacing: "0.12em",
                padding: "16px 40px",
                borderRadius: "12px",
              }}
            >
              {loading ? (
                <>
                  <span
                    className="w-4 h-4 border-2 rounded-full animate-spin inline-block flex-shrink-0"
                    style={{
                      borderColor:
                        "color-mix(in srgb, #ffffff 30%, transparent)",
                      borderTopColor: "#ffffff",
                    }}
                  />
                  MIXING...
                </>
              ) : (
                "MIX IT"
              )}
            </button>
          </div>

          {/* Footer note */}
          <p
            className="mt-6 m3-body-small text-center"
            style={{ color: "var(--m3-on-surface-variant)", opacity: 0.6 }}
          >
            Type anything. We&apos;ll find the ratio.
          </p>

        </div>

      </main>

      <Footer />
    </div>
  );
}
