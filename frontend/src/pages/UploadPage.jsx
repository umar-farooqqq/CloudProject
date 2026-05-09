import { useState } from "react";
import api from "../services/api";

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [inputKey, setInputKey] = useState("");
  const [datasetKey, setDatasetKey] = useState("default");
  const [jobInfo, setJobInfo] = useState(null);
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      setMessage("Select a CSV file first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post("/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setInputKey(response.data.key);
      setMessage("Upload complete. Ready to launch MapReduce.");
    } catch (err) {
      setMessage("Upload failed. Check backend and S3 permissions.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartJob = async () => {
    if (!inputKey) {
      setMessage("Upload data first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/jobs", { inputKey });
      setJobInfo(response.data);
      setMessage("EMR step submitted. Track status below.");
    } catch (err) {
      setMessage("Failed to start job. Verify EMR cluster settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!jobInfo?.stepId) {
      setMessage("Start a job first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await api.get(`/jobs/${jobInfo.stepId}`);
      setStatus(response.data.status || "UNKNOWN");
      setMessage("Status updated.");
    } catch (err) {
      setMessage("Unable to fetch status.");
    } finally {
      setLoading(false);
    }
  };

  const handleIngest = async () => {
    if (!jobInfo?.stepId || !jobInfo?.outputPrefix) {
      setMessage("Job output not available yet.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post(`/jobs/${jobInfo.stepId}/ingest`, {
        outputPrefix: jobInfo.outputPrefix,
        datasetKey,
        inputKey,
      });

      setMessage(`Ingested ${response.data.ingested} records into MongoDB.`);
    } catch (err) {
      setMessage("Ingest failed. Confirm output exists in S3.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-moss/70">
          Dataset Pipeline
        </p>
        <h2 className="text-2xl font-semibold text-ink md:text-3xl">
          Upload CSV and launch MapReduce
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink/60">
          Upload a CSV dataset, submit the EMR Hadoop Streaming step, and ingest
          results into MongoDB Atlas.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border border-border bg-white/80 p-6 shadow-lift">
          <label className="text-sm font-semibold text-ink">CSV dataset</label>
          <input
            type="file"
            accept=".csv"
            className="mt-3 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              className="btn-primary rounded-full border border-moss bg-moss px-5 py-2 text-sm font-semibold text-white shadow-lift transition hover:-translate-y-0.5"
              onClick={handleUpload}
              disabled={loading}
            >
              Upload CSV
            </button>
            <button
              className="btn-primary rounded-full border border-ember bg-ember px-5 py-2 text-sm font-semibold text-white shadow-lift transition hover:-translate-y-0.5"
              onClick={handleStartJob}
              disabled={loading}
            >
              Start MapReduce
            </button>
            <button
              className="rounded-full border border-border bg-white px-5 py-2 text-sm font-semibold text-ink shadow-lift transition hover:-translate-y-0.5"
              onClick={handleCheckStatus}
              disabled={loading}
            >
              Check status
            </button>
            <button
              className="rounded-full border border-border bg-white px-5 py-2 text-sm font-semibold text-ink shadow-lift transition hover:-translate-y-0.5"
              onClick={handleIngest}
              disabled={loading}
            >
              Ingest results
            </button>
          </div>

          {message ? (
            <div className="mt-6 rounded-xl border border-border bg-haze px-4 py-3 text-sm text-ink/70">
              {message}
            </div>
          ) : null}
        </div>

        <div className="rounded-2xl border border-border bg-white/80 p-6 shadow-lift">
          <h3 className="text-lg font-semibold text-ink">Pipeline context</h3>
          <div className="mt-4 space-y-4 text-sm text-ink/70">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-moss/70">
                Input key
              </p>
              <p className="mt-1 font-mono text-xs text-ink/80">
                {inputKey || "No upload yet"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-moss/70">
                Step id
              </p>
              <p className="mt-1 font-mono text-xs text-ink/80">
                {jobInfo?.stepId || "Pending"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-moss/70">
                Output prefix
              </p>
              <p className="mt-1 font-mono text-xs text-ink/80">
                {jobInfo?.outputPrefix || "Pending"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-moss/70">
                Status
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {status || "Not checked"}
              </p>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-moss/70">
                Dataset key
              </label>
              <input
                value={datasetKey}
                onChange={(event) => setDatasetKey(event.target.value)}
                className="mt-2 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
                placeholder="default"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UploadPage;
