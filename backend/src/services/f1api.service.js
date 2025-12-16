import { F1Api } from "@f1api/sdk";

/**
 * Serviço para consumir a F1 API (f1api.dev)
 * API gratuita e open source que fornece dados sobre Fórmula 1
 * Documentação: https://f1api.dev
 */
class F1ApiService {
  constructor() {
    this.api = new F1Api();
    this.year = 2025;
  }

  /**
   * Busca pilotos da temporada 2025
   */
  async getDrivers2025() {
    try {
      // Tenta buscar pilotos da temporada 2025 usando getDriversByYear
      let response;
      try {
        response = await this.api.getDriversByYear({ year: this.year });
      } catch (error) {
        // Se falhar, busca pilotos atuais
        console.log("Tentando buscar pilotos atuais...");
        try {
          response = await this.api.getCurrentDrivers();
        } catch (e) {
          // Se ainda falhar, busca todos os pilotos
          console.log("Tentando buscar todos os pilotos...");
          response = await this.api.getDrivers();
        }
      }
      
      // A API retorna um objeto com propriedade 'drivers'
      const drivers = response?.drivers || [];
      
      if (drivers.length === 0) {
        console.log("Nenhum piloto encontrado, tentando buscar pilotos atuais...");
        try {
          const currentResponse = await this.api.getCurrentDrivers();
          return this.normalizeDrivers(currentResponse?.drivers || []);
        } catch (error) {
          console.log("Tentando buscar todos os pilotos...");
          const allResponse = await this.api.getDrivers();
          return this.normalizeDrivers(allResponse?.drivers || []);
        }
      }

      console.log(`Encontrados ${drivers.length} pilotos`);
      return this.normalizeDrivers(drivers);
    } catch (error) {
      console.error("Erro ao buscar pilotos:", error.message);
      console.error("Stack:", error.stack);
      throw new Error(`Falha ao buscar dados dos pilotos: ${error.message}`);
    }
  }

  /**
   * Busca sessões/corridas da temporada 2025
   */
  async getSessions2025() {
    try {
      // Busca as corridas da temporada usando getRacesByYear
      let response;
      try {
        response = await this.api.getRacesByYear({ year: this.year });
      } catch (error) {
        // Se falhar, busca corridas atuais
        console.log("Tentando buscar corridas atuais...");
        try {
          response = await this.api.getCurrentRaces();
        } catch (e) {
          throw new Error(`Falha ao buscar dados das sessões: ${error.message}`);
        }
      }
      
      // A API retorna um objeto com propriedade 'races'
      const races = response?.races || [];
      
      return this.normalizeSessions(races);
    } catch (error) {
      console.error("Erro ao buscar sessões:", error.message);
      throw new Error(`Falha ao buscar dados das sessões: ${error.message}`);
    }
  }

  /**
   * Busca telemetria/dados do carro de um piloto específico
   * Nota: A F1 API pode não ter telemetria em tempo real gratuita
   * Este método busca dados disponíveis sobre o piloto
   */
  async getTelemetry(driverNumber, sessionKey = null) {
    try {
      // A F1 API não tem um método direto para buscar resultados por piloto
      // Vamos buscar resultados da última corrida ou usar dados do piloto atual
      let results = [];
      
      try {
        // Busca dados do piloto atual que incluem resultados
        const driverData = await this.api.getCurrentDriver({ id: driverNumber.toString() });
        if (driverData?.results) {
          results = driverData.results;
        }
      } catch (error) {
        console.log(`Não foi possível buscar resultados do piloto ${driverNumber}, retornando array vazio`);
        return [];
      }

      // Transforma resultados em formato de telemetria básica
      return this.normalizeTelemetry(results, driverNumber);
    } catch (error) {
      console.error("Erro ao buscar telemetria:", error.message);
      console.error("Stack:", error.stack);
      // Retorna array vazio em vez de lançar erro
      return [];
    }
  }

