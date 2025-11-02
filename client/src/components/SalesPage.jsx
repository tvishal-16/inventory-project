import React, { useEffect, useState, useCallback } from "react";
import { Line } from "react-chartjs-2";
import api from "../api";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

export default function SalesPage() {
  const [range, setRange] = useState("today");
  const [summary, setSummary] = useState({ total_sales: 0, total_qty: 0, orders: 0 });
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [tableRows, setTableRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadSummary = useCallback(async (r = range) => {
    try {
      const res = await api.get(`/sales/summary-by/${r}`);
      setSummary(res.data || { total_sales: 0, total_qty: 0, orders: 0 });
    } catch {
      setError("Failed to load summary");
    }
  }, [range]);

  const loadTable = useCallback(async (r = range) => {
    try {
      setLoading(true);
      const res = await api.get(`/sales/filter/${r}`);
      setTableRows(res.data || []);
      setLoading(false);
    } catch {
      setTableRows([]);
      setLoading(false);
      setError("Failed to load table");
    }
  }, [range]);

  const loadChart = useCallback(async (r = range) => {
    try {
      setChartLoading(true);
      if (r === "today") {
        const res = await api.get("/sales/hourly");
        const hr = res.data || [];
        setChartData({
          labels: hr.map((h) => `${h.hour}:00`),
          datasets: [{
            label: "Today's Sales",
            data: hr.map((h) => h.total),
            fill: true,
            tension: 0.3,
            borderColor: "#00b4d8",
            backgroundColor: "rgba(0,180,216,0.15)",
            pointRadius: 4,
            borderWidth: 2,
          }]
        });
      } else {
        const res = await api.get(`/sales/filter/${r}`);
        const rows = res.data || [];
        const map = {};
        rows.forEach((s) => {
          const d = new Date(s.sold_at);
          const label = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
          map[label] = (map[label] || 0) + Number(s.total || 0);
        });
        const labels = Object.keys(map).sort();
        const data = labels.map((l) => map[l]);
        setChartData({
          labels,
          datasets: [{
            label: r === "month" ? "This Month" : "This Year",
            data,
            fill: true,
            tension: 0.3,
            borderColor: "#00b4d8",
            backgroundColor: "rgba(0,180,216,0.15)",
            pointRadius: 3,
            borderWidth: 2,
          }]
        });
      }
      setChartLoading(false);
    } catch {
      setChartData({ labels: [], datasets: []});
      setChartLoading(false);
      setError("Failed to load chart");
    }
  }, [range]);

  const loadAll = useCallback(async (r = range) => {
    setError(null);
    await Promise.all([loadSummary(r), loadTable(r), loadChart(r)]);
  }, [range, loadSummary, loadTable, loadChart]);

  useEffect(() => {
    loadAll(range);
    const onUpdated = () => loadAll(range);
    window.addEventListener("sales-updated", onUpdated);
    return () => window.removeEventListener("sales-updated", onUpdated);
  }, [range, loadAll]);

  const chartOptions = {
    responsive: true,
    plugins: { legend: { labels: { color: "#fff" } } },
    scales: {
      x: { ticks: { color: "#ccc" }, grid: { color: "rgba(255,255,255,0.1)" }},
      y: { ticks: { color: "#ccc" }, grid: { color: "rgba(255,255,255,0.1)" }}
    }
  };

  return (
    <div className="main-area" style={{ padding: 20 }}>
      
      {/* Header + Filter Buttons */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Sales</h2>
        <div>
          {["today", "month", "year"].map((r) => (
            <button
              key={r}
              className="btn"
              onClick={() => setRange(r)}
              style={{ background: range === r ? "#00b4d8" : "", marginRight: 8 }}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="sales-stats-grid" style={{ marginTop: 16, gap: 18 }}>
  <div className="stats-card product-card">
    <img src="https://cdn-icons-png.flaticon.com/512/1170/1170678.png" className="card-img" />
    <div>
      <h4>Total Sales</h4>
      <h2>${Number(summary.total_sales || 0).toFixed(2)}</h2>
    </div>
  </div>

  <div className="stats-card product-card">
    <img src="https://cdn-icons-png.flaticon.com/512/679/679922.png" className="card-img" />
    <div>
      <h4>Total Qty</h4>
      <h2>{Number(summary.total_qty || 0)}</h2>
    </div>
  </div>

  <div className="stats-card product-card">
    <img src="https://cdn-icons-png.flaticon.com/512/2983/2983825.png" className="card-img" />
    <div>
      <h4>Orders</h4>
      <h2>{Number(summary.orders || 0)}</h2>
    </div>
  </div>

  <div className="stats-card product-card">
    <img src="https://cdn-icons-png.flaticon.com/512/992/992651.png" className="card-img" />
    <div>
      <h4>Refresh</h4>
      <h2 style={{ fontSize: 18 }}>{new Date().toLocaleTimeString()}</h2>
    </div>
  </div>
</div>


      {/* ✅ Animated Sales Cards */}
      <h3 style={{ marginTop: 20 }}>{range.toUpperCase()} SALES</h3>

      {loading ? (
        <div style={{ padding: 30, textAlign: "center", color: "#aaa" }}>Loading...</div>
      ) : tableRows.length === 0 ? (
        <div style={{ padding: 30, textAlign: "center", color: "#aaa" }}>No sales found</div>
      ) : (
        <div className="card-grid" style={{ marginTop: 15 }}>
          {tableRows.map((s) => (
            <div key={s.id} className="data-card">
              <h3>{s.product_name}</h3>
              <p className="big">{s.qty} pcs</p>
              <span className="card-tag">${s.total.toFixed(2)}</span>
              <p style={{ opacity: 0.7, fontSize: 12, marginTop: 5 }}>{new Date(s.sold_at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      <div className="chart-section" style={{ marginTop: 25 }}>
        <h3>{range === "today" ? "Today's Sales" : range === "month" ? "Monthly" : "Yearly"} Chart</h3>
        <div className="chart-box" style={{ background: "#111", padding: 16, borderRadius: 12 }}>
          {chartLoading ? (
            <div style={{ padding: 30, textAlign: "center" }}>Loading...</div>
          ) : (
            <Line data={chartData} options={chartOptions} height={140} />
          )}
        </div>
      </div>

      {/* Table */}
      <div style={{ marginTop: 22 }}>
        <h3>Sales Table</h3>
        <div style={{ background: "var(--card)", padding: 12, borderRadius: 12 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr><th>Product</th><th>Qty</th><th>Total ($)</th><th>Sold At</th></tr>
            </thead>
            <tbody>
              {tableRows.map((r) => (
                <tr key={r.id}>
                  <td>{r.product_name}</td>
                  <td>{r.qty}</td>
                  <td>${r.total.toFixed(2)}</td>
                  <td>{new Date(r.sold_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
