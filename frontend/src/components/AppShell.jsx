import { NavLink } from "react-router-dom";
import clsx from "clsx";

const navLinkClass = ({ isActive }) =>
  clsx(
    "px-3 py-2 text-sm font-semibold transition",
    "rounded-full",
    isActive
      ? "bg-ember text-white shadow"
      : "text-ink/70 hover:text-ink hover:bg-clay/60",
  );

const AppShell = ({ children }) => (
  <div className="relative min-h-screen overflow-hidden">
    <div
      className="pointer-events-none absolute -top-32 right-0 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl"
      aria-hidden="true"
    />
    <div
      className="pointer-events-none absolute top-1/3 -left-24 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl"
      aria-hidden="true"
    />

    <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8">
      <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-moss/70">
            Cloud Price Comparison
          </p>
          <h1 className="text-3xl font-semibold text-ink md:text-4xl">
            Commerce Lens
          </h1>
        </div>

        <nav className="flex flex-wrap gap-2 rounded-full border border-border bg-white/70 p-2 shadow-lift backdrop-blur">
          <NavLink to="/dashboard" className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/upload" className={navLinkClass}>
            Upload
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass}>
            Jobs
          </NavLink>
        </nav>
      </header>

      <main className="flex-1 pt-10">{children}</main>

      <footer className="mt-12 text-sm text-ink/60">
        Built for AWS EMR Streaming.
      </footer>
    </div>
  </div>
);

export default AppShell;
