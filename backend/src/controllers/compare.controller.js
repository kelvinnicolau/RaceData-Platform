import f1ApiService from "../services/f1api.service.js";

/**
 * Controller para comparar dados entre pilotos
 */
export const compareDrivers = async (req, res) => {
  try {
    const { drivers, lap = "best" } = req.query;

    if (!drivers) {
      return res.status(400).json({
        success: false,
        error: "Parâmetro 'drivers' é obrigatório (ex: drivers=44,1)"
      });
    }

    const driverNumbers = drivers
      .split(",")
      .map((d) => parseInt(d.trim()))
      .filter((d) => !isNaN(d));

    if (driverNumbers.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Nenhum número de piloto válido fornecido"
      });
    }

    if (driverNumbers.length > 5) {
      return res.status(400).json({
        success: false,
        error: "Máximo de 5 pilotos por comparação"
      });
    }

    const comparison = await f1ApiService.getLaps(driverNumbers, lap);

    res.json({
      success: true,
      year: 2025,
      lapType: lap,
      drivers: driverNumbers,
      count: comparison.length,
      data: comparison
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Erro ao comparar pilotos"
    });
  }
};

