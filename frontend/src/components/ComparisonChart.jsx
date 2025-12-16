import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const ComparisonChart = ({ drivers, onCompare, comparison }) => {
  const [selectedDrivers, setSelectedDrivers] = useState([]);

  const handleDriverToggle = (driverNumber) => {
    setSelectedDrivers((prev) => {
      if (prev.includes(driverNumber)) {
        return prev.filter((d) => d !== driverNumber);
      } else if (prev.length < 5) {
        return [...prev, driverNumber];
      }
      return prev;
    });
  };

  const handleCompareClick = () => {
    if (selectedDrivers.length >= 2) {
      onCompare(selectedDrivers);
    }
  };

  const chartData = comparison
    ? comparison.map((comp) => ({
        driver: `#${comp.driverNumber}`,
        bestLap: comp.bestLap
          ? parseFloat(comp.bestLap.duration || 0)
          : null
      }))
    : [];

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <h2 className="text-2xl font-bold mb-4 text-white">
        Comparação de Pilotos
      </h2>

      <div className="mb-6">
        <p className="text-slate-400 mb-4">
          Selecione 2 a 5 pilotos para comparar:
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {drivers.map((driver) => (
            <button
              key={driver.driverNumber}
              onClick={() => handleDriverToggle(driver.driverNumber)}
              className={`px-4 py-2 rounded transition-colors ${
                selectedDrivers.includes(driver.driverNumber)
                  ? "bg-f1-red text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {driver.name} (#{driver.driverNumber})
            </button>
          ))}
        </div>
        <button
          onClick={handleCompareClick}
          disabled={selectedDrivers.length < 2}
          className={`px-6 py-2 rounded font-semibold ${
            selectedDrivers.length >= 2
              ? "bg-f1-red hover:bg-red-700 text-white"
              : "bg-slate-600 text-slate-400 cursor-not-allowed"
          }`}
        >
          Comparar Melhor Volta
        </button>
      </div>

      {comparison && comparison.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-4 text-white">
            Comparação de Melhor Volta
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis
                dataKey="driver"
                stroke="#94a3b8"
                tick={{ fill: "#94a3b8" }}
              />
              <YAxis stroke="#94a3b8" tick={{ fill: "#94a3b8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #475569",
                  color: "#e2e8f0"
                }}
              />
              <Legend />
              <Bar
                dataKey="bestLap"
                fill="#E10600"
                name="Tempo da Melhor Volta (s)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default ComparisonChart;

