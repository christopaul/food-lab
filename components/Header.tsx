"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();
  return (
    /* M3 Top App Bar — Small variant
       Height: 64px | Surface container-low bg | Sticky with subtle divider */
    <header
      className="sticky top-0 z-20 h-16 flex items-center justify-between px-4"
      style={{
        background: "var(--m3-surface-container-lowest)",
      }}
    >
      {/* Leading: logo + wordmark */}
      <Link
        href="/"
        className="m3-state flex items-center gap-2.5 rounded-full px-2 py-1 -ml-2 text-[var(--m3-on-surface)] no-underline"
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: "var(--m3-primary-container)" }}
        >
          <FlaskIcon />
        </div>
        <span
          className="m3-title-large tracking-tight"
          style={{ color: "var(--m3-on-surface)", fontWeight: 800 }}
        >
          FoodLab
        </span>
      </Link>

      {/* Trailing actions */}
      <nav className="flex items-center gap-1">
        <Link
          href="/archive"
          className="hidden sm:inline m3-state m3-label-large rounded-full px-4 py-2 transition-colors"
          style={{ color: "var(--m3-on-surface-variant)" }}
        >
          Archive
        </Link>
        {/* M3 Icon Button */}
        <button
          onClick={() => router.push("/archive")}
          className="m3-state w-12 h-12 flex items-center justify-center rounded-full transition-colors"
          style={{ color: "var(--m3-on-surface-variant)" }}
          aria-label="View history"
        >
          <HistoryIcon />
        </button>
      </nav>
    </header>
  );
}

function FlaskIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--m3-on-primary-container)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 3h6m-6 0v6l-4 9a1 1 0 0 0 .9 1.45h12.2A1 1 0 0 0 19 18l-4-9V3" />
      <path d="M6.5 14.5h11" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3v5h5" />
      <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" />
      <polyline points="12 7 12 12 16 14" />
    </svg>
  );
}
