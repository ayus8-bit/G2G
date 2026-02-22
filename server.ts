import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("procurement.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS historical_prices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT NOT NULL,
    unit_price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    purchase_date DATE DEFAULT CURRENT_DATE,
    vendor_name TEXT
  );

  CREATE TABLE IF NOT EXISTS negotiation_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vendor_name TEXT,
    original_quote REAL,
    counter_offer REAL,
    final_price REAL,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed some initial data if empty
const rowCount = db.prepare("SELECT COUNT(*) as count FROM historical_prices").get() as { count: number };
if (rowCount.count === 0) {
  const insert = db.prepare("INSERT INTO historical_prices (item_name, unit_price, vendor_name) VALUES (?, ?, ?)");
  insert.run("Laptop Pro 16", 2100.00, "TechSupply Corp");
  insert.run("Cloud Storage 1TB (Annual)", 120.00, "CloudNet");
  insert.run("Office Chair Ergonomic", 350.00, "FurniturePlus");
  insert.run("Software License - CRM", 45.00, "SaaS Solutions");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/benchmarks", (req, res) => {
    const benchmarks = db.prepare("SELECT * FROM historical_prices ORDER BY item_name ASC").all();
    res.json(benchmarks);
  });

  app.post("/api/benchmarks", (req, res) => {
    const { item_name, unit_price, vendor_name } = req.body;
    const insert = db.prepare("INSERT INTO historical_prices (item_name, unit_price, vendor_name) VALUES (?, ?, ?)");
    insert.run(item_name, unit_price, vendor_name);
    res.status(201).json({ message: "Benchmark added" });
  });

  app.get("/api/history", (req, res) => {
    const history = db.prepare("SELECT * FROM negotiation_history ORDER BY created_at DESC").all();
    res.json(history);
  });

  app.post("/api/history", (req, res) => {
    const { vendor_name, original_quote, counter_offer, final_price, status } = req.body;
    const insert = db.prepare("INSERT INTO negotiation_history (vendor_name, original_quote, counter_offer, final_price, status) VALUES (?, ?, ?, ?, ?)");
    insert.run(vendor_name, original_quote, counter_offer, final_price, status);
    res.status(201).json({ message: "History recorded" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
