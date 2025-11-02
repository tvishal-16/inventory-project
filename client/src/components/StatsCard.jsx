import React from 'react';
export default function StatsCard({title, value, note}){
  return (
    <div className="stat-card">
      <div className="stat-value">{value}</div>
      <div className="stat-title">{title}</div>
      {note && <div className="stat-note">{note}</div>}
    </div>
  );
}
