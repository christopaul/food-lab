"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { MixResult } from "@/lib/types";

export default function ArchivePage() {
  const [archive, setArchive] = useState<MixResult[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("archive");
    if (stored) {
      try { setArchive(JSON.parse(stored)); } catch { setArchive([]); }
    }
  }, []);

  const handleLoad = (item: MixResult) => {
    sessionStorage.setItem("mixResult", JSON.stringify(item));
    router.push("/results");
  };

  const handleDelete = (idx: number) => {
    const updated = archive.filter((_, i) => i !== idx);
    setArchive(updated);
    localStorage.setItem("archive", JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setArchive([]);
    localStorage.removeItem("archive");
    setConfirmClear(false);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--m3-background)" }}
    >
      <Header />
      <main className="flex-1 px-4 py-5 sm:py-8 max-w-2xl mx-auto w-full">

        {/* ── Page header ───────────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-6">
          <h1
            className="m3-headline-small font-black uppercase tracking-tight"
            style={{ color: "var(--m3-on-background)" }}
          >
            Archive
          </h1>

          {archive.length > 0 && (
            confirmClear ? (
              /* M3 confirm state */
              <div className="flex items-center gap-3">
                <span
                  className="m3-body-medium"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  Clear all?
                </span>
                <button
                  onClick={handleClearAll}
                  className="m3-state m3-label-large rounded-full px-3 py-1 cursor-pointer transition-colors"
                  style={{ color: "var(--m3-error)" }}
                >
                  Yes, clear
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="m3-state m3-label-large rounded-full px-3 py-1 cursor-pointer transition-colors"
                  style={{ color: "var(--m3-on-surface-variant)" }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              /* M3 Text Button with icon */
              <button
                onClick={() => setConfirmClear(true)}
                className="m3-state flex items-center gap-1.5 m3-label-large rounded-full px-3 py-2 cursor-pointer transition-colors"
                style={{ color: "var(--m3-on-surface-variant)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "var(--m3-error)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--m3-on-surface-variant)")
                }
              >
                <TrashIcon />
                Clear history
              </button>
            )
          )}
        </div>

        {/* ── Empty state ───────────────────────────────────────────── */}
        {archive.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
              style={{ background: "var(--m3-surface-container)" }}
            >
              <EmptyArchiveIcon />
            </div>
            <p
              className="m3-title-medium font-medium"
              style={{ color: "var(--m3-on-surface)" }}
            >
              No saved formulas yet.
            </p>
            <p
              className="m3-body-medium mt-2 mb-8"
              style={{ color: "var(--m3-on-surface-variant)" }}
            >
              Save a mix result to see it here.
            </p>
            {/* M3 Filled Button */}
            <button
              onClick={() => router.push("/")}
              className="m3-state m3-label-large px-6 py-3 rounded-[12px] cursor-pointer transition-all"
              style={{
                background: "var(--m3-primary-container)",
                color: "var(--m3-on-primary-container)",
              }}
            >
              Create a Mix
            </button>
          </div>
        ) : (
          /* ── M3 List of Elevated Cards ────────────────────────────── */
          <div className="flex flex-col gap-3">
            {archive.map((item, idx) => (
              <div
                key={idx}
                className="group flex items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-[16px] transition-all"
                style={{
                  background: "var(--m3-surface-container-lowest)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'var(--m3-surface-container-low)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'var(--m3-surface-container-lowest)';
                }}
              >
                {/* Clickable list item content */}
                <button
                  onClick={() => handleLoad(item)}
                  className="flex-1 text-left cursor-pointer"
                >
                  <p
                    className="m3-title-small font-bold uppercase tracking-wide mb-1 line-clamp-1"
                    style={{ color: "var(--m3-on-surface)" }}
                  >
                    {item.ingredients.join(" + ")}
                  </p>
                  <p
                    className="m3-body-small line-clamp-2"
                    style={{ color: "var(--m3-on-surface-variant)" }}
                  >
                    {item.bio_benefits?.[0]}
                  </p>
                  <p
                    className="m3-label-small mt-1.5"
                    style={{ color: "var(--m3-outline)" }}
                  >
                    {new Date(item.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </button>

                {/* Right: score chip + delete */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* M3 Assist Chip */}
                  <span
                    className="m3-label-medium px-3 py-1 rounded-full font-bold"
                    style={{
                      background: "var(--m3-primary-container)",
                      color: "var(--m3-on-primary-container)",
                    }}
                  >
                    {item.compatibility_score}%
                  </span>
                  {/* M3 Icon Button — delete (visible on hover) */}
                  <button
                    onClick={() => handleDelete(idx)}
                    className="m3-state w-10 h-10 flex items-center justify-center rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-all"
                    style={{ color: "var(--m3-on-surface-variant)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--m3-error)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--m3-on-surface-variant)")
                    }
                    aria-label="Delete"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function TrashIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
    </svg>
  );
}

function EmptyArchiveIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--m3-on-surface-variant)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}
