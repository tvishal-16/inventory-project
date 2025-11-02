const express = require("express");
const router = express.Router();
const pool = require("../db");
const multer = require("multer");

// ====== IMAGE UPLOAD STORAGE ======
const storage = multer.diskStorage({
  destination: "uploads/products",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  }
});
const upload = multer({ storage });

// ====== GET PRODUCT LIST ======
router.get("/filter", async (req, res) => {
  try {
    const { range } = req.query;
    let condition = "";

    if (range === "today") condition = `DATE(created_at) = CURDATE()`;
    else if (range === "month")
      condition = `MONTH(created_at)=MONTH(CONVERT_TZ(NOW(), '+00:00', '+05:30')) 
                   AND YEAR(created_at)=YEAR(CONVERT_TZ(NOW(), '+00:00', '+05:30'))`;
    else if (range === "year")
      condition = `YEAR(created_at)=YEAR(CONVERT_TZ(NOW(), '+00:00', '+05:30'))`;
    else condition = `1`;

    const [rows] = await pool.query(
      `SELECT id, name, qty, price, image, created_at
       FROM products WHERE ${condition} ORDER BY id DESC`
    );

    res.json(
      rows.map((r) => ({
        ...r,
        qty: Number(r.qty),
        price: Number(r.price)
      }))
    );
  } catch (e) {
    console.error("PRODUCT FILTER ERROR", e);
    res.status(500).json({ error: "Filter error" });
  }
});

// ====== DASHBOARD STATS ======
router.get("/stats", async (req, res) => {
  try {
    const [[stats]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM products) AS totalProducts,
        (SELECT COUNT(*) FROM products WHERE DATE(created_at) = CURDATE()) AS todayProducts,
        (SELECT COUNT(*) FROM products 
         WHERE MONTH(created_at)=MONTH(CONVERT_TZ(NOW(), '+00:00', '+05:30'))
         AND YEAR(created_at)=YEAR(CONVERT_TZ(NOW(), '+00:00', '+05:30'))) AS monthProducts,
        (SELECT COUNT(*) FROM products 
         WHERE YEAR(created_at)=YEAR(CONVERT_TZ(NOW(), '+00:00', '+05:30'))) AS yearProducts,
        (SELECT COUNT(*) FROM products WHERE qty <= 5) AS lowStock
    `);

    res.json(stats);
  } catch (err) {
    console.log("STATS ERROR", err);
    res.status(500).json({ error: "Stats error" });
  }
});

// ====== ADD PRODUCT ======
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { name, qty, price } = req.body;
    const image = req.file ? "/uploads/products/" + req.file.filename : null;

    await pool.query(
      `INSERT INTO products (name, qty, price, image, created_at)
       VALUES (?, ?, ?, ?, CONVERT_TZ(NOW(), '+00:00', '+05:30'))`,
      [name, qty, price, image]
    );

    res.json({ success: true });
  } catch (err) {
    console.log("ADD PRODUCT ERROR", err);
    res.status(500).json({ error: "Add error" });
  }
});

// ====== UPDATE PRODUCT ======
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { name, qty, price } = req.body;
    const image = req.file ? "/uploads/products/" + req.file.filename : null;

    if (image) {
      await pool.query(
        `UPDATE products SET name=?, qty=?, price=?, image=? WHERE id=?`,
        [name, qty, price, image, req.params.id]
      );
    } else {
      await pool.query(
        `UPDATE products SET name=?, qty=?, price=? WHERE id=?`,
        [name, qty, price, req.params.id]
      );
    }

    res.json({ success: true });
  } catch (err) {
    console.log("UPDATE PRODUCT ERROR", err);
    res.status(500).json({ error: "Update error" });
  }
});

// ====== DELETE PRODUCT ======
router.delete("/:id", async (req, res) => {
  await pool.query(`DELETE FROM products WHERE id=?`, [req.params.id]);
  res.json({ success: true });
});

module.exports = router;
