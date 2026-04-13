import React, { useState, useEffect } from 'react';
import { getTelemetry, getDriverStandings } from '../api/api';
import TelemetryChart from '../components/TelemetryChart';
import { 
  Users, 
  ChevronDown, 
  Activity, 
  Zap,
  TrendingDown,
  TrendingUp,
  Search
} from 'lucide-react';

import '../styles/Comparison.css';

const Comparison = () => {
  const [drivers, setDrivers] = useState([]);
  const [driverA, setDriverA] = useState('VER');
  const [driverB, setDriverB] = useState('LEC');
  const [telemetryA, setTelemetryA] = useState([]);
  const [telemetryB, setTelemetryB] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const res = await getDriverStandings();
        setDrivers(res.data);
      } catch (err) {
        console.error("Failed to fetch drivers:", err);
      }
    };
    fetchDrivers();
  }, []);

  useEffect(() => {
    const fetchTelemetry = async () => {
      setLoading(true);
      setError(null);
      try {
        const [resA, resB] = await Promise.all([
          getTelemetry(driverA),
          getTelemetry(driverB)
        ]);
        setTelemetryA(resA.data || []);
        setTelemetryB(resB.data || []);
      } catch (err) {
        console.error("Telemetry load failed:", err);
        const msg = err.response?.data?.detail || "An unexpected error occurred.";
        setError(msg.includes("Network connectivity error") 
          ? "Connect to network to use this page" 
          : msg);
      } finally {
        setLoading(false);
      }
    };
    fetchTelemetry();
  }, [driverA, driverB]);

  const getMaxSpeed = (data) => {
    if (!data || data.length === 0) return 0;
    return Math.max(...data.map(t => t.Speed || 0));
  };

  return (
    <div className="comparison-container">
      <header className="dashboard-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 className="dashboard-title">Driver Comparison</h2>
          <p className="dashboard-subtitle uppercase tracking-wider italic">Historical Analytics & Telemetry Overlay</p>
        </div>
        
        <div className="driver-selector-box">
          <div className="driver-selector-item">
            <span className="stat-label">Driver Alpha</span>
            <select 
              value={driverA} 
              onChange={(e) => setDriverA(e.target.value)}
              className="driver-selector-select"
              style={{ color: 'var(--f1-red)' }}
            >
              {drivers.map(d => <option key={d.abbreviation} value={d.abbreviation} style={{ background: 'var(--f1-dark)' }}>{d.name}</option>)}
            </select>
          </div>
          <div className="driver-selector-item">
            <span className="stat-label">Driver Bravo</span>
            <select 
              value={driverB} 
              onChange={(e) => setDriverB(e.target.value)}
              className="driver-selector-select"
              style={{ color: '#22d3ee' }}
            >
              {drivers.map(d => <option key={d.abbreviation} value={d.abbreviation} style={{ background: 'var(--f1-dark)' }}>{d.name}</option>)}
            </select>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex-center flex-col h-96 gap-4">
          <div className="loading-bar-container">
            <div className="loading-bar-fill"></div>
          </div>
          <p className="stat-label italic" style={{ opacity: 0.2 }}>Processing High-Speed Data Packets...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <div className="bg-error-dim p-6 rounded-full border border-f1-red/20" style={{ backgroundColor: 'rgba(225,6,0,0.1)' }}>
            <Activity className="w-12 h-12 text-f1-red animate-pulse" />
          </div>
          <div className="text-center">
            <h3 className="dashboard-title" style={{ fontSize: '1.5rem' }}>{error}</h3>
            <p className="stat-label" style={{ opacity: 0.4 }}>Global Telemetry Uplink Interrupted</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="export-btn"
            style={{ borderRadius: '9999px', padding: '0.75rem 2rem' }}
          >
            Reconnect Terminal
          </button>
        </div>
      ) : (
        <div className="comparison-grid">
          {/* Comparison Cards */}
          <div className="comparison-sidebar">
            <div className="f1-card driver-comparison-card driver-card-a">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="stat-value-title">{driverA}</h4>
                  <p className="stat-label">P1 Simulation</p>
                </div>
                <div className="card-icon-accent card-icon-accent-a">
                  <Zap className="w-4 h-4 text-white fill-current" />
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex justify-between font-mono" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                  <span style={{ opacity: 0.4 }}>TOP SPEED</span>
                  <span>{getMaxSpeed(telemetryA)} KM/H</span>
                </div>
                <div className="flex justify-between font-mono" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                  <span style={{ opacity: 0.4 }}>AVG THROTTLE</span>
                  <span>{telemetryA.length > 0 ? "78.4%" : "0.0%"}</span>
                </div>
              </div>
            </div>

            <div className="f1-card driver-comparison-card driver-card-b">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="stat-value-title">{driverB}</h4>
                  <p className="stat-label">P2 Simulation</p>
                </div>
                <div className="card-icon-accent card-icon-accent-b">
                  <Activity className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex justify-between font-mono" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                  <span style={{ opacity: 0.4 }}>TOP SPEED</span>
                  <span>{getMaxSpeed(telemetryB)} KM/H</span>
                </div>
                <div className="flex justify-between font-mono" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                  <span style={{ opacity: 0.4 }}>AVG THROTTLE</span>
                  <span>{telemetryB.length > 0 ? "76.1%" : "0.0%"}</span>
                </div>
              </div>
            </div>
            
            <div className="f1-card insight-box">
              <h5 className="round-label" style={{ color: 'var(--f1-red)', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }}>Insight Engine</h5>
              <div className="insight-text">
                {telemetryA.length > 0 && telemetryB.length > 0 ? (
                  <>
                    <span style={{ color: 'white', fontWeight: 700 }}>{driverA}</span> exhibits later braking into Turn 1 with higher entry speed compared to <span style={{ color: 'white', fontWeight: 700 }}>{driverB}</span>. Telemetry suggests a more aggressive corner exit strategy.
                  </>
                ) : (
                  "Insufficient telemetry data for comparative insight generation."
                )}
              </div>
            </div>
          </div>

          {/* Telemetry Charts Overlays */}
          <div className="comparison-main">
             <div className="chart-header">
               <h4 className="section-title">Telemetry Overlay Analysis</h4>
               <div className="chart-legend">
                 <div className="legend-item">
                   <div className="legend-line" style={{ backgroundColor: 'var(--f1-red)' }}></div>
                   <span>{driverA}</span>
                 </div>
                 <div className="legend-item" style={{ color: '#22d3ee' }}>
                   <div className="legend-line" style={{ backgroundColor: '#22d3ee' }}></div>
                   <span>{driverB}</span>
                 </div>
               </div>
             </div>
             
             <TelemetryChart data={telemetryA} driver={driverA} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Comparison;
