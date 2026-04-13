import React, { useState, useEffect } from 'react';
import { getDriverStandings } from '../api/api';
import { getTeamColor } from '../utils/colors';
import { 
  Trophy, 
  Users, 
  TrendingUp, 
  Activity,
  Award,
  ChevronRight
} from 'lucide-react';

import '../styles/Standings.css';

const Standings = () => {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStandings = async () => {
      try {
        const res = await getDriverStandings();
        setStandings(res.data);
      } catch (err) {
        console.error("Standings data load failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStandings();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-f1-red"></div>
      </div>
    );
  }

  return (
    <div className="standings-container">
      <header className="dashboard-header">
        <div>
          <h2 className="dashboard-title">Drivers Championship</h2>
          <p className="dashboard-subtitle uppercase tracking-wider italic">Official 2026 Season Standings</p>
        </div>
        <div className="flex gap-4">
          <button className="export-btn">
            Export Data
          </button>
        </div>
      </header>

      {/* Podium Highlights */}
      <div className="podium-grid">
        {/* P2 */}
        <div className="podium-card podium-card-p2 f1-card">
           <div className="podium-avatar podium-avatar-p2">
             <Award className="w-8 h-8 text-gray-400" />
           </div>
           <div>
             <p className="podium-rank-label" style={{ color: '#9ca3af' }}>P2</p>
             <h3 className="podium-name">{standings[1]?.name || "N/A"}</h3>
             <p className="podium-rank-label" style={{ color: getTeamColor(standings[1]?.team), fontSize: '9px' }}>{standings[1]?.team || "N/A"}</p>
           </div>
           <div className="podium-points" style={{ color: '#9ca3af' }}>{standings[1]?.points || 0} PTS</div>
        </div>

        {/* P1 */}
        <div className="podium-card podium-card-p1 f1-card">
           <div className="podium-avatar podium-avatar-p1">
             <Trophy className="w-10 h-10 text-white fill-current" />
           </div>
           <div>
             <p className="podium-rank-label italic" style={{ color: 'var(--f1-red)' }}>World Leader</p>
             <h3 className="podium-name podium-name-p1">{standings[0]?.name || "N/A"}</h3>
             <p className="podium-rank-label" style={{ color: getTeamColor(standings[0]?.team), letterSpacing: '0.2em' }}>{standings[0]?.team || "N/A"}</p>
           </div>
           <div className="flex items-end gap-2">
             <span className="podium-points podium-points-p1">{standings[0]?.points || 0}</span>
             <span className="stat-value-unit">POINTS</span>
           </div>
        </div>

        {/* P3 */}
        <div className="podium-card podium-card-p3 f1-card">
           <div className="podium-avatar podium-avatar-p3">
             <Award className="w-8 h-8 text-orange-600" />
           </div>
           <div>
             <p className="podium-rank-label" style={{ color: '#ea580c' }}>P3</p>
             <h3 className="podium-name">{standings[2]?.name || "N/A"}</h3>
             <p className="podium-rank-label" style={{ color: getTeamColor(standings[2]?.team), fontSize: '9px' }}>{standings[2]?.team || "N/A"}</p>
           </div>
           <div className="podium-points" style={{ color: '#ea580c' }}>{standings[2]?.points || 0} PTS</div>
        </div>
      </div>

      {/* Main Table */}
      <div className="f1-card overflow-hidden">
        <table className="table-container">
          <thead className="f1-table-header">
            <tr>
              <th className="px-6 py-4">Rank</th>
              <th className="px-6 py-4">Driver</th>
              <th className="px-6 py-4">Constructor</th>
              <th className="px-6 py-4 text-right">Points</th>
              <th className="px-6 py-4 text-center">Trend</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((driver, i) => (
              <tr key={i} className="f1-table-row group">
                <td className="table-cell" style={{ fontSize: '1.125rem', fontWeight: 900, fontStyle: 'italic', color: 'rgba(255,255,255,0.2)' }}>{i + 1}</td>
                <td className="table-cell">
                   <div className="flex items-center gap-3">
                     <div className="team-badge-line" style={{ backgroundColor: getTeamColor(driver.team) }}></div>
                     <span className="driver-name" style={{ letterSpacing: '0.05em' }}>{driver.name}</span>
                   </div>
                </td>
                <td className="table-cell" style={{ fontSize: '10px', fontWeight: 700, uppercase: 'true', letterSpacing: '0.1em', color: getTeamColor(driver.team) }}>{driver.team}</td>
                <td className="table-cell" style={{ textAlign: 'right', fontWeight: 900, fontStyle: 'italic', fontSize: '1.125rem' }}>{driver.points}</td>
                <td className="table-cell">
                   <div className="flex justify-center">
                     <TrendingUp className="w-4 h-4" style={{ color: '#22c55e', opacity: 0.4 }} />
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Standings;
