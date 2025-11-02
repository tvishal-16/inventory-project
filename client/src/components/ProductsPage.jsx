import React, { useEffect, useState, useCallback } from "react";
import api from "../api";

export default function ProductsPage() {
  const [range, setRange] = useState("all");
  const [stats, setStats] = useState({
    totalProducts: 0,
    todayProducts: 0,
    monthProducts: 0,
    yearProducts: 0,
    lowStock: 0,
  });

  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [formData, setFormData] = useState({ name: "", price: "", qty: "", image: null });

  // Load Stats
  const loadStats = useCallback(async () => {
    const res = await api.get("/products/stats");
    setStats(res.data);
  }, []);

  // Load Products
  const loadProducts = useCallback(async () => {
    const res = await api.get(`/products/filter?range=${range}`);
    setProducts(res.data);
  }, [range]);

  useEffect(() => {
    loadStats();
    loadProducts();
  }, [range, loadStats, loadProducts]);

  const openAdd = () => {
    setEditing(null);
    setFormData({ name: "", price: "", qty: "", image: null });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setFormData({ name: p.name, price: p.price, qty: p.qty, image: null });
    setShowModal(true);
  };

  const saveProduct = async () => {
    const form = new FormData();
    form.append("name", formData.name);
    form.append("qty", formData.qty);
    form.append("price", formData.price);
    if (formData.image) form.append("image", formData.image);

    if (editing) {
      await api.put(`/products/${editing.id}`, form, { headers: { "Content-Type": "multipart/form-data" } });
    } else {
      await api.post(`/products`, form, { headers: { "Content-Type": "multipart/form-data" } });
    }

    setShowModal(false);
    loadStats();
    loadProducts();
  };

  const del = async (id) => {
    await api.delete(`/products/${id}`);
    loadStats();
    loadProducts();
  };

  return (
    <div style={{ padding: 20 }}>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Products</h2>
        <button className="btn" onClick={openAdd}>Add Product</button>
      </div>

      <div style={{ marginTop: 10 }}>
        {["all", "today", "month", "year"].map((r) => (
          <button key={r} className="btn" onClick={() => setRange(r)}
            style={{ marginRight: 5, background: range === r ? "#00bcd4" : undefined }}>
            {r.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="sales-stats-grid" style={{ marginTop: 15, gap: 15 }}>
        {[
          { label: "Total Products", value: stats.totalProducts, img: "📦" },
          { label: "Added Today", value: stats.todayProducts, img: "🕒" },
          { label: "This Month", value: stats.monthProducts, img: "📅" },
          { label: "This Year", value: stats.yearProducts, img: "🎯" },
          { label: "Low Stock", value: stats.lowStock, img: "⚠️" },
        ].map((c, i) => (
          <div key={i} className="stats-card product-card">
            <div style={{ fontSize: 35 }}>{c.img}</div>
            <h4>{c.label}</h4>
            <h2>{c.value}</h2>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 20 }}>Product List</h3>

      <div className="card-grid">
        {products.map((p) => (
          <div key={p.id} className="data-card">
            <img 
  src={p.image ? `http://localhost:5000${p.image}` : "https://via.placeholder.com/150"} 
  className="product-thumb"
/>

            <h3>{p.name}</h3>
            <p className="big">{p.qty} units</p>
            <span className="card-tag">${p.price.toFixed(2)}</span>
            <br />
            <button className="card-btn" onClick={() => openEdit(p)}>Edit</button>
            <button className="card-btn" style={{ background: "red", color: "#fff" }} onClick={() => del(p.id)}>Delete</button>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>{editing ? "Edit Product" : "Add Product"}</h3>

            <input placeholder="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <input placeholder="Qty" type="number" value={formData.qty} onChange={(e) => setFormData({ ...formData, qty: e.target.value })} />
            <input placeholder="Price" type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />

            <input type="file" onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })} />

            <button className="btn" onClick={saveProduct}>Save</button>
            <button className="btn" onClick={() => setShowModal(false)} style={{ background: "red" }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
