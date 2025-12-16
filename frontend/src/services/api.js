import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

/**
 * Serviço para consumir a API do RaceData Backend
 */
export const raceDataAPI = {
  /**
   * Busca todos os pilotos da temporada 2025
   */
  async getDrivers() {
    try {
      const response = await api.get("/api/drivers");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar pilotos:", error);
      throw error;
    }
  },

  /**
   * Busca todas as sessões da temporada 2025
   */
  async getSessions() {
    try {
      const response = await api.get("/api/sessions");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar sessões:", error);
      throw error;
    }
  },

  /**
   * Busca telemetria de um piloto específico
   * @param {number} driverNumber - Número do piloto
   * @param {string} session - Chave da sessão ou 'latest'
   */
  async getTelemetry(driverNumber, session = "latest") {
    try {
      const response = await api.get("/api/telemetry", {
        params: {
          driver: driverNumber,
          session
        }
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar telemetria:", error);
      throw error;
    }
  },

  /**
   * Compara dados entre múltiplos pilotos
   * @param {Array<number>} driverNumbers - Array com números dos pilotos
   * @param {string} lapType - Tipo de volta ('best' ou 'all')
   */
  async compareDrivers(driverNumbers, lapType = "best") {
    try {
      const driversParam = driverNumbers.join(",");
      const response = await api.get("/api/compare", {
        params: {
          drivers: driversParam,
          lap: lapType
        }
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao comparar pilotos:", error);
      throw error;
    }
  }
};

export default raceDataAPI;

