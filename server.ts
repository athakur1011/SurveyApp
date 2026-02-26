import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("survey.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    config TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    tenant_id TEXT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT,
    FOREIGN KEY(tenant_id) REFERENCES tenants(id)
  );

  CREATE TABLE IF NOT EXISTS surveys (
    id TEXT PRIMARY KEY,
    tenant_id TEXT,
    title TEXT,
    description TEXT,
    status TEXT DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(tenant_id) REFERENCES tenants(id)
  );

  CREATE TABLE IF NOT EXISTS form_schemas (
    id TEXT PRIMARY KEY,
    survey_id TEXT,
    version INTEGER,
    schema TEXT,
    is_published BOOLEAN DEFAULT 0,
    FOREIGN KEY(survey_id) REFERENCES surveys(id)
  );

  CREATE TABLE IF NOT EXISTS assignments (
    id TEXT PRIMARY KEY,
    survey_id TEXT,
    user_id TEXT,
    status TEXT DEFAULT 'pending',
    FOREIGN KEY(survey_id) REFERENCES surveys(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS responses (
    id TEXT PRIMARY KEY,
    survey_id TEXT,
    user_id TEXT,
    collector_id TEXT,
    data TEXT,
    synced_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(survey_id) REFERENCES surveys(id)
  );

  CREATE TABLE IF NOT EXISTS collectors (
    id TEXT PRIMARY KEY,
    survey_id TEXT,
    type TEXT, -- 'link', 'email', 'sms', 'qr'
    config TEXT,
    FOREIGN KEY(survey_id) REFERENCES surveys(id)
  );
`);

// Seed default tenant and user if empty
const tenantCount = db.prepare("SELECT count(*) as count FROM tenants").get() as { count: number };
if (tenantCount.count === 0) {
  const tenantId = "default-tenant";
  db.prepare("INSERT INTO tenants (id, name, config) VALUES (?, ?, ?)").run(
    tenantId,
    "Ministry of Tribal Affairs",
    JSON.stringify({ primaryColor: "#059669" })
  );
  db.prepare("INSERT INTO users (id, tenant_id, email, password, role) VALUES (?, ?, ?, ?, ?)").run(
    "admin-1",
    tenantId,
    "admin@mota.gov.in",
    "password123",
    "tenant_admin"
  );
  db.prepare("INSERT INTO users (id, tenant_id, email, password, role) VALUES (?, ?, ?, ?, ?)").run(
    "surveyor-1",
    tenantId,
    "surveyor@mota.gov.in",
    "password123",
    "surveyor"
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password) as any;
    if (user) {
      res.json({ success: true, user: { id: user.id, email: user.email, role: user.role, tenantId: user.tenant_id } });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.get("/api/surveys", (req, res) => {
    const tenantId = req.query.tenantId;
    const surveys = db.prepare("SELECT * FROM surveys WHERE tenant_id = ?").all(tenantId);
    res.json(surveys);
  });

  app.get("/api/surveys/:tenantId/surveys", (req, res) => {
    const surveys = db.prepare("SELECT * FROM surveys WHERE tenant_id = ?").all(req.params.tenantId);
    res.json(surveys);
  });

  app.post("/api/surveys", (req, res) => {
    const { id, tenantId, title, description } = req.body;
    db.prepare("INSERT INTO surveys (id, tenant_id, title, description) VALUES (?, ?, ?, ?)").run(id, tenantId, title, description);
    res.json({ success: true });
  });

  app.get("/api/surveys/:id/form", (req, res) => {
    const form = db.prepare("SELECT * FROM form_schemas WHERE survey_id = ? ORDER BY version DESC LIMIT 1").get(req.params.id) as any;
    res.json(form || { schema: "[]" });
  });

  app.post("/api/surveys/:id/form", (req, res) => {
    const { schema, version } = req.body;
    db.prepare("INSERT INTO form_schemas (id, survey_id, version, schema) VALUES (?, ?, ?, ?)").run(
      `${req.params.id}-v${version}`,
      req.params.id,
      version,
      schema
    );
    res.json({ success: true });
  });

  app.get("/api/assignments", (req, res) => {
    const userId = req.query.userId;
    const assignments = db.prepare(`
      SELECT a.*, s.title, s.description 
      FROM assignments a 
      JOIN surveys s ON a.survey_id = s.id 
      WHERE a.user_id = ?
    `).all(userId);
    res.json(assignments);
  });

  app.post("/api/sync/push", (req, res) => {
    const { responses } = req.body;
    const stmt = db.prepare("INSERT INTO responses (id, survey_id, user_id, data) VALUES (?, ?, ?, ?)");
    const transaction = db.transaction((items) => {
      for (const item of items) {
        stmt.run(item.id, item.surveyId, item.userId, JSON.stringify(item.data));
      }
    });
    transaction(responses);
    res.json({ success: true });
  });

  app.get("/api/responses/:surveyId", (req, res) => {
    const responses = db.prepare("SELECT * FROM responses WHERE survey_id = ?").all(req.params.surveyId);
    res.json(responses);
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
