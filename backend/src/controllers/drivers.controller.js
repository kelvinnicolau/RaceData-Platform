import f1ApiService from "../services/f1api.service.js";

/**
 * Controller para gerenciar requisições relacionadas a pilotos
 */
export const getDrivers = async (req, res) => {
  try {
    const drivers = await f1ApiService.getDrivers2025();
    res.json({
      success: true,
      year: 2025,
      count: drivers.length,
      data: drivers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Erro ao buscar pilotos"
    });
  }
};

