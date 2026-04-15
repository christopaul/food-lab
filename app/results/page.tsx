"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CompatibilityCircle from "@/components/CompatibilityCircle";
import type { MixResult } from "@/lib/types";

export default function ResultsPage() {
  const [result, setResult] = useState<MixResult | null>(null);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const raw = sessionStorage.getItem("mixResult");
    if (!raw) { router.replace("/"); return; }
    try { setResult(JSON.parse(raw)); } catch { router.replace("/"); }
  }, [router]);

  const handleSave = () => {
    if (!result) return;
    const existing: MixResult[] = JSON.parse(localStorage.getItem("archive") || "[]");
    const alreadySaved = existing.some((r) => r.created_at === result.created_at);
    if (!alreadySaved) localStorage.setItem("archive", JSON.stringify([result, ...existing]));
    setSaved(true);
  };

  const handleTryAnother = () => {
    sessionStorage.removeItem("mixResult");
    router.push("/");
  };

  const timeToMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  if (!result) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--m3-background)" }}
      >
        {/* M3 Circular Progress Indicator */}
        <div
          className="w-10 h-10 rounded-full border-4 animate-spin"
          style={{
            borderColor: "var(--m3-outline-variant)",
            borderTopColor: "var(--m3-primary)",
          }}
        />
      </div>
    );
  }

  const startMin = timeToMinutes(result.optimal_window_start);
  const endMin = timeToMinutes(result.optimal_window_end);
  const peakMin = timeToMinutes(result.metabolic_peak_time?.replace(/\s*(AM|PM)/i, "") || result.optimal_window_start);
  const totalMin = 24 * 60;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--m3-background)" }}
    >
      <Header />
      <main className="flex-1 px-4 py-5 sm:py-8 max-w-5xl mx-auto w-full">

        {/* ── Title ─────────────────────────────────────────────────── */}
        <div className="mb-6">
          <p
            className="m3-label-medium uppercase tracking-widest mb-2"
            style={{ color: "var(--m3-on-surface-variant)" }}
          >
            Nutrition Analysis
          </p>
          <h1
            className="m3-display-small leading-tight"
            style={{ color: "var(--m3-on-surface)", fontWeight: 800, fontSize: "clamp(1.5rem, 5vw, 2.25rem)" }}
          >
            {result.ingredients.map((ing, idx) => (
              <span key={idx}>
                {idx > 0 && (
                  <span style={{ color: "var(--m3-outline)" }}> + </span>
                )}
                <span style={{ color: "var(--m3-primary)" }}>{ing}</span>
              </span>
            ))}
          </h1>
        </div>

        {/* ── Safety Banner ─────────────────────────────────────────── */}
        <SafetyBanner verdict={result.safety_verdict} reason={result.safety_reason} />

        {/* ── M3 Filled Card: Recommended Pairings ─────────────────── */}
        <div
          className="rounded-[16px] p-4 sm:p-6 mb-4"
          style={{ background: "var(--m3-surface-container)" }}
        >
          <p
            className="m3-label-medium uppercase tracking-widest mb-5 text-center"
            style={{ color: "var(--m3-on-surface-variant)" }}
          >
            Recommended Pairings
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {result.recommended_pairings?.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div
                  className="w-14 h-14 rounded-[16px] flex items-center justify-center text-2xl"
                  style={{ background: "var(--m3-surface-container-lowest)" }}
                >
                  {getFoodEmoji(item)}
                </div>
                <p
                  className="m3-label-small uppercase tracking-wider text-center"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  {item}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Two-column layout ─────────────────────────────────────── */}
        <div className="flex flex-col lg:flex-row gap-4">

          {/* ── LEFT COLUMN ─────────────────────────────────────────── */}
          <div className="flex-1 flex flex-col gap-4">

            {/* 1. Optimal Ingestion Window — M3 Elevated Card */}
            <div
              className="rounded-[16px] p-4 sm:p-6"
              style={{
                background: "var(--m3-surface-container-lowest)",
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <p
                  className="m3-label-medium uppercase tracking-widest"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  Optimal Ingestion Window
                </p>
                {/* M3 Assist Chip */}
                <span
                  className="m3-label-medium px-3 py-1 rounded-full font-bold uppercase tracking-wider"
                  style={{
                    background: "var(--m3-primary-container)",
                    color: "var(--m3-on-primary-container)",
                  }}
                >
                  {result.optimal_window_tag}
                </span>
              </div>
              <div className="flex items-baseline gap-2 sm:gap-3 mb-5 flex-wrap">
                <span className="text-3xl sm:text-4xl font-black" style={{ color: "var(--m3-on-surface)" }}>
                  {result.optimal_window_start}
                </span>
                <span className="m3-label-large uppercase tracking-wider" style={{ color: "var(--m3-on-surface-variant)" }}>
                  Until
                </span>
                <span className="text-3xl sm:text-4xl font-black" style={{ color: "var(--m3-on-surface)" }}>
                  {result.optimal_window_end}
                </span>
                <span className="text-base font-semibold" style={{ color: "var(--m3-on-surface-variant)" }}>
                  AM
                </span>
              </div>

              {/* M3 Linear Progress — Timeline bar */}
              <div className="relative mb-2">
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ background: "var(--m3-outline-variant)" }}
                >
                  <div
                    className="absolute top-0 h-2 rounded-full"
                    style={{
                      background: "var(--m3-primary-container)",
                      left: `${(startMin / totalMin) * 100}%`,
                      width: `${((endMin - startMin) / totalMin) * 100}%`,
                    }}
                  />
                </div>
                <div
                  className="absolute -top-1"
                  style={{
                    left: `${(peakMin / totalMin) * 100}%`,
                    transform: "translateX(-50%)",
                  }}
                >
                  <div
                    className="w-0.5 h-4 mx-auto"
                    style={{ background: "var(--m3-primary)" }}
                  />
                  <div
                    className="m3-label-small px-1.5 py-0.5 rounded whitespace-nowrap mt-0.5 -translate-x-1/4"
                    style={{
                      background: "var(--m3-primary)",
                      color: "var(--m3-on-primary)",
                    }}
                  >
                    PEAK: {result.metabolic_peak_time}
                  </div>
                </div>
              </div>
              <div
                className="flex justify-between m3-label-small mt-6"
                style={{ color: "var(--m3-outline)" }}
              >
                <span>00:00</span>
                <span>{result.optimal_window_start}</span>
                <span>{result.optimal_window_end}</span>
                <span>23:59</span>
              </div>
              <div className="flex justify-between mt-5 pt-0 gap-4">
                <div>
                  <p className="m3-label-medium uppercase tracking-widest mb-0.5" style={{ color: "var(--m3-on-surface-variant)" }}>Duration</p>
                  <p className="m3-title-small" style={{ color: "var(--m3-on-surface)", fontWeight: 700 }}>{result.window_duration}</p>
                </div>
                <div className="text-right">
                  <p className="m3-label-medium uppercase tracking-widest mb-0.5" style={{ color: "var(--m3-on-surface-variant)" }}>Circadian</p>
                  <p className="m3-title-small" style={{ color: "var(--m3-on-surface)", fontWeight: 700 }}>{result.circadian_type}</p>
                </div>
              </div>
            </div>

            {/* 2. Dosage Protocol — M3 Elevated Card (moved above metrics) */}
            <div
              className="rounded-[16px] p-4 sm:p-6"
              style={{
                background: "var(--m3-surface-container-lowest)",
              }}
            >
              <div className="flex items-center gap-2 mb-5">
                <ScaleIcon />
                <p
                  className="m3-label-medium uppercase tracking-widest"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  Dosage Protocol
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {result.dosage?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1 rounded-[12px] p-3"
                    style={{ background: "var(--m3-surface-container)" }}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <DosageIcon ingredient={item.ingredient} />
                      <p
                        className="m3-label-small uppercase tracking-wider"
                        style={{ color: "var(--m3-on-surface-variant)" }}
                      >
                        {item.ingredient}
                      </p>
                    </div>
                    {/* Per serving */}
                    <p
                      className="text-2xl font-black leading-tight"
                      style={{ color: "var(--m3-on-surface)" }}
                    >
                      {item.amount}
                    </p>
                    <p
                      className="m3-label-small uppercase tracking-wide"
                      style={{ color: "var(--m3-outline)" }}
                    >
                      {item.note}
                    </p>
                    {/* Daily recommended */}
                    {item.daily_recommended && (
                      <div
                        className="mt-2 pt-2 flex items-center gap-1.5"
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--m3-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                        </svg>
                        <p
                          className="m3-label-small"
                          style={{ color: "var(--m3-primary)", fontWeight: 600 }}
                        >
                          {item.daily_recommended} daily
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {result.dosage_note && (
                <p className="m3-body-small leading-relaxed mt-5" style={{ color: "var(--m3-on-surface-variant)" }}>
                  {result.dosage_note}
                </p>
              )}
            </div>

            {/* 3. Performance Metrics — M3 Elevated Card */}
            <div
              className="rounded-[16px] p-4 sm:p-6"
              style={{
                background: "var(--m3-surface-container-lowest)",
              }}
            >
              <div className="flex items-center gap-2 mb-5">
                <GridIcon />
                <p
                  className="m3-label-medium uppercase tracking-widest"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  Performance Metrics
                </p>
              </div>
              <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                <MetricBar label="Efficacy Score" value={result.efficacy_score} max={100} unit="/100" />
                <MetricBar label="Synergy Index"  value={result.synergy_index}  max={100} unit="/100" />
                <MetricBar label="Bioavailability" value={result.bioavailability} max={100} unit="%" />
                <MetricBar label="Neuro Impact"   value={result.neuro_impact}   max={100} unit="/100" />
              </div>
              <div
                className="mt-5 pt-4 flex items-center justify-between"
              >
                <p
                  className="m3-label-medium uppercase tracking-widest"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  Overall Efficacy Grade
                </p>
                <span
                  className="text-3xl sm:text-4xl font-black"
                  style={{ color: "var(--m3-on-surface)" }}
                >
                  {result.efficacy_grade}
                </span>
              </div>
            </div>

            {/* 4. Biochemical Mechanism + Cultural Origin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                className="rounded-[16px] p-4 sm:p-5"
                style={{
                  background: "var(--m3-surface-container-lowest)",
                }}
              >
                <p className="m3-label-medium uppercase tracking-widest mb-3" style={{ color: "var(--m3-on-surface-variant)" }}>Biochemical Mechanism</p>
                <p className="m3-body-medium leading-relaxed" style={{ color: "var(--m3-on-surface)" }}>{result.biochemical_mechanism}</p>
              </div>
              <div
                className="rounded-[16px] p-4 sm:p-5"
                style={{
                  background: "var(--m3-surface-container-lowest)",
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <p className="m3-label-medium uppercase tracking-widest" style={{ color: "var(--m3-on-surface-variant)" }}>Cultural Origin</p>
                  <CultureIcon />
                </div>
                <p className="m3-body-medium leading-relaxed" style={{ color: "var(--m3-on-surface)" }}>{result.cultural_origin}</p>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN ─────────────────────────────────────────── */}
          <div className="lg:w-72 flex flex-col gap-4">

            {/* Compatibility Circle — M3 Elevated Card */}
            <div
              className="rounded-[16px]"
              style={{
                background: "var(--m3-surface-container-lowest)",
              }}
            >
              <CompatibilityCircle score={result.compatibility_score} />
              {result.score_rationale && (
                <div className="px-5 pb-5 -mt-2">
                  <p className="m3-label-medium uppercase tracking-widest mb-2 text-center" style={{ color: "var(--m3-on-surface-variant)" }}>
                    Score Rationale
                  </p>
                  <p className="m3-body-small leading-relaxed text-center" style={{ color: "var(--m3-on-surface)" }}>{result.score_rationale}</p>
                </div>
              )}
            </div>

            {/* Synthesis Rate + Energy Yield */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className="rounded-[16px] p-3 sm:p-4"
                style={{
                  background: "var(--m3-surface-container-lowest)",
                }}
              >
                <p className="m3-label-medium uppercase tracking-widest mb-2" style={{ color: "var(--m3-on-surface-variant)" }}>
                  Synthesis Rate
                </p>
                <p className="text-3xl font-black leading-none" style={{ color: "var(--m3-on-surface)" }}>
                  {result.synthesis_rate}<span className="text-base font-semibold">%</span>
                </p>
                <div
                  className="mt-2 h-1 rounded-full overflow-hidden"
                  style={{ background: "var(--m3-outline-variant)" }}
                >
                  <div
                    className="h-1 rounded-full"
                    style={{
                      background: "var(--m3-primary)",
                      width: `${result.synthesis_rate}%`,
                    }}
                  />
                </div>
              </div>

              {/* Energy Yield — M3 Primary Container tonal card */}
              <div
                className="rounded-[16px] p-3 sm:p-4"
                style={{ background: "var(--m3-primary-container)" }}
              >
                <p className="m3-label-medium uppercase tracking-widest mb-2" style={{ color: "var(--m3-on-primary-container)", opacity: 0.75 }}>
                  Energy Yield
                </p>
                <p className="text-3xl font-black leading-none mb-1" style={{ color: "var(--m3-on-primary-container)" }}>
                  {result.energy_yield}<span className="text-base font-semibold"> kcal</span>
                </p>
                <p className="m3-body-small" style={{ color: "var(--m3-on-primary-container)", opacity: 0.75 }}>
                  {result.energy_density} density
                </p>
              </div>
            </div>

            {/* Bio-Benefits — M3 Primary Container Filled Card */}
            <div
              className="rounded-[16px] p-4 sm:p-5"
              style={{ background: "var(--m3-primary-container)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <LightningIcon />
                <p
                  className="m3-label-medium uppercase tracking-widest"
                  style={{ color: "var(--m3-on-primary-container)" }}
                >
                  Bio-Benefits
                </p>
              </div>
              <ul className="flex flex-col gap-3">
                {result.bio_benefits?.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-[7px] flex-shrink-0"
                      style={{ background: "var(--m3-primary)" }}
                    />
                    <span
                      className="m3-body-medium leading-relaxed"
                      style={{ color: "var(--m3-on-primary-container)" }}
                    >
                      {b}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Warnings — M3 Error Container */}
            <div
              className="rounded-[16px] p-4 sm:p-5"
              style={{
                background: "var(--m3-error-container)",
                border: "1px solid",
                borderColor: "color-mix(in srgb, var(--m3-error) 20%, transparent)",
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <WarningIcon />
                <p
                  className="m3-label-medium uppercase tracking-widest"
                  style={{ color: "var(--m3-error)" }}
                >
                  Warnings
                </p>
              </div>
              <p
                className="m3-title-small mb-1"
                style={{ color: "var(--m3-on-error-container)" }}
              >
                {result.warning_title}
              </p>
              <p
                className="m3-body-medium leading-relaxed"
                style={{ color: "var(--m3-on-error-container)", opacity: 0.85 }}
              >
                {result.warning_detail}
              </p>
            </div>
          </div>
        </div>

        {/* ── Sources & References ──────────────────────────────────── */}
        {result.references && result.references.length > 0 && (
          <div className="py-5">
            <p
              className="m3-label-medium uppercase tracking-widest text-center mb-3"
              style={{ color: "var(--m3-outline)" }}
            >
              Sources &amp; References
            </p>
            <div className="flex flex-col items-center gap-2">
              {result.references.map((ref, idx) => (
                <a
                  key={idx}
                  href={ref.url}
                  className="m3-state m3-body-medium flex items-center gap-1 rounded-full px-3 py-1 transition-colors"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--m3-on-surface)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--m3-on-surface-variant)")
                  }
                >
                  [{idx + 1}] {ref.title}
                  <ExternalLinkIcon />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ── M3 Action Buttons ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-4 mb-4">
          {/* M3 Filled Button */}
          <button
            onClick={handleSave}
            disabled={saved}
            className="m3-state flex items-center justify-center gap-2 m3-label-large px-8 py-3.5 rounded-[12px] cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: "var(--m3-primary-container)",
              color: "var(--m3-on-primary-container)",
            }}
          >
            <BookmarkIcon />
            {saved ? "Saved!" : "Save Formula"}
          </button>
          {/* M3 Outlined Button */}
          <button
            onClick={handleTryAnother}
            className="m3-state flex items-center justify-center gap-2 m3-label-large px-8 py-3.5 rounded-[12px] cursor-pointer transition-colors"
            style={{
              background: "transparent",
              color: "var(--m3-primary)",
              border: "1.5px solid color-mix(in srgb, var(--m3-outline-variant) 40%, transparent)",
            }}
          >
            <RefreshIcon />
            Try Another Mix
          </button>
        </div>
      </main>
      <Footer uppercase />
    </div>
  );
}

/* ── Safety Banner — M3 color-coded ─────────────────────────────────── */
function SafetyBanner({ verdict, reason }: { verdict: string; reason: string }) {
  const config = {
    SAFE: {
      bg:          "#EBF5D4",
      accent:      "#4A8A1A",
      heading:     "#1A3D00",
      body:        "#355E0E",
      labelColor:  "#4A7A10",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
      label: "Safe to Eat",
    },
    CAUTION: {
      bg:         "#FDF0D0",
      accent:     "#B86A00",
      heading:    "#5C3200",
      body:       "#7A4400",
      labelColor: "#8A5500",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
      label: "Eat with Caution",
    },
    AVOID: {
      bg:         "#FAE6E6",
      accent:     "#B82020",
      heading:    "#6B0C0C",
      body:       "#8B1414",
      labelColor: "#9B1A1A",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
        </svg>
      ),
      label: "Avoid Combination",
    },
  };

  const c = config[verdict as keyof typeof config] ?? config.SAFE;

  return (
    <div
      className="relative rounded-[16px] overflow-hidden flex items-center gap-4 px-5 py-4 mb-6 border"
      style={{ background: c.bg, borderColor: `${c.accent}30` }}
    >
      {/* M3 left accent strip */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-[28px]"
        style={{ background: c.accent }}
      />
      {/* Icon badge — M3 shape-md */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ml-2"
        style={{ background: c.accent }}
      >
        {c.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="label mb-0.5" style={{ color: c.labelColor }}>
          Safety Verdict
        </p>
        <p
          className="m3-title-medium font-black uppercase tracking-tight"
          style={{ color: c.heading }}
        >
          {c.label}
        </p>
        {reason && (
          <p
            className="m3-body-medium leading-snug mt-1"
            style={{ color: c.body }}
          >
            {reason}
          </p>
        )}
      </div>
    </div>
  );
}

/* ── M3 Linear Progress Bar ──────────────────────────────────────────── */
function MetricBar({ label, value, max, unit }: { label: string; value: number; max: number; unit: string }) {
  return (
    <div>
      <div className="flex justify-between items-baseline mb-2">
        <span className="m3-label-medium uppercase tracking-widest" style={{ color: "var(--m3-on-surface-variant)" }}>
          {label}
        </span>
        <span className="m3-title-small" style={{ color: "var(--m3-on-surface)", fontWeight: 700 }}>
          {value}{unit}
        </span>
      </div>
      <div
        className="h-2 rounded-full overflow-hidden"
        style={{ background: "var(--m3-outline-variant)" }}
      >
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{
            background: "var(--m3-primary)",
            width: `${(value / max) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}

function getFoodEmoji(food: string): string {
  const map: Record<string, string> = {
    blueberries: "🫐", almonds: "🌰", honey: "🍯", "chia seeds": "🌱",
    banana: "🍌", spinach: "🥬", avocado: "🥑", lemon: "🍋",
    ginger: "🫚", turmeric: "🟡", walnuts: "🫘", berries: "🍓",
    apple: "🍎", orange: "🍊", yogurt: "🥛", eggs: "🥚",
    salmon: "🐟", quinoa: "🌾", kale: "🥦", coconut: "🥥",
    cinnamon: "🍂", oats: "🌾", matcha: "🍵", milk: "🥛",
  };
  return map[food.toLowerCase()] ?? "🌿";
}

function ScaleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--m3-on-surface-variant)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" />
      <path d="M4.93 4.93l2.83 2.83" /><path d="M16.24 16.24l2.83 2.83" />
      <line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" />
      <path d="M4.93 19.07l2.83-2.83" /><path d="M16.24 7.76l2.83-2.83" />
    </svg>
  );
}
function DosageIcon({ ingredient }: { ingredient: string }) {
  const key = ingredient.toLowerCase();
  if (key.includes("water")) return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--m3-on-surface-variant)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C6 10 4 14 4 16a8 8 0 0016 0c0-2-2-6-8-14z" />
    </svg>
  );
  if (key.includes("prep") || key.includes("time")) return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--m3-on-surface-variant)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--m3-on-surface-variant)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a9 9 0 009-9H3a9 9 0 009 9z" /><path d="M12 13V2" />
      <path d="M12 13c0-4 2-7 5-9" /><path d="M12 13c0-4-2-7-5-9" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--m3-on-surface-variant)" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}
function LightningIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--m3-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
function WarningIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--m3-error)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
function CultureIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--m3-on-surface-variant)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}
function BookmarkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
    </svg>
  );
}
function RefreshIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
    </svg>
  );
}
function ExternalLinkIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
      <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}
