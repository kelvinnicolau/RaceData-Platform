// Este arquivo foi substituído por f1api.service.js
// Mantido apenas para referência durante a migração
// TODO: Remover após confirmação de funcionamento

import axios from "axios";

const OPENF1_BASE_URL = "https://api.openf1.org/v1";

/**
 * @deprecated Este serviço foi substituído por F1ApiService (f1api.service.js)
 * Serviço para consumir a API OpenF1
 * Normaliza e filtra dados da temporada 2024
 */
class OpenF1Service {
  constructor() {
    this.baseURL = OPENF1_BASE_URL;
    this.year = 2024;
  }

  /**
   * Busca pilotos da temporada 2024
   */
  async getDrivers2024() {
    try {
      // Estratégia 1: Busca diretamente com filtro de ano
      let response = await axios.get(`${this.baseURL}/drivers`, {
        params: { year: this.year }
      });

      // Estratégia 2: Se não retornar dados, busca através de sessões
      if (!response.data || response.data.length === 0) {
        console.log(`Nenhum piloto encontrado com year=${this.year}, tentando buscar através de sessões...`);
        
        // Busca sessões do ano (tenta múltiplas formas)
        let sessionsResponse = await axios.get(`${this.baseURL}/sessions`, {
          params: { year: this.year }
        });

        // Se não encontrar com year, tenta por intervalo de datas
        if (!sessionsResponse.data || sessionsResponse.data.length === 0) {
          sessionsResponse = await axios.get(`${this.baseURL}/sessions`, {
            params: {
              date_start: `${this.year}-01-01`,
              date_end: `${this.year}-12-31`
            }
          });
        }

        // Se encontrou sessões, busca pilotos através da primeira sessão
        if (sessionsResponse.data && sessionsResponse.data.length > 0) {
          const firstSession = sessionsResponse.data[0];
          console.log(`Buscando pilotos através da sessão ${firstSession.session_key}...`);
          response = await axios.get(`${this.baseURL}/drivers`, {
            params: { session_key: firstSession.session_key }
          });
        } else {
          // Estratégia 3: Busca todas as sessões disponíveis e filtra por ano
          console.log("Buscando todas as sessões disponíveis...");
          const allSessions = await axios.get(`${this.baseURL}/sessions`);
          
          if (allSessions.data && allSessions.data.length > 0) {
            // Filtra sessões do ano desejado
            const yearSessions = allSessions.data.filter(session => {
              if (session.date_start) {
                return session.date_start.startsWith(`${this.year}`);
              }
              return false;
            });

            if (yearSessions.length > 0) {
              console.log(`Encontradas ${yearSessions.length} sessões de ${this.year}`);
              response = await axios.get(`${this.baseURL}/drivers`, {
                params: { session_key: yearSessions[0].session_key }
              });
            } else {
              // Fallback: usa 2023 se 2024 não tiver dados
              console.log(`Nenhuma sessão de ${this.year} encontrada, tentando 2023...`);
              const sessions2023 = allSessions.data.filter(session => {
                if (session.date_start) {
                  return session.date_start.startsWith("2023");
                }
                return false;
              });

              if (sessions2023.length > 0) {
                response = await axios.get(`${this.baseURL}/drivers`, {
                  params: { session_key: sessions2023[0].session_key }
                });
                console.log("Usando dados de 2023 como fallback");
              }
            }
          }
        }
      }

      const drivers = response.data || [];
      console.log(`Encontrados ${drivers.length} pilotos`);
      return this.normalizeDrivers(drivers);
    } catch (error) {
      console.error("Erro ao buscar pilotos:", error.message);
      console.error("Detalhes do erro:", error.response?.data);
      throw new Error(`Falha ao buscar dados dos pilotos: ${error.message}`);
    }
  }