  /**
   * Busca dados de voltas para comparação
   * @param {Array<number>} driverNumbers - Array com números dos pilotos
   * @param {string} lapType - Tipo de volta ('best' ou 'all')
   */
  async getLaps(driverNumbers, lapType = "best") {
    try {
      // Primeiro, busca as corridas da temporada para ter os rounds
      let racesResponse;
      try {
        racesResponse = await this.api.getRacesByYear({ year: this.year });
      } catch (error) {
        racesResponse = await this.api.getCurrentRaces();
      }
      
      const races = racesResponse?.races || [];
      if (races.length === 0) {
        return driverNumbers.map(driverNumber => ({
          driverNumber,
          laps: [],
          bestLap: null
        }));
      }

      // Busca resultados de qualificação e corrida para cada piloto
      const lapsPromises = driverNumbers.map(async (driverNumber) => {
        try {
          const laps = [];
          
          // Para cada corrida, busca resultados de qualificação e corrida
          for (const race of races.slice(0, 3)) { // Limita a 3 corridas para performance
            try {
              // Busca qualificação
              const qualyResponse = await this.api.getQualyResults({ 
                year: this.year,
                round: race.round 
              });
              
              if (qualyResponse?.races?.qualyResults) {
                const qualyResult = qualyResponse.races.qualyResults.find(
                  q => q.driver?.number === driverNumber
                );
                
                if (qualyResult) {
                  laps.push({
                    lap_number: race.round,
                    lap_duration: this.parseTimeToSeconds(qualyResult.q3 || qualyResult.q2 || qualyResult.q1),
                    sector_1_session_time: this.parseTimeToSeconds(qualyResult.q1),
                    sector_2_session_time: qualyResult.q2 ? this.parseTimeToSeconds(qualyResult.q2) - this.parseTimeToSeconds(qualyResult.q1) : null,
                    sector_3_session_time: qualyResult.q3 ? this.parseTimeToSeconds(qualyResult.q3) - this.parseTimeToSeconds(qualyResult.q2) : null,
                    type: "qualifying"
                  });
                }
              }
              
              // Busca resultados da corrida
              const raceResponse = await this.api.getRaceResults({ 
                year: this.year,
                round: race.round 
              });
              
              if (raceResponse?.races?.results) {
                const raceResult = raceResponse.races.results.find(
                  r => r.driver?.number === driverNumber
                );
                
                if (raceResult?.fastLap) {
                  laps.push({
                    lap_number: race.round,
                    lap_duration: this.parseTimeToSeconds(raceResult.fastLap),
                    type: "race"
                  });
                }
              }
            } catch (error) {
              // Continua para a próxima corrida se houver erro
              console.log(`Erro ao buscar dados da corrida ${race.round} para piloto ${driverNumber}`);
            }
          }
          
          return {
            driverNumber,
            laps
          };
        } catch (error) {
          console.error(`Erro ao buscar voltas do piloto ${driverNumber}:`, error.message);
          return {
            driverNumber,
            laps: []
          };
        }
      });

      const results = await Promise.all(lapsPromises);
      return this.normalizeLapsComparison(results, lapType);
    } catch (error) {
      console.error("Erro ao buscar voltas:", error.message);
      throw new Error(`Falha ao buscar dados de voltas: ${error.message}`);
    }
  }

  /**
   * Converte tempo no formato "1:23.456" para segundos
   */
  parseTimeToSeconds(timeString) {
    if (!timeString) return null;
    const parts = timeString.split(":");
    if (parts.length === 2) {
      const minutes = parseInt(parts[0]);
      const seconds = parseFloat(parts[1]);
      return minutes * 60 + seconds;
    }
    return parseFloat(timeString);
  }

  /**
   * Combina dados de qualificação e corrida para criar dados de voltas
   */
  combineLapData(qualifying, results) {
    const laps = [];

    // Adiciona voltas de qualificação
    if (qualifying && Array.isArray(qualifying)) {
      qualifying.forEach((q, index) => {
        if (q.q1 || q.q2 || q.q3) {
          laps.push({
            lap_number: index + 1,
            lap_duration: q.q3 || q.q2 || q.q1,
            sector_1_session_time: q.q1,
            sector_2_session_time: q.q2 ? q.q2 - q.q1 : null,
            sector_3_session_time: q.q3 ? q.q3 - q.q2 : null,
            type: "qualifying"
          });
        }
      });
    }

    // Adiciona dados de corrida (usa tempo total como referência)
    if (results && Array.isArray(results)) {
      results.forEach((result, index) => {
        if (result.time || result.fastestLap) {
          laps.push({
            lap_number: laps.length + 1,
            lap_duration: result.fastestLap?.time || result.time?.millis / 1000,
            type: "race"
          });
        }
      });
    }

    return laps;
  }

  /**
   * Normaliza dados dos pilotos
   */
  normalizeDrivers(drivers) {
    return drivers.map((driver) => ({
      driverNumber: driver.number || null,
      name: driver.shortName || driver.name?.split(" ").map(n => n[0]).join("") || "N/A",
      fullName: `${driver.name} ${driver.surname}` || "N/A",
      team: "N/A", // A API não retorna equipe diretamente nos drivers
      country: driver.nationality || "N/A",
      dateOfBirth: driver.birthday || null,
      permanentNumber: driver.number || null
    })).filter(driver => driver.driverNumber !== null);
  }

  /**
   * Normaliza dados das sessões/corridas
   */
  normalizeSessions(sessions) {
    return sessions.map((race) => ({
      sessionKey: race.raceId || race.round?.toString() || null,
      sessionName: race.raceName || "N/A",
      dateStart: race.schedule?.race?.date || null,
      dateEnd: race.schedule?.race?.time || null,
      location: race.circuit?.city || "N/A",
      countryName: race.circuit?.country || "N/A",
      circuitName: race.circuit?.circuitName || "N/A",
      round: race.round || null,
      season: this.year
    }));
  }

  /**
   * Normaliza dados de telemetria
   */
  normalizeTelemetry(results, driverNumber) {
    // Como a API pode não ter telemetria em tempo real,
    // transformamos resultados de corrida em pontos de dados simulados
    const telemetry = [];

    if (results && Array.isArray(results)) {
      results.forEach((result, index) => {
        // Cria pontos de telemetria baseados nos resultados
        telemetry.push({
          date: result.race?.date || new Date().toISOString(),
          driverNumber: driverNumber,
          position: result.result?.finishingPosition || index + 1,
          points: result.result?.pointsObtained || 0,
          fastestLap: null, // A API não fornece isso diretamente aqui
          status: result.result?.retired ? "Retired" : "Finished"
        });
      });
    }

    return telemetry;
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

export default new F1ApiService();

