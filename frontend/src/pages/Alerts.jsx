import React, { useState, useEffect, useCallback } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

export default function Alerts() {
  const { navigate, showToast, activeRole, alertsVersion, setLiveAlertCount } = useApp();
  const [alerts, setAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedAgent, setSelectedAgent] = useState('all');
  const [selectedSort, setSelectedSort] = useState('severity');
  const [recentlyDismissed, setRecentlyDismissed] = useState(null);

  const loadAlerts = useCallback(async () => {
    const res = await api.getAlerts(activeTab, selectedAgent, selectedSort, activeRole);
    if (res && Array.isArray(res.alerts)) {
      setAlerts(res.alerts);
      if (res.summary?.active !== undefined) {
        setLiveAlertCount(res.summary.active);
      }
    }
  }, [activeTab, selectedAgent, selectedSort, activeRole, setLiveAlertCount]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts, alertsVersion]);

  const handleDismiss = async (alertId) => {
    const dismissedItem = alerts.find((a) => a.id === alertId);
    setRecentlyDismissed(dismissedItem);
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    await api.dismissAlert(alertId);
    showToast(`Alert dismissed: "${dismissedItem?.title?.slice(0, 30)}..."`, 'info');
  };

  const handleUndoDismiss = async () => {
    if (recentlyDismissed) {
      await api.restoreAlert(recentlyDismissed.id);
      setAlerts((prev) => [recentlyDismissed, ...prev]);
      showToast(`Restored alert: "${recentlyDismissed.title.slice(0, 30)}..."`, 'success');
      setRecentlyDismissed(null);
    }
  };

  const handleAcknowledge = async (alertId) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)));
    await api.acknowledgeAlert(alertId);
    showToast('Alert acknowledged and synced in real time', 'success');
  };

  const handleCreateTestAlert = async () => {
    await api.createAlert({
      severity: 'warning',
      agent: 'Risk Agent',
      title: `Live Telemetry Check (${activeRole})`,
      sub: 'Triggered real-time alert broadcast via WebSocket + SQLite persistence',
      category: 'live',
      role_tags: 'ALL',
    });
  };

  const activeCount = alerts.filter((a) => !a.acknowledged).length;
  const ackedCount = alerts.filter((a) => a.acknowledged).length;

  const tabs = [
    { id: 'all', label: 'All', count: alerts.length },
    { id: 'critical', label: 'Critical', count: alerts.filter((a) => a.severity === 'critical').length },
    { id: 'warning', label: 'Warning', count: alerts.filter((a) => a.severity === 'warning').length },
    { id: 'info', label: 'Info', count: alerts.filter((a) => a.severity === 'info').length },
  ];

  return (
    <div className="page">
      <div className="page-label">Proactive real-time risk monitoring · {activeRole}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div>
          <h1 className="page-title">Alerts &amp; notifications</h1>
          <p className="page-sub">Real-time SQLite-backed alerts pushed across connected executive sessions via WebSocket.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 10 }}>
          {recentlyDismissed && (
            <button
              className="btn btn-outline btn-sm"
              onClick={handleUndoDismiss}
              style={{ color: 'var(--accent-green)', borderColor: 'var(--accent-green)', fontWeight: 600 }}
            >
              ↺ Undo Dismiss
            </button>
          )}
          <button className="btn btn-outline btn-sm" onClick={handleCreateTestAlert}>
            ⚡ Simulate Live Alert
          </button>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            <strong>{activeCount}</strong> active · <strong>{ackedCount}</strong> acknowledged
          </div>
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`btn btn-sm ${activeTab === t.id ? 'btn-primary' : 'btn-outline'}`}
              style={{ borderRadius: 20, padding: '4px 14px' }}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <select
            className="input"
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            style={{ width: 170, fontSize: 13, padding: '6px 10px' }}
          >
            <option value="all">All Agents</option>
            <option value="procurement">Procurement Agent</option>
            <option value="finance">Finance Agent</option>
            <option value="tax">Tax Agent</option>
            <option value="forecasting">Forecasting Agent</option>
            <option value="accounting">Accounting Agent</option>
            <option value="audit">Audit Agent</option>
            <option value="risk">Risk Agent</option>
          </select>

          <select
            className="input"
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            style={{ width: 150, fontSize: 13, padding: '6px 10px' }}
          >
            <option value="severity">By Severity</option>
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Alert Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {alerts.map((alert) => (
          <AlertCard
            key={alert.id}
            alert={alert}
            onDismiss={() => handleDismiss(alert.id)}
            onAcknowledge={() => handleAcknowledge(alert.id)}
            onInvestigate={() => navigate('copilot', { query: alert.query || `Investigate: ${alert.title}`, autoRun: true })}
            onViewEvidence={() => navigate('evidence', { record: alert.record })}
          />
        ))}

        {alerts.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
            No alerts match your active filter criteria.
          </div>
        )}
      </div>
    </div>
  );
}

function AlertCard({ alert, onDismiss, onAcknowledge, onInvestigate, onViewEvidence }) {
  const isCritical = alert.severity === 'critical';
  const isWarning = alert.severity === 'warning';
  const tagColor = isCritical ? 'critical' : isWarning ? 'warning' : 'ok';
  const dotColor = isCritical ? 'var(--red)' : isWarning ? 'var(--amber)' : 'var(--accent-green)';

  return (
    <div
      className="card"
      style={{
        padding: '18px 22px',
        opacity: alert.acknowledged ? 0.78 : 1,
        borderLeft: `4px solid ${dotColor}`,
        background: alert.acknowledged ? '#fcfdfc' : '#ffffff',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-green)' }}>{alert.agent}</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>·</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{alert.date}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {alert.acknowledged && (
            <span style={{ fontSize: 11, color: 'var(--accent-green)', fontWeight: 600 }}>✓ Acknowledged</span>
          )}
          <span className={`tag ${tagColor}`}><span className="dot" />{alert.severity.toUpperCase()}</span>
        </div>
      </div>

      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, color: 'var(--text-primary)' }}>{alert.title}</div>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>{alert.sub}</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary btn-sm" onClick={onInvestigate}>
            Investigate in Copilot <Icon name="arrowRight" size={12} />
          </button>
          <button className="btn btn-outline btn-sm" onClick={onViewEvidence}>
            View Evidence <Icon name="arrowUpRight" size={12} />
          </button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {!alert.acknowledged && (
            <button className="btn btn-ghost btn-sm" onClick={onAcknowledge} style={{ fontSize: 12 }}>
              Acknowledge
            </button>
          )}
          <button className="btn btn-ghost btn-sm" onClick={onDismiss} style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
