import { useMemo } from "react";

const DriverCards = ({ driver, telemetry }) => {
  const stats = useMemo(() => {
    if (!telemetry || telemetry.length === 0) {
      return {
        maxSpeed: 0,
        avgSpeed: 0,
        maxRPM: 0,
        avgThrottle: 0
      };
    }

    const speeds = telemetry.map((t) => t.speed).filter((s) => s !== null);
    const rpms = telemetry.map((t) => t.rpm).filter((r) => r !== null);
    const throttles = telemetry
      .map((t) => t.throttle)
      .filter((t) => t !== null);

    return {
      maxSpeed: speeds.length > 0 ? Math.max(...speeds) : 0,
      avgSpeed:
        speeds.length > 0
          ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length)
          : 0,
      maxRPM: rpms.length > 0 ? Math.max(...rpms) : 0,
      avgThrottle:
        throttles.length > 0
          ? Math.round(
              (throttles.reduce((a, b) => a + b, 0) / throttles.length) * 100
            )
          : 0
    };
  }, [telemetry]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="text-slate-400 text-sm mb-2">Piloto</div>
        <div className="text-2xl font-bold text-white">{driver.name}</div>
        <div className="text-slate-500 text-sm mt-1">#{driver.driverNumber}</div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="text-slate-400 text-sm mb-2">Equipe</div>
        <div className="text-2xl font-bold text-white">{driver.team}</div>
        <div className="text-slate-500 text-sm mt-1">{driver.country}</div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="text-slate-400 text-sm mb-2">Velocidade Máxima</div>
        <div className="text-2xl font-bold text-f1-red">
          {stats.maxSpeed} <span className="text-lg">km/h</span>
        </div>
        <div className="text-slate-500 text-sm mt-1">
          Média: {stats.avgSpeed} km/h
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="text-slate-400 text-sm mb-2">RPM Máximo</div>
        <div className="text-2xl font-bold text-f1-red">
          {stats.maxRPM.toLocaleString()}
        </div>
        <div className="text-slate-500 text-sm mt-1">
          Throttle médio: {stats.avgThrottle}%
        </div>
      </div>
    </div>
  );
};

export default DriverCards;

