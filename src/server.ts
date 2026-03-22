// backend/src/server.ts

import express from "express";
import cors from "cors";
import { procesarYEmpaquetarMia } from "./dev/procesar-y-empaquetar-mia.js";

const app = express();

/* -------------------------------------------------------------
   ⭐ PRE-FLIGHT GLOBAL — Railway-safe
   Responde TODOS los OPTIONS ANTES de cualquier middleware
------------------------------------------------------------- */
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    return res.sendStatus(200);
  }
  next();
});

/* -------------------------------------------------------------
   ⭐ CORS SOBERANO
------------------------------------------------------------- */
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

/* -------------------------------------------------------------
   ⭐ JSON (solo para /mia base64)
------------------------------------------------------------- */
app.use(express.json({ limit: "50mb" }));

/* -------------------------------------------------------------
   ⭐ ENDPOINT BINARIO PURO — /mia-binary
------------------------------------------------------------- */
app.use(
  "/mia-binary",
  express.raw({ type: "application/octet-stream", limit: "200mb" })
);

app.post("/mia-binary", async (req, res) => {
  try {
    const body = req.body;

    if (!body || (Buffer.isBuffer(body) && body.length === 0)) {
      return res.status(400).json({ error: "Body binario vacío" });
    }

    const buffer = new Uint8Array(body);
    console.log("📥 /mia-binary recibido bytes:", buffer.length);

    const mia = await procesarYEmpaquetarMia(buffer);

    return res.json(mia);

  } catch (err) {
    console.error("❌ Error en /mia-binary:", err);
    return res.status(500).json({ error: "Error interno en backend" });
  }
});

/* -------------------------------------------------------------
   ⭐ ENDPOINT BASE64 — /mia
------------------------------------------------------------- */
app.post("/mia", async (req, res) => {
  try {
    const { midiBase64 } = req.body;
    if (!midiBase64)
      return res.status(400).json({ error: "midiBase64 requerido" });

    const buffer = Uint8Array.from(Buffer.from(midiBase64, "base64"));
    console.log("📥 /mia (base64) recibido bytes:", buffer.length);

    const mia = await procesarYEmpaquetarMia(buffer);

    return res.json(mia);

  } catch (err) {
    console.error("❌ Error en /mia:", err);
    return res.status(500).json({ error: "Error interno en backend" });
  }
});

/* -------------------------------------------------------------
   ⭐ INICIO DEL SERVIDOR
------------------------------------------------------------- */
const PORT = Number(process.env.PORT ?? 3000);
app.listen(PORT, () => {
  console.log(`🚀 Backend constitucional escuchando en http://localhost:${PORT}`);
});