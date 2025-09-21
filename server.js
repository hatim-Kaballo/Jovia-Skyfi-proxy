import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(helmet());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("tiny"));

// CORS: allow only the domains you specify in .env (comma-separated)
const allowed = (process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowed.length === 0) return callback(null, true);
    if (allowed.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS: " + origin));
  }
}));

const SKYFI_BASE = "https://app.skyfi.com/platform-api";
const SKYFI_API_KEY = process.env.SKYFI_API_KEY;
if (!SKYFI_API_KEY) {
  console.warn("[WARN] SKYFI_API_KEY is not set. Requests will fail.");
}

async function skyfiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    "X-Skyfi-Api-Key": SKYFI_API_KEY,
    ...(options.headers || {}),
  };
  const res = await fetch(`${SKYFI_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch {}
  if (!res.ok) {
    const msg = data?.message || `SkyFi error ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// Health
app.get("/health", (req, res) => res.json({ ok: true }));

// Who am I
app.get("/api/skyfi/whoami", async (req, res) => {
  try {
    const data = await skyfiFetch("/auth/whoami", { method: "GET" });
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Ping
app.get("/api/skyfi/ping", async (req, res) => {
  try {
    const data = await skyfiFetch("/ping", { method: "GET" });
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Archives search
app.post("/api/skyfi/archives", async (req, res) => {
  try {
    const payload = req.body;
    const data = await skyfiFetch("/archives", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Order archive
app.post("/api/skyfi/order-archive", async (req, res) => {
  try {
    const payload = req.body;
    const data = await skyfiFetch("/order-archive", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    res.status(201).json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Webhook receiver
app.post("/api/skyfi/webhook", (req, res) => {
  // Optional: verify shared secret via header (implement if SkyFi provides it)
  console.log("SkyFi webhook:", JSON.stringify(req.body));
  res.status(200).send("ok");
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`JOVIA SkyFi proxy listening on :${port}`));
