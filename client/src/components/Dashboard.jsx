import React, { useEffect, useState } from "react";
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

export default function Dashboard() {
  const [todaySales, setTodaySales] = useState(0);
  const [monthSales, setMonthSales] = useState(0);
  const [topProduct, setTopProduct] = useState("-");
  const [highDemand, setHighDemand] = useState([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [hourly, setHourly] = useState([]);
  const [recentSales, setRecentSales] = useState([]);

  const fetchDashboard = async () => {
    try {
      // ✅ Summary Stats
const summaryRes = await api.get("/sales/summary");
const { 
  today_total, 
  month_total, 
  top_product, 
  high_demand, 
  low_stock_count 
} = summaryRes.data;

setTodaySales(today_total || 0);
setMonthSales(month_total || 0);
setTopProduct(top_product ? top_product.product_name : "-");
setHighDemand(high_demand?.map(p => p.product_name) || []);
setLowStockCount(low_stock_count || 0);

      // ✅ Chart Data
      const chartRes = await api.get("/sales/hourly");
      setHourly(chartRes.data || []);

      // ✅ Recent Sales
      const recentRes = await api.get("/sales/recent");
      setRecentSales(recentRes.data || []);

    } catch (err) {
      console.error("Dashboard fetch error:", err);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 6000);
    return () => clearInterval(interval);
  }, []);

  const chartData = {
    labels: hourly.map((h) => `${h.hour}:00`),
    datasets: [
      {
        label: "Today's Sales",
        data: hourly.map((h) => h.total),
        tension: 0.4,
        borderColor: "#00b4d8",
        backgroundColor: "rgba(0,180,216,0.25)",
        borderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { labels: { color: "#fff" } } },
    scales: {
      x: { ticks: { color: "#ccc" }, grid: { color: "rgba(255,255,255,0.1)" } },
      y: { ticks: { color: "#ccc" }, grid: { color: "rgba(255,255,255,0.1)" } },
    },
  };

  return (
    <div className="main-area" style={{ padding: "20px" }}>
      
      {/* ✅ Stats Cards */}
      <div className="sales-stats-grid" style={{ gap: "20px", marginBottom: "25px" }}>
        
        <div className="stats-card">
          <h4>Today Sales</h4>
          <h2>${todaySales.toFixed(2)}</h2>
          <p className="subtitle">Updated live</p>
        </div>

        <div className="stats-card">
          <h4>This Month Sales</h4>
          <h2>${monthSales.toFixed(2)}</h2>
          <p className="subtitle">Top: {topProduct}</p>
        </div>

        <div className="stats-card">
          <h4>High Demand</h4>
          <h2>{highDemand.length ? highDemand.join(", ") : "No data"}</h2>
          <p className="subtitle">Fast selling</p>
        </div>

        <div className="stats-card danger">
          <h4>Low Stock</h4>
          <h2>{lowStockCount}</h2>
          <p className="subtitle">Needs restock</p>
        </div>

      </div>

      {/* ✅ Chart */}
      <div className="chart-section" style={{ marginBottom: "30px" }}>
        <h3 style={{ marginBottom: "12px" }}>Today's Sales Chart</h3>
        <div className="chart-box" style={{ background: "#111", padding: "20px", borderRadius: "12px" }}>
          <Line data={chartData} options={chartOptions} height={150} />
        </div>
      </div>

      {/* ✅ Recent Sales */}
      <div>
        <h3 style={{ marginBottom: "12px" }}>Recent Sales</h3>
        <div style={{ background: "#111", padding: "20px", borderRadius: "12px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Total ($)</th>
                <th>Sold At</th>
              </tr>
            </thead>

            <tbody>
              {recentSales.length ? (
                recentSales.map((sale) => (
                  <tr key={sale.id}>
                    <td>{sale.product_name}</td>
                    <td>{sale.qty}</td>
                    <td>${Number(sale.total).toFixed(2)}</td>
                    <td>{new Date(sale.sold_at).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", color: "#aaa", padding: "10px" }}>
                    No sales yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
