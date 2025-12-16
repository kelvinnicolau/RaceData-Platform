import { useState, useEffect } from "react";
import { raceDataAPI } from "../services/api";
import DriverCards from "../components/DriverCards";
import TelemetryCharts from "../components/TelemetryCharts";
import ComparisonChart from "../components/ComparisonChart";
import LoadingSpinner from "../components/LoadingSpinner";

const Dashboard = () => {
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDrivers();
  }, []);

  useEffect(() => {
    if (selectedDriver) {
      loadTelemetry(selectedDriver.driverNumber);
    }
  }, [selectedDriver]);

  const loadDrivers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await raceDataAPI.getDrivers();
      if (response.success && response.data.length > 0) {
        setDrivers(response.data);
        setSelectedDriver(response.data[0]);
      }
    } catch (err) {
      setError("Erro ao carregar pilotos. Verifique se o backend está rodando.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTelemetry = async (driverNumber) => {
    try {
      const response = await raceDataAPI.getTelemetry(driverNumber);
      if (response.success) {
        setTelemetry(response.data);
      }
    } catch (err) {
      console.error("Erro ao carregar telemetria:", err);
    }
  };

  const handleCompare = async (driverNumbers) => {
    try {
      const response = await raceDataAPI.compareDrivers(driverNumbers);
      if (response.success) {
        setComparison(response.data);
      }
    } catch (err) {
      console.error("Erro ao comparar pilotos:", err);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 text-center">
        <p className="text-red-400 text-lg">{error}</p>
        <button
          onClick={loadDrivers}
          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Seleção de Piloto */}
      <div className="bg-slate-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-white">
          Selecionar Piloto
        </h2>
        <div className="flex flex-wrap gap-2">
          {drivers.map((driver) => (
            <button
              key={driver.driverNumber}
              onClick={() => setSelectedDriver(driver)}
              className={`px-4 py-2 rounded transition-colors ${
                selectedDriver?.driverNumber === driver.driverNumber
                  ? "bg-f1-red text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {driver.name} (#{driver.driverNumber})
            </button>
          ))}
        </div>
      </div>

      {/* Cards com Estatísticas */}
      {selectedDriver && (
        <DriverCards driver={selectedDriver} telemetry={telemetry} />
      )}

      {/* Gráficos de Telemetria */}
      {selectedDriver && telemetry && (
        <TelemetryCharts telemetry={telemetry} driver={selectedDriver} />
      )}

      {/* Comparação de Pilotos */}
      <ComparisonChart
        drivers={drivers}
        onCompare={handleCompare}
        comparison={comparison}
      />
    </div>
  );
};

export default Dashboard;

