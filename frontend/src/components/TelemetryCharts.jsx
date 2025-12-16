import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const TelemetryCharts = ({ telemetry, driver }) => {
  // Preparar dados para os gráficos (limitar a 500 pontos para performance)
  const chartData = telemetry
    .slice(0, 500)
    .map((point, index) => ({
      index,
      time: point.date ? new Date(point.date).toLocaleTimeString() : index,
      speed: point.speed || 0,
      rpm: point.rpm || 0,
      throttle: point.throttle ? point.throttle * 100 : 0,
      brake: point.brake ? point.brake * 100 : 0
    }));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">
        Telemetria - {driver.name}
      </h2>

      {/* Gráfico: Velocidade x Tempo */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">
          Velocidade x Tempo
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="time"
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
            <Line
              type="monotone"
              dataKey="speed"
              stroke="#E10600"
              strokeWidth={2}
              name="Velocidade (km/h)"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico: RPM x Tempo */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">RPM x Tempo</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="time"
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
            <Line
              type="monotone"
              dataKey="rpm"
              stroke="#3b82f6"
              strokeWidth={2}
              name="RPM"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico: Throttle x Brake */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">
          Throttle x Brake
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="time"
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
            <Line
              type="monotone"
              dataKey="throttle"
              stroke="#10b981"
              strokeWidth={2}
              name="Throttle (%)"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="brake"
              stroke="#ef4444"
              strokeWidth={2}
              name="Brake (%)"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TelemetryCharts;

