import React, { useState, useEffect } from 'react';
import { getCalendar } from '../api/api';
import { 
  Calendar as CalendarIcon, 
  MapPin, 
  Clock, 
  ChevronRight,
  TrendingDown,
  Activity,
  Flag
} from 'lucide-react';

import '../styles/Calendar.css';

const CalendarPage = () => {
  const [calendar, setCalendar] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getCalendar();
        setCalendar(res.data);
      } catch (err) {
        console.error("Calendar data load failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-f1-red"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header>
        <h2 className="dashboard-title">Race Calendar</h2>
        <p className="dashboard-subtitle uppercase tracking-wider italic">Official F1 2026 Event Schedule</p>
      </header>

      <div className="calendar-grid">
        {calendar.map((race, i) => (
          <div key={i} className="f1-card calendar-card group">
            <div className="calendar-card-accent"></div>
            <div className="calendar-card-content">
              <div className="calendar-card-header">
                <div>
                  <p className="calendar-round-label">ROUND {race.round}</p>
                  <h3 className="calendar-race-name">{race.name}</h3>
                </div>
                <div className={`f1-badge ${race.status === 'completed' ? 'badge-completed' : 'badge-upcoming'}`}
                     style={race.status === 'completed' ? { backgroundColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)' } : { backgroundColor: 'var(--f1-red)', color: 'white' }}>
                  {race.status}
                </div>
              </div>
              
              <div className="calendar-info-section">
                <div className="calendar-info-row">
                  <MapPin className="w-4 h-4 text-f1-red" />
                  <span className="calendar-info-text">{race.location}</span>
                </div>
                <div className="calendar-info-row">
                  <Clock className="w-4 h-4 text-f1-red" />
                  <span className="calendar-info-text" style={{ fontFamily: 'monospace' }}>{race.date}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarPage;
