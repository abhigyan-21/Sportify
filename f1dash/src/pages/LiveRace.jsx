import React, { useState, useEffect } from 'react';
import { getLiveSimulation } from '../api/api';
import { getTeamColor } from '../utils/colors';
import { 
  Flag, 
  Map, 
  Clock, 
  MessageSquare, 
  TrendingUp, 
  Activity,
  AlertTriangle,
  Radio
} from 'lucide-react';

import '../styles/LiveRace.css';

const LiveRace = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getLiveSimulation();
        setData(res.data);
        setError(null);
      } catch (err) {
        console.error("Live simulation failed:", err);
        setError("Failed to load live data. Make sure backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex-center h-[80vh] flex-col gap-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-f1-red"></div>
          <Activity className="absolute-center w-6 h-6 text-f1-red animate-pulse" />
        </div>
        <p className="font-black italic uppercase tracking-tighter opacity-40">Initializing Telemetry Stream...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-error-dim border-error rounded-xl flex-col items-center gap-4 flex-center" style={{ backgroundColor: 'rgba(225,6,0,0.1)', border: '1px solid rgba(225,6,0,0.2)' }}>
        <AlertTriangle className="w-12 h-12 text-f1-red" />
        <h3 className="dashboard-title" style={{ fontSize: '1.25rem' }}>Telemetry Error</h3>
        <p className="opacity-60 text-center">{error}</p>
        <button onClick={() => window.location.reload()} className="telemetry-btn" style={{ width: 'auto', padding: '0.5rem 1.5rem', background: 'var(--f1-red)', opacity: 1 }}>
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="live-race-container">
      <header className="live-race-header">
        <div>
          <div className="live-badge-container">
            <Radio className="w-4 h-4 animate-pulse" />
            <span className="live-badge-text">Live Tracking</span>
          </div>
          <h2 className="dashboard-title">{data.event}</h2>
          <p className="dashboard-subtitle uppercase tracking-wider italic">{data.session}</p>
        </div>
        
        <div className="flex gap-4">
          <div className="f1-card track-status-box">
            <span className="stat-label mb-1">Track Status</span>
            <div className="flex items-center gap-2">
              <div className="track-status-indicator"></div>
              <span className="race-name-text" style={{ fontSize: '0.75rem' }}>Green Flag</span>
            </div>
          </div>
          <div className="f1-card track-status-box" style={{ minWidth: '120px' }}>
            <span className="stat-label mb-1">Leader</span>
            <span className="race-name-text" style={{ fontSize: '0.75rem', color: 'var(--f1-red)' }}>{data.results[0]?.driver.split(' ').pop()}</span>
          </div>
        </div>
      </header>

      <div className="timing-grid">
        {/* Main Timing Table */}
        <div className="timing-table-wrapper space-y-4">
          <div className="section-header">
            <Clock className="w-5 h-5 text-f1-red" />
            <h4 className="section-title">Lap Timing & Intervals</h4>
          </div>
          <div className="f1-card overflow-x-auto">
            <table className="table-container whitespace-nowrap">
              <thead className="f1-table-header">
                <tr>
                  <th className="px-4 py-3 w-12">Pos</th>
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Grid</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((row, i) => (
                  <tr key={i} className="f1-table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <span className="race-day">{row.pos}</span>
                        {i < 3 && <div className="track-status-indicator" style={{ width: '4px', height: '4px', backgroundColor: i === 0 ? '#fbbf24' : i === 1 ? '#d1d5db' : '#ea580c', boxShadow: 'none' }}></div>}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="driver-timing-cell">
                        <span className="driver-name">{row.driver}</span>
                        <div className="driver-progress-bg">
                          <div className="driver-progress-bar" style={{ width: `${Math.random() * 60 + 40}%`, backgroundColor: getTeamColor(row.team) }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell" style={{ fontSize: '10px', fontWeight: 700, uppercase: 'true', color: getTeamColor(row.team) }}>{row.team}</td>
                    <td className="table-cell" style={{ fontSize: '0.75rem', fontFamily: 'monospace', opacity: 0.4 }}>{row.grid}</td>
                    <td className="table-cell">
                      <span className={`status-badge ${row.status === 'Finished' ? 'status-finished' : 'status-retired'}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="table-cell" style={{ textAlign: 'right', fontWeight: 900, fontStyle: 'italic' }}>{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side Panel: Race Control & Track Map */}
        <div className="flex flex-col gap-6">
          <section className="section-container">
            <div className="section-header">
              <MessageSquare className="w-5 h-5 text-f1-red" />
              <h4 className="section-title">Race Control</h4>
            </div>
            <div className="f1-card race-control-container">
              {data.messages.length > 0 ? data.messages.map((msg, i) => (
                <div key={i} className="race-control-message" style={{ animationDelay: `${i * 100}ms` }}>
                  <span className="race-control-timestamp">[{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]</span>
                  <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.4 }}>{msg}</p>
                </div>
              )) : (
                <div className="flex-center flex-col py-8 opacity-20">
                  <Activity className="w-8 h-8 mb-2" />
                  <p className="stat-label">No active messages</p>
                </div>
              )}
            </div>
          </section>

          <section className="section-container">
            <div className="section-header">
              <Map className="w-5 h-5 text-f1-red" />
              <h4 className="section-title">Detailed Analytics</h4>
            </div>
            <div className="f1-card analytics-card">
              <div className="flex flex-col gap-4">
                <div className="analytic-row">
                  <span className="analytic-label">Fastest Lap</span>
                  <span className="analytic-value" style={{ color: 'var(--f1-red)' }}>1:34.567</span>
                </div>
                <div className="progress-thin">
                  <div className="progress-fill-red" style={{ width: '75%' }}></div>
                </div>
                <div className="analytic-row">
                  <span className="analytic-label">Sector 1 (Purple)</span>
                  <span className="analytic-value" style={{ color: '#a855f7' }}>28.4 sec</span>
                </div>
                <div className="analytic-row">
                  <span className="analytic-label">Sector 2</span>
                  <span className="analytic-value">41.2 sec</span>
                </div>
                <div className="analytic-row">
                  <span className="analytic-label">Sector 3</span>
                  <span className="analytic-value">24.9 sec</span>
                </div>
              </div>
              <button className="telemetry-btn">
                Telemetry Overlay →
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default LiveRace;
