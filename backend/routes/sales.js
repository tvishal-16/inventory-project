const express = require('express');
const router = express.Router();
const pool = require('../db');

// ✅ Get All sales (full table view)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.product_id, p.name AS product_name, s.qty, s.unit_price, s.total, s.sold_at
       FROM sales s 
       JOIN products p ON p.id = s.product_id
       ORDER BY s.sold_at DESC
       LIMIT 200`
    );

    res.json(rows.map(r => ({ ...r, total: Number(r.total) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// ✅ Dashboard Summary
router.get('/summary', async (req, res) => {
  try {
    const [[today]] = await pool.query(
      `SELECT COALESCE(SUM(total),0) AS todaySales 
       FROM sales WHERE DATE(sold_at)=CURDATE()`
    );

    const [[month]] = await pool.query(
      `SELECT COALESCE(SUM(total),0) AS monthSales 
       FROM sales 
       WHERE YEAR(sold_at)=YEAR(CURDATE()) AND MONTH(sold_at)=MONTH(CURDATE())`
    );

    const [topRows] = await pool.query(
      `SELECT p.id, p.name AS product_name, SUM(s.qty) AS qty 
       FROM sales s 
       JOIN products p ON p.id=s.product_id 
       WHERE YEAR(s.sold_at)=YEAR(CURDATE()) AND MONTH(s.sold_at)=MONTH(CURDATE())
       GROUP BY p.id 
       ORDER BY qty DESC LIMIT 1`
    );

    const [highDemand] = await pool.query(
      `SELECT p.name AS product_name, SUM(s.qty) AS qty 
       FROM sales s 
       JOIN products p ON p.id=s.product_id 
       WHERE YEAR(s.sold_at)=YEAR(CURDATE()) AND MONTH(s.sold_at)=MONTH(CURDATE())
       GROUP BY p.id ORDER BY qty DESC LIMIT 5`
    );

    const [lowStock] = await pool.query(
      `SELECT id, name, qty 
       FROM products WHERE qty <= 5 ORDER BY qty ASC LIMIT 10`
    );

    res.json({
      today_total: Number(today.todaySales),
      month_total: Number(month.monthSales),
      top_product: topRows[0] || null,
      high_demand: highDemand,
      low_stock_count: lowStock.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// ✅ Hourly Chart
router.get('/hourly', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT HOUR(sold_at) AS hour, SUM(total) AS total
       FROM sales WHERE DATE(sold_at)=CURDATE() 
       GROUP BY HOUR(sold_at)`
    );

    const result = Array.from({ length: 24 }, (_, h) => {
      const found = rows.find(r => Number(r.hour) === h);
      return { hour: h, total: Number(found ? found.total : 0) };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Hourly fetch error" });
  }
});

// ✅ Latest 10 sales
router.get("/recent", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.id, p.name AS product_name, s.qty, s.total, s.sold_at
       FROM sales s 
       JOIN products p ON p.id=s.product_id 
       ORDER BY s.sold_at DESC LIMIT 10`
    );

    res.json(rows.map(r => ({ ...r, total: Number(r.total) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Recent fetch error" });
  }
});

// ✅ Filter: Today / Month / Year sales list
router.get("/filter/:range", async (req, res) => {
  const range = req.params.range;
  let condition = "";

  if (range === "today") condition = "DATE(sold_at)=CURDATE()";
  else if (range === "month") condition = "YEAR(sold_at)=YEAR(CURDATE()) AND MONTH(sold_at)=MONTH(CURDATE())";
  else condition = "YEAR(sold_at)=YEAR(CURDATE())"; // year

  try {
    const [rows] = await pool.query(
      `SELECT s.id, p.name AS product_name, s.qty, s.total, s.sold_at
       FROM sales s JOIN products p ON p.id=s.product_id
       WHERE ${condition}
       ORDER BY s.sold_at DESC`
    );

    res.json(rows.map(r => ({ ...r, total: Number(r.total) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Filter error" });
  }
});

// ✅ Summary by range (for cards)
router.get("/summary-by/:range", async (req, res) => {
  const range = req.params.range;
  let condition = "";

  if (range === "today") condition = "DATE(sold_at)=CURDATE()";
  else if (range === "month") condition = "YEAR(sold_at)=YEAR(CURDATE()) AND MONTH(sold_at)=MONTH(CURDATE())";
  else condition = "YEAR(sold_at)=YEAR(CURDATE())";

  try {
    const [[row]] = await pool.query(
      `SELECT 
        COALESCE(SUM(total),0) AS total_sales,
        COALESCE(SUM(qty),0) AS total_qty,
        COUNT(*) AS orders
       FROM sales WHERE ${condition}`
    );

    res.json({
      total_sales: Number(row.total_sales),
      total_qty: Number(row.total_qty),
      orders: Number(row.orders)
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Summary filter error" });
  }
});

module.exports = router;
