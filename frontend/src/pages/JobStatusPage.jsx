import { useState } from "react";
import api from "../services/api";

const statusColors = {
  PENDING: "bg-clay text-ink",
  RUNNING: "bg-amber-100 text-amber-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-rose-100 text-rose-800",
  CANCELLED: "bg-rose-100 text-rose-800",
};

const JobStatusPage = () => {
  const [stepId, setStepId] = useState("");
  const [status, setStatus] = useState("");
  const [details, setDetails] = useState(null);
  const [message, setMessage] = useState("");

  const handleCheck = async () => {
    if (!stepId) {
      setMessage("Enter an EMR step id.");
      return;
    }

    setMessage("");
    try {
      const response = await api.get(`/jobs/${stepId}`);
      setStatus(response.data.status || "UNKNOWN");
      setDetails(response.data.details || null);
    } catch (err) {
      setMessage("Unable to fetch status. Confirm the step id.");
    }
  };

  const pillClass = statusColors[status] || "bg-haze text-ink";

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-moss/70">
          EMR Monitoring
        </p>
        <h2 className="text-2xl font-semibold text-ink md:text-3xl">
          Track job progress
        </h2>
        <p className="mt-2 text-sm text-ink/60">
          Check the EMR step state while the MapReduce pipeline runs.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-white/80 p-6 shadow-lift">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <input
            value={stepId}
            onChange={(event) => setStepId(event.target.value)}
            className="flex-1 rounded-xl border border-border bg-white px-4 py-2 text-sm"
            placeholder="Enter EMR step id"
          />
          <button
            className="btn-primary rounded-full border border-ember bg-ember px-5 py-2 text-sm font-semibold text-white shadow-lift transition hover:-translate-y-0.5"
            onClick={handleCheck}
          >
            Check status
          </button>
        </div>

        {message ? <p className="mt-4 text-sm text-ember">{message}</p> : null}

        {status ? (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-xs ${pillClass}`}>
              {status}
            </span>
            <span className="text-sm text-ink/60">
              {details?.Timeline?.EndDateTime
                ? `Ended at ${new Date(details.Timeline.EndDateTime).toLocaleString()}`
                : "Still running"}
            </span>
          </div>
        ) : null}

        {details ? (
          <div className="mt-6 rounded-xl border border-border bg-haze px-4 py-3 text-xs text-ink/70">
            <pre className="whitespace-pre-wrap">
              {JSON.stringify(details, null, 2)}
            </pre>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default JobStatusPage;
