import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";
import StatCard from "../components/StatCard";
import DataTable from "../components/DataTable";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);

const DashboardPage = () => {
  const [datasetKey, setDatasetKey] = useState("default");
  const [analytics, setAnalytics] = useState([]);
  const [cheapest, setCheapest] = useState([]);
  const [highest, setHighest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async (activeKey = datasetKey) => {
    setLoading(true);
    setError("");
    try {
      const [analyticsRes, cheapestRes, highestRes] = await Promise.all([
        api.get("/analytics", { params: { datasetKey: activeKey } }),
        api.get("/analytics/cheapest", { params: { datasetKey: activeKey } }),
        api.get("/analytics/highest", { params: { datasetKey: activeKey } }),
      ]);

      setAnalytics(analyticsRes.data.items || []);
      setCheapest(cheapestRes.data.items || []);
      setHighest(highestRes.data.items || []);
    } catch (err) {
      setError("Unable to load analytics yet. Run a MapReduce job first.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(datasetKey);
  }, [datasetKey]);

  const summary = useMemo(() => {
    if (analytics.length === 0) {
      return { min: 0, max: 0, avg: 0 };
    }

    const min = Math.min(...analytics.map((item) => item.minPrice || 0));
    const max = Math.max(...analytics.map((item) => item.maxPrice || 0));
    const avg =
      analytics.reduce((total, item) => total + (item.avgPrice || 0), 0) /
      analytics.length;

    return { min, max, avg };
  }, [analytics]);

  const chartData = analytics.slice(0, 8).map((item) => ({
    name: item.productName,
    min: item.minPrice,
    max: item.maxPrice,
    avg: item.avgPrice,
  }));

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-moss/70">
            Analytics Overview
          </p>
          <h2 className="text-2xl font-semibold text-ink md:text-3xl">
            Pricing signal across stores
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ink/60">
            Compare minimum, maximum, and average prices aggregated by EMR
            Hadoop Streaming.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border border-border bg-white/70 px-4 py-2 text-sm text-ink/70 shadow-lift">
            <label className="mr-2 text-xs uppercase tracking-[0.2em] text-moss/70">
              Dataset
            </label>
            <input
              value={datasetKey}
              onChange={(event) => setDatasetKey(event.target.value.trim())}
              className="w-40 bg-transparent text-sm font-semibold text-ink outline-none"
              placeholder="default"
            />
          </div>
          <button
            className="btn-primary rounded-full border border-ember bg-ember px-5 py-2 text-sm font-semibold text-white shadow-lift transition hover:-translate-y-0.5 disabled:opacity-80 disabled:cursor-wait"
            onClick={() => loadData(datasetKey)}
            disabled={loading}
          >
            {loading ? "Refreshing" : "Refresh data"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-ember/30 bg-ember/10 p-5 text-sm text-ember">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Lowest price"
          value={formatCurrency(summary.min)}
          hint="Minimum across products"
        />
        <StatCard
          label="Highest price"
          value={formatCurrency(summary.max)}
          hint="Peak price captured"
        />
        <StatCard
          label="Average price"
          value={formatCurrency(summary.avg)}
          hint="Mean of product averages"
        />
      </div>

      <div className="rounded-2xl border border-border bg-white/80 p-6 shadow-lift">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-ink">Min vs Max pricing</h3>
          <p className="text-sm text-ink/60">
            Top products by volume of pricing range.
          </p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2d8cb" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="min" fill="#2e4a3a" radius={[8, 8, 0, 0]} />
              <Bar dataKey="max" fill="#c85b3a" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DataTable
          title="Cheapest products"
          description="Products with the lowest minimum price"
          columns={[
            { key: "productName", label: "Product" },
            {
              key: "minPrice",
              label: "Min price",
              format: (value) => formatCurrency(value),
            },
            { key: "minStore", label: "Store" },
          ]}
          rows={cheapest}
        />
        <DataTable
          title="Highest priced products"
          description="Products with the highest maximum price"
          columns={[
            { key: "productName", label: "Product" },
            {
              key: "maxPrice",
              label: "Max price",
              format: (value) => formatCurrency(value),
            },
            { key: "maxStore", label: "Store" },
          ]}
          rows={highest}
        />
      </div>
    </section>
  );
};

export default DashboardPage;
