import React, { useState, useEffect } from 'react';
import { getCalendar, getDriverStandings } from '../api/api';
import { getTeamColor } from '../utils/colors';
import { 
  Trophy, 
  Timer, 
  MapPin, 
  ChevronRight,
  TrendingUp,
  Activity
} from 'lucide-react';

import '../styles/Dashboard.css';

const Dashboard = () => {
  const [calendar, setCalendar] = useState([]);
  const [nextRace, setNextRace] = useState(null);
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [calRes, standRes] = await Promise.all([
          getCalendar(),
          getDriverStandings()
        ]);
        
        const upcomingIdx = calRes.data.findIndex(r => r.status === 'upcoming');
        const upcoming = calRes.data[upcomingIdx];
        setNextRace(upcoming || calRes.data[0]);
        
        const startIdx = upcomingIdx >= 0 ? Math.max(0, upcomingIdx - 1) : 0;
        setCalendar(calRes.data.slice(startIdx, startIdx + 5));
        
        setStandings(standRes.data.slice(0, 5));
      } catch (err) {
        console.error("Dashboard data load failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const calculateDaysUntil = (dateString) => {
    if (!dateString) return "TBD";
    const raceDate = new Date(dateString);
    const today = new Date();
    const diffTime = raceDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? `In ${diffDays} Days` : "This Weekend";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-f1-red"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h2 className="dashboard-title">Dashboard</h2>
          <p className="dashboard-subtitle">F1 2026 Season Statistics & Analytics</p>
        </div>
        <div className="system-status">
          <Activity className="w-4 h-4 text-f1-red" />
          <span className="system-status-text">System Online</span>
        </div>
      </header>

      {/* Hero Stats */}
      <div className="stats-grid">
        <div className="f1-card stat-card relative overflow-hidden group">
          <div className="stat-card-icon-bg">
            <Trophy className="w-16 h-16" />
          </div>
          <p className="stat-label">Championship Leader</p>
          <h3 className="stat-value-title">{standings[0]?.name || "N/A"}</h3>
          <div className="stat-value-container">
            <span className="stat-value-large">{standings[0]?.points || 0}</span>
            <span className="stat-value-unit">Points</span>
          </div>
        </div>

        <div className="f1-card stat-card relative overflow-hidden group">
          <div className="stat-card-icon-bg">
            <Timer className="w-16 h-16" />
          </div>
          <p className="stat-label">Upcoming Grand Prix</p>
          <h3 className="stat-value-title">{nextRace?.name || "N/A"}</h3>
          <div className="stat-value-container" style={{ color: 'var(--f1-red)', gap: '0.5rem', alignItems: 'center' }}>
            <TrendingUp className="w-4 h-4" />
            <span className="stat-value-unit" style={{ color: 'var(--f1-red)', marginBottom: 0 }}>{calculateDaysUntil(nextRace?.date)}</span>
          </div>
        </div>

        <div className="f1-card stat-card relative overflow-hidden group">
          <div className="stat-card-icon-bg" style={{ opacity: 0.2, color: 'var(--f1-red)' }}>
            <MapPin className="w-16 h-16" />
          </div>
          <p className="stat-label">Track Venue</p>
          <h3 className="stat-value-title">{nextRace?.location?.split(',')[0] || "N/A"}</h3>
          <div className="stat-value-container">
            <span className="stat-value-unit">{nextRace?.location?.split(',')[1]?.trim() || ""}</span>
          </div>
        </div>
      </div>

      <div className="layout-grid">
        {/* Race Schedule */}
        <section className="section-container">
          <div className="section-header">
            <h4 className="section-title">Upcoming Calendar</h4>
          </div>
          <div className="race-list">
            {calendar.map((race, i) => (
              <div key={i} className="f1-card race-item">
                <div className="race-info">
                  <div className="race-date-box">
                    <span className="race-month">{race.date.split('-')[1]}</span>
                    <span className="race-day">{race.date.split('-')[2]}</span>
                  </div>
                  <div>
                    <p className="race-name-text">{race.name}</p>
                    <p className="race-location-text">{race.location}</p>
                  </div>
                </div>
                <div className={`f1-badge ${race.status === 'completed' ? 'badge-completed' : 'badge-upcoming'}`} 
                     style={race.status === 'completed' ? { backgroundColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)' } : { backgroundColor: 'var(--f1-red)', color: 'white' }}>
                  {race.status}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Top 5 Standings */}
        <section className="section-container">
          <div className="section-header">
            <h4 className="section-title">Standings Leaders</h4>
            <button className="full-results-btn">
              Full Results <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="f1-card overflow-hidden">
            <table className="table-container">
              <thead className="f1-table-header">
                <tr>
                  <th className="px-4 py-3">Pos</th>
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3 text-right">PTS</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((driver, i) => (
                  <tr key={i} className="f1-table-row group">
                    <td className="table-cell" style={{ fontSize: '0.875rem', fontWeight: 900, fontStyle: 'italic' }}>{driver.position}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="team-badge-line" style={{ backgroundColor: getTeamColor(driver.team) }}></div>
                        <span className="driver-name">{driver.name}</span>
                      </div>
                    </td>
                    <td className="table-cell" style={{ fontSize: '10px', fontWeight: 700, uppercase: 'true', letterSpacing: 'tight', color: getTeamColor(driver.team) }}>{driver.team}</td>
                    <td className="table-cell" style={{ fontSize: '0.875rem', fontWeight: 900, textAlign: 'right', fontStyle: 'italic' }}>{driver.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
