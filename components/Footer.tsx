interface FooterProps {
  uppercase?: boolean;
}

export default function Footer({ uppercase }: FooterProps) {
  const textCls = uppercase
    ? "m3-label-small uppercase tracking-widest"
    : "m3-body-small";

  return (
    /* M3 Surface — bottom boundary, uses surface-container-low + outline-variant divider */
    <footer
      className={`py-5 px-4 mt-auto ${textCls}`}
      style={{
        background: "var(--m3-surface-container-low)",
        color: "var(--m3-on-surface-variant)",
      }}
    >
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6">
        <span>© 2024 Mix It Lab</span>
        <div
          className="hidden sm:block w-px h-3 rounded-full"
          style={{ background: "var(--m3-outline-variant)" }}
          aria-hidden="true"
        />
        <nav className="flex items-center gap-6">
          {["Privacy", "Terms", "Support"].map((label) => (
            <a
              key={label}
              href="#"
              className="m3-state rounded-full px-2 py-0.5 transition-colors"
              style={{ color: "var(--m3-on-surface-variant)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "var(--m3-on-surface)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "var(--m3-on-surface-variant)")
              }
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
