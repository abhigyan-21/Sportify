import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  Users,
  TrendingUp,
  Flag,
  Calendar as CalendarIcon
} from 'lucide-react';
import { getCalendar } from '../api/api';

import '../styles/Sidebar.css';

const SidebarItem = ({ to, icon: Icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `sidebar-item ${isActive ? 'active' : 'inactive'}`}
  >
    <Icon className="sidebar-item-icon" />
    <span className="font-medium">{label}</span>
  </NavLink>
);

const Sidebar = () => {
  const [nextRace, setNextRace] = useState(null);

  useEffect(() => {
    const fetchNextRace = async () => {
      try {
        const res = await getCalendar();
        const upcomingIdx = res.data.findIndex(r => r.status === 'upcoming');
        setNextRace(upcomingIdx >= 0 ? res.data[upcomingIdx] : res.data[0]);
      } catch (err) {
        console.error("Failed to load next race for sidebar:", err);
      }
    };
    fetchNextRace();
  }, []);

  const formatRaceWeekend = (dateString) => {
    if (!dateString) return '';
    const raceDate = new Date(dateString);
    const startDate = new Date(raceDate);
    startDate.setDate(startDate.getDate() - 2);

    const startDay = startDate.getDate();
    const endDay = raceDate.getDate();
    const month = raceDate.toLocaleDateString('en-GB', { month: 'short' });
    const year = raceDate.getFullYear();

    return `${startDay} - ${endDay} ${month} ${year}`;
  };

  return (
    <aside className="sidebar-container">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          F1
        </div>
        <h1 className="sidebar-logo-text">
          Analytics
        </h1>
      </div>

      <nav className="sidebar-nav">
        <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
        <SidebarItem to="/live" icon={Activity} label="Live Race" />
        <SidebarItem to="/standings" icon={Users} label="Standings" />
        <SidebarItem to="/comparison" icon={TrendingUp} label="Comparison" />
        <SidebarItem to="/calendar" icon={CalendarIcon} label="Calendar" />
      </nav>

      <div className="sidebar-footer">
        <div className="next-gp-card">
          <div className="next-gp-header">
            <Flag className="w-4 h-4 fill-current" />
            <span className="next-gp-label">Next GP</span>
          </div>
          {nextRace ? (
            <>
              <p className="next-gp-name" title={nextRace.name}>{nextRace.name}</p>
              <p className="next-gp-date">{formatRaceWeekend(nextRace.date)}</p>
            </>
          ) : (
            <p className="next-gp-name" style={{ opacity: 0.4 }}>Loading...</p>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
