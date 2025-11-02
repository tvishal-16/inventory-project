const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const pool = require("./db");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Serve Product Images Folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Default route check
app.get("/", (req, res) => res.send({ ok: true, msg: "Inventory API Running ✅" }));

// ✅ Routes
app.use("/products", require("./routes/products")); 
app.use("/auth", require("./routes/auth"));
app.use("/sales", require("./routes/sales"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on ${PORT}`));
