import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "procurement.db");
const db = new Database(dbPath);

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

export default db;
