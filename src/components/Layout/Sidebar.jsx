import { useState } from 'react'

const menuSections = {
  principal: [
    { id: 'donaciones', label: 'Donaciones', icon: '📦' },
    { id: 'solicitudes', label: 'Solicitudes', icon: '📝' },
  ],
  seguimiento: [
    { id: 'urgentes', label: 'Casos Urgentes', icon: '🎯' },
    { id: 'matches', label: 'Matches', icon: '🔗' },
  ],
}

export default function Sidebar({ vistaActual, setVistaActual }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-title">Principal</div>
        <nav className="sidebar-nav">
          {menuSections.principal.map(item => (
            <button
              key={item.id}
              className={`sidebar-item ${vistaActual === item.id ? 'active' : ''}`}
              onClick={() => setVistaActual(item.id)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
      
      <div className="sidebar-section">
        <div className="sidebar-title">Seguimiento</div>
        <nav className="sidebar-nav">
          {menuSections.seguimiento.map(item => (
            <button
              key={item.id}
              className={`sidebar-item ${vistaActual === item.id ? 'active' : ''}`}
              onClick={() => setVistaActual(item.id)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  )
}