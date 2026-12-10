import React from 'react';
import { Icon } from '../icons';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'overview' },
  { id: 'copilot', label: 'Executive copilot', icon: 'copilot' },
  { id: 'alerts', label: 'Alerts', icon: 'bell' },
  { id: 'twin', label: 'Digital twin', icon: 'twin' },
  { id: 'erp', label: 'ERP & CRM DB', icon: 'overview' },
  { id: 'history', label: 'Reports & history', icon: 'history' },
];

export default function Layout({ currentPage, onNavigate, children, breadcrumb }) {
  const {
    appMode, setAppMode,
    activeRole, setActiveRole, currentRole, ROLES,
    showRolePicker, setShowRolePicker,
    wsConnected,
    liveAlertCount,
  } = useApp();

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-brand">EFDMF</div>
          <div className="logo-sub">Executive Workspace</div>
        </div>

        {/* Dual-Mode Toggle */}
        <div style={{ padding: '12px 16px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: 10, color: 'rgba(245,245,239,0.5)', marginBottom: 6, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Work Mode</div>
          <div style={{ display: 'flex', gap: 4, background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: 3 }}>
            <button
              onClick={() => { setAppMode('decision'); onNavigate('overview'); }}
              style={{
                flex: 1, padding: '6px 4px', borderRadius: 6, border: 'none', cursor: 'pointer',
                background: appMode === 'decision' ? '#2d6a4f' : 'transparent',
                color: appMode === 'decision' ? '#fff' : 'rgba(245,245,239,0.65)',
                fontSize: 10, fontWeight: 600, transition: 'all 0.2s',
              }}
            >
              Decision Hub
            </button>
            <button
              onClick={() => { setAppMode('chat'); onNavigate('chat'); }}
              style={{
                flex: 1, padding: '6px 4px', borderRadius: 6, border: 'none', cursor: 'pointer',
                background: appMode === 'chat' ? '#2d6a4f' : 'transparent',
                color: appMode === 'chat' ? '#fff' : 'rgba(245,245,239,0.65)',
                fontSize: 10, fontWeight: 600, transition: 'all 0.2s',
              }}
            >
              Personal Chat
            </button>
          </div>
        </div>

        {/* C-Suite Role Selector */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'relative' }}>
          <div style={{ fontSize: 10, color: 'rgba(245,245,239,0.5)', marginBottom: 6, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>C-Suite Role</div>
          <div
            onClick={() => setShowRolePicker(!showRolePicker)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
              background: 'rgba(0,0,0,0.18)', borderRadius: 8, padding: '8px 10px',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <span style={{ fontSize: 16 }}>{currentRole?.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#f5f5ef', fontWeight: 600, fontSize: 11 }}>{currentRole?.id}</div>
              <div style={{ color: 'rgba(245,245,239,0.55)', fontSize: 9 }}>{currentRole?.name}</div>
            </div>
            <span style={{ color: 'rgba(245,245,239,0.5)', fontSize: 10 }}>▾</span>
          </div>

          {showRolePicker && (
            <div style={{
              position: 'absolute', left: 10, right: 10, zIndex: 1000, background: '#1a2e25',
              border: '1px solid rgba(255,255,255,0.16)', borderRadius: 10,
              marginTop: 4, padding: 6, boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
            }}>
              {ROLES.map((r) => (
                <div
                  key={r.id}
                  onClick={() => { setActiveRole(r.id); setShowRolePicker(false); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px',
                    borderRadius: 7, cursor: 'pointer',
                    background: activeRole === r.id ? 'rgba(45,106,79,0.5)' : 'transparent',
                  }}
                >
                  <span style={{ fontSize: 14 }}>{r.icon}</span>
                  <div>
                    <div style={{ color: '#f5f5ef', fontWeight: 600, fontSize: 11 }}>{r.id}</div>
                    <div style={{ color: 'rgba(245,245,239,0.5)', fontSize: 9 }}>{r.name}</div>
                  </div>
                  {activeRole === r.id && <span style={{ marginLeft: 'auto', color: '#86efac' }}>✓</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Items */}
        {appMode === 'decision' ? (
          <div className="sidebar-section">
            <div className="sidebar-section-label">Decision Platform</div>
            <ul className="sidebar-nav">
              {NAV_ITEMS.map(item => (
                <li key={item.id}>
                  <div
                    className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                    onClick={() => onNavigate(item.id)}
                  >
                    <Icon name={item.icon} size={15} />
                    <span>{item.label}</span>
                    {item.id === 'alerts' && liveAlertCount > 0 && (
                      <span className="nav-badge">{liveAlertCount}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="sidebar-section">
            <div className="sidebar-section-label">Private Workspace</div>
            <ul className="sidebar-nav">
              <li>
                <div
                  className={`nav-item ${currentPage === 'chat' ? 'active' : ''}`}
                  onClick={() => onNavigate('chat')}
                >
                  <span style={{ fontSize: 14 }}>💬</span>
                  <span>Personal chat</span>
                </div>
              </li>
              <li>
                <div
                  className={`nav-item ${currentPage === 'chat-history' ? 'active' : ''}`}
                  onClick={() => onNavigate('chat-history')}
                >
                  <Icon name="history" size={15} />
                  <span>Chat notes &amp; log</span>
                </div>
              </li>
            </ul>
          </div>
        )}

        <div className="sidebar-footer">
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10,
            fontSize: 10, color: wsConnected ? '#86efac' : 'rgba(245,245,239,0.45)',
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: wsConnected ? '#22c55e' : '#6b7280',
              boxShadow: wsConnected ? '0 0 6px #22c55e' : 'none',
            }} />
            {wsConnected ? 'WebSocket live sync active' : 'Connecting real-time feed...'}
          </div>
          <div className="sidebar-tagline">
            <strong>Your decisions. Your control.</strong>
            Every recommendation is evidence-backed. Nothing runs without your approval.
          </div>
          <div className="sidebar-help" onClick={() => onNavigate('help')}>
            <Icon name="help" size={14} />
            <span>Help &amp; support</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <header className="topbar">
          <span className="topbar-brand">FinanceOS</span>
          <span className="topbar-sep">/</span>
          <span className="topbar-page">{breadcrumb || 'Executive workspace'}</span>
          <div className="topbar-right">
            <div style={{
              padding: '4px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700,
              background: appMode === 'chat' ? 'rgba(45,106,79,0.12)' : 'rgba(26,46,37,0.08)',
              color: appMode === 'chat' ? '#2d6a4f' : '#1a2e25',
              border: `1px solid ${appMode === 'chat' ? 'rgba(45,106,79,0.3)' : 'rgba(26,46,37,0.18)'}`,
              letterSpacing: '0.06em', textTransform: 'uppercase',
            }}>
              {appMode === 'chat' ? '🔒 Personal Chat (Private)' : '🏛 Decision Platform (Shared)'}
            </div>
            <div className="data-status">
              <span className="dot" />
              ERP/CRM live
            </div>
            <button className="notif-btn" onClick={() => onNavigate('alerts')}>
              <Icon name="bell" size={18} />
              {liveAlertCount > 0 && <span className="badge">{liveAlertCount}</span>}
            </button>
            <div className="user-info" onClick={() => setShowRolePicker(!showRolePicker)} style={{ cursor: 'pointer' }}>
              <div>
                <div className="user-name">{currentRole?.icon} {currentRole?.id}</div>
                <div className="user-role">{currentRole?.name}</div>
              </div>
              <Icon name="chevronDown" size={14} />
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
