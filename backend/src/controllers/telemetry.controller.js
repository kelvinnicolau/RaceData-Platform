import f1ApiService from "../services/f1api.service.js";

/**
 * Controller para gerenciar requisições de telemetria
 */
export const getTelemetry = async (req, res) => {
  try {
    const { driver, session } = req.query;

    if (!driver) {
      return res.status(400).json({
        success: false,
        error: "Parâmetro 'driver' é obrigatório"
      });
    }

    const driverNumber = parseInt(driver);
    if (isNaN(driverNumber)) {
      return res.status(400).json({
        success: false,
        error: "Parâmetro 'driver' deve ser um número válido"
      });
    }

    const sessionKey = session === "latest" ? null : session || null;
    const telemetry = await f1ApiService.getTelemetry(driverNumber, sessionKey);

    res.json({
      success: true,
      driver: driverNumber,
      session: sessionKey || "latest",
      count: telemetry.length,
      data: telemetry
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Erro ao buscar telemetria"
    });
  }
};

