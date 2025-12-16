import express from "express";
import cors from "cors";
import driversRoutes from "./routes/drivers.routes.js";
import sessionsRoutes from "./routes/sessions.routes.js";
import telemetryRoutes from "./routes/telemetry.routes.js";
import compareRoutes from "./routes/compare.routes.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "RaceData API is running" });
});

// Debug endpoint para testar a API OpenF1 diretamente
app.get("/api/debug/openf1", async (req, res) => {
  try {
    const axios = (await import("axios")).default;
    const { test = "drivers" } = req.query;
    
    const results = {};
    
    // Testa diferentes formas de buscar drivers
    try {
      results.drivers_with_year = await axios.get("https://api.openf1.org/v1/drivers", {
        params: { year: 2024 }
      }).then(r => ({ count: r.data?.length || 0, sample: r.data?.slice(0, 2) || [] }));
    } catch (e) {
      results.drivers_with_year = { error: e.message };
    }
    
    try {
      results.drivers_without_params = await axios.get("https://api.openf1.org/v1/drivers")
        .then(r => ({ count: r.data?.length || 0, sample: r.data?.slice(0, 2) || [] }));
    } catch (e) {
      results.drivers_without_params = { error: e.message };
    }
    
    // Testa buscar sessões
    try {
      results.sessions_with_year = await axios.get("https://api.openf1.org/v1/sessions", {
        params: { year: 2024 }
      }).then(r => ({ count: r.data?.length || 0, sample: r.data?.slice(0, 2) || [] }));
    } catch (e) {
      results.sessions_with_year = { error: e.message };
    }
    
    try {
      results.sessions_with_date = await axios.get("https://api.openf1.org/v1/sessions", {
        params: { date_start: "2024-01-01", date_end: "2024-12-31" }
      }).then(r => ({ count: r.data?.length || 0, sample: r.data?.slice(0, 2) || [] }));
    } catch (e) {
      results.sessions_with_date = { error: e.message };
    }
    
    // Se encontrou sessões, tenta buscar drivers através de uma sessão
    if (results.sessions_with_year?.count > 0 || results.sessions_with_date?.count > 0) {
      try {
        const sessionsData = results.sessions_with_year?.count > 0 
          ? await axios.get("https://api.openf1.org/v1/sessions", { params: { year: 2024 } })
          : await axios.get("https://api.openf1.org/v1/sessions", { params: { date_start: "2024-01-01", date_end: "2024-12-31" } });
        
        if (sessionsData.data && sessionsData.data.length > 0) {
          const sessionKey = sessionsData.data[0].session_key;
          results.drivers_with_session = await axios.get("https://api.openf1.org/v1/drivers", {
            params: { session_key: sessionKey }
          }).then(r => ({ count: r.data?.length || 0, sample: r.data?.slice(0, 2) || [], session_key: sessionKey }));
        }
      } catch (e) {
        results.drivers_with_session = { error: e.message };
      }
    }
    
    res.json({
      success: true,
      tests: results,
      message: "Teste de conexão com OpenF1 API"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Routes
app.use("/api/drivers", driversRoutes);
app.use("/api/sessions", sessionsRoutes);
app.use("/api/telemetry", telemetryRoutes);
app.use("/api/compare", compareRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: "Erro interno do servidor"
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Rota não encontrada"
  });
});

export default app;

