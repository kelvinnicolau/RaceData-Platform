import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import "./App.css";

function App() {
  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-3xl font-bold text-white">
            🏁 RaceData Platform
          </h1>
          <p className="text-slate-400 mt-1">
            Formula 1 Data Analysis & Visualization - Temporada 2025
          </p>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        <Dashboard />
      </main>
    </div>
  );
}

export default App;