  /**
   * Busca sessões da temporada 2024
   */
  async getSessions2024() {
    try {
      // Tenta buscar com filtro de ano
      let response = await axios.get(`${this.baseURL}/sessions`, {
        params: { year: this.year }
      });

      // Se não retornar dados, tenta buscar por intervalo de datas
      if (!response.data || response.data.length === 0) {
        console.log(`Nenhuma sessão encontrada com year=${this.year}, buscando por intervalo de datas...`);
        response = await axios.get(`${this.baseURL}/sessions`, {
          params: {
            date_start: `${this.year}-01-01`,
            date_end: `${this.year}-12-31`
          }
        });
      }

      return this.normalizeSessions(response.data || []);
    } catch (error) {
      console.error("Erro ao buscar sessões:", error.message);
      throw new Error("Falha ao buscar dados das sessões");
    }
  }

  /**
   * Busca telemetria de um piloto específico
   * @param {number} driverNumber - Número do piloto
   * @param {number} sessionKey - Chave da sessão (opcional, usa 'latest' se não fornecido)
   */
  async getTelemetry(driverNumber, sessionKey = null) {
    try {
      const params = {
        driver_number: driverNumber,
        year: this.year
      };

      if (sessionKey) {
        params.session_key = sessionKey;
      }

      const response = await axios.get(`${this.baseURL}/telemetry`, {
        params
      });

      return this.normalizeTelemetry(response.data);
    } catch (error) {
      console.error("Erro ao buscar telemetria:", error.message);
      throw new Error("Falha ao buscar dados de telemetria");
    }
  }

  /**
   * Busca dados de voltas para comparação
   * @param {Array<number>} driverNumbers - Array com números dos pilotos
   * @param {string} lapType - Tipo de volta ('best' ou 'all')
   */
  async getLaps(driverNumbers, lapType = "best") {
    try {
      const lapsPromises = driverNumbers.map(async (driverNumber) => {
        const response = await axios.get(`${this.baseURL}/laps`, {
          params: {
            driver_number: driverNumber,
            year: this.year
          }
        });
        return {
          driverNumber,
          laps: response.data
        };
      });

      const results = await Promise.all(lapsPromises);
      return this.normalizeLapsComparison(results, lapType);
    } catch (error) {
      console.error("Erro ao buscar voltas:", error.message);
      throw new Error("Falha ao buscar dados de voltas");
    }
  }

  /**
   * Normaliza dados dos pilotos
   */
  normalizeDrivers(drivers) {
    return drivers.map((driver) => ({
      driverNumber: driver.driver_number,
      name: driver.name_acronym || driver.full_name || "N/A",
      fullName: driver.full_name || driver.name_acronym || "N/A",
      team: driver.team_name || "N/A",
      country: driver.country_code || "N/A"
    }));
  }

  /**
   * Normaliza dados das sessões
   */
  normalizeSessions(sessions) {
    return sessions.map((session) => ({
      sessionKey: session.session_key,
      sessionName: session.session_name,
      dateStart: session.date_start,
      dateEnd: session.date_end,
      location: session.location,
      countryName: session.country_name
    }));
  }

  /**
   * Normaliza dados de telemetria
   */
  normalizeTelemetry(telemetry) {
    return telemetry.map((point) => ({
      date: point.date,
      driverNumber: point.driver_number,
      rpm: point.rpm || null,
      speed: point.speed || null,
      throttle: point.throttle || null,
      brake: point.brake || null,
      drs: point.drs || null,
      distance: point.distance || null
    }));
  }

  /**
   * Normaliza dados de voltas para comparação
   */
  normalizeLapsComparison(results, lapType) {
    const comparison = results.map(({ driverNumber, laps }) => {
      if (!laps || laps.length === 0) {
        return {
          driverNumber,
          laps: [],
          bestLap: null
        };
      }

      const validLaps = laps.filter((lap) => lap.lap_duration);
      const bestLap = validLaps.reduce((best, lap) => {
        if (!best || lap.lap_duration < best.lap_duration) {
          return lap;
        }
        return best;
      }, null);

      return {
        driverNumber,
        laps: lapType === "best" ? (bestLap ? [bestLap] : []) : validLaps,
        bestLap: bestLap
          ? {
              lapNumber: bestLap.lap_number,
              duration: bestLap.lap_duration,
              sector1: bestLap.sector_1_session_time,
              sector2: bestLap.sector_2_session_time,
              sector3: bestLap.sector_3_session_time
            }
          : null
      };
    });

    return comparison;
  }
}

export default new OpenF1Service();

