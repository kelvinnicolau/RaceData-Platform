import f1ApiService from "../services/f1api.service.js";

/**
 * Controller para gerenciar requisições relacionadas a sessões
 */
export const getSessions = async (req, res) => {
  try {
    const sessions = await f1ApiService.getSessions2025();
    res.json({
      success: true,
      year: 2025,
      count: sessions.length,
      data: sessions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Erro ao buscar sessões"
    });
  }
};

