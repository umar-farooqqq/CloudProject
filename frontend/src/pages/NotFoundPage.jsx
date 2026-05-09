import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <section className="rounded-2xl border border-border bg-white/80 p-8 shadow-lift">
    <h2 className="text-2xl font-semibold text-ink">Page not found</h2>
    <p className="mt-2 text-sm text-ink/60">
      The page you are looking for does not exist yet.
    </p>
    <Link
      to="/dashboard"
      className="mt-6 inline-flex rounded-full border border-ember bg-ember px-5 py-2 text-sm font-semibold text-white shadow-lift"
    >
      Back to dashboard
    </Link>
  </section>
);

export default NotFoundPage;
