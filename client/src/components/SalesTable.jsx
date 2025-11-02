
import React from "react";

export default function SalesTable({ sales = [] }) {
  return (
    <section className="employees-table">
      <div className="table-head">
        <h4>Sales</h4>
        <button className="btn">Add Sale</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Sold At</th>
          </tr>
        </thead>
        <tbody>
          {sales.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", padding: "30px 0" }}>
                No sales yet
              </td>
            </tr>
          )}
          {sales.map((s) => (
            <tr key={s.id}>
              <td>{s.product_name}</td>
              <td>{s.qty}</td>
              <td>{Number(s.unit_price).toFixed(2)}</td>
              <td>{Number(s.total).toFixed(2)}</td>
              <td>{new Date(s.sold_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
