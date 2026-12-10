import React, { useEffect, useState, useCallback } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

const DEFAULT_METRICS = [
  { label: 'Cash position', value: '$2.3M', delta: '↓ 11.2% vs Q2', deltaType: 'down', tag: 'Risk', tagColor: 'critical', key: 'cash' },
  { label: 'Revenue', value: '$148K', delta: '↓ 8.3% vs plan · MTD', deltaType: 'down', tag: 'Watch', tagColor: 'warning', key: 'revenue' },
  { label: 'Gross margin', value: '39.9%', delta: '↓ 4.2 percentage points', deltaType: 'down', tag: 'Watch', tagColor: 'warning', key: 'margin' },
  { label: 'Inventory', value: '$1.1M', delta: '→ Within normal range', deltaType: 'neutral', tag: 'OK', tagColor: 'ok', key: 'inventory' },
  { label: 'Days sales outstanding', value: '61 days', delta: '↑ From 42 days', deltaType: 'down', tag: 'Risk', tagColor: 'critical', key: 'dso' },
  { label: 'Vendor risk', value: 'High', delta: 'V-200 flagged', deltaType: 'down', tag: 'Risk', tagColor: 'critical', key: 'vendor_risk' },
];

const DEFAULT_PROMPTS = [
  'Why is our cash position expected to deteriorate?',
  'What is the fraud risk in Q2 procurement for Vendor V-200?',
  'What is our overall business health this quarter?',
  'Which supplier is causing the most operational risk?',
];

export default function Dashboard() {
  const { navigate, showToast, activeRole, currentRole, alertsVersion, twinVersion } = useApp();
  const [metrics, setMetrics] = useState(DEFAULT_METRICS);
  const [greeting, setGreeting] = useState({ title: 'Good morning', subtitle: "Here's what needs your attention today." });
  const [suggestedPrompts, setSuggestedPrompts] = useState(DEFAULT_PROMPTS);
  const [needsAttention, setNeedsAttention] = useState([]);
  const [erpLive, setErpLive] = useState(null);
  const [activeAlerts, setActiveAlerts] = useState(3);
  const [queryInput, setQueryInput] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const fetchOverviewData = useCallback(async () => {
    setIsRefreshing(true);
    const data = await api.getOverview(activeRole);
    if (data) {
      if (Array.isArray(data.company_health) && data.company_health.length > 0) {
        setMetrics(data.company_health);
      }
      if (data.greeting) {
        setGreeting(data.greeting);
        if (data.greeting.active_alerts_count !== undefined) {
          setActiveAlerts(data.greeting.active_alerts_count);
        }
      }
      if (Array.isArray(data.suggested_queries) && data.suggested_queries.length > 0) {
        setSuggestedPrompts(data.suggested_queries);
      }
      if (Array.isArray(data.needs_attention)) {
        setNeedsAttention(data.needs_attention);
      }
      if (data.erp_live) {
        setErpLive(data.erp_live);
      }
    }
    setIsRefreshing(false);
  }, [activeRole]);

  useEffect(() => {
    fetchOverviewData();
  }, [fetchOverviewData, alertsVersion, twinVersion]);

  const handleAskCopilot = (text = queryInput) => {
    const q = text.trim() || suggestedPrompts[0] || 'Why is our cash position expected to deteriorate over the next two quarters?';
    navigate('copilot', { query: q, autoRun: true });
  };

  const handleMetricClick = (m) => {
    const key = m.key || '';
    if (key.includes('vendor') || key.includes('fraud') || key.includes('security') || key.includes('audit')) {
      navigate('alerts');
    } else if (key === 'revenue' || key === 'ebitda') {
      navigate('copilot', { query: suggestedPrompts[0], autoRun: true });
    } else {
      navigate('twin');
    }
  };

  const handleMicClick = () => {
    setIsListening(true);
    showToast('Voice recognition listening...', 'info');
    setTimeout(() => {
      setQueryInput(suggestedPrompts[0] || 'Why is our cash position expected to deteriorate?');
      setIsListening(false);
      showToast('Voice transcribed successfully', 'success');
    }, 900);
  };

  return (
    <div className="page">
      <div className="page-label">{currentRole?.icon} {currentRole?.id} Executive Workspace</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <div>
          <h1 className="page-title">{greeting.title}</h1>
          <p className="page-sub">{greeting.subtitle}</p>
        </div>
        <div style={{ textAlign: 'right', marginTop: 4 }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>
            26 November 2026 · Live ERP/CRM Sync
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                fetchOverviewData();
                showToast(`Refreshed ${activeRole} KPIs from live SQLite ERP`, 'info');
              }}
              style={{ fontSize: 12, padding: '4px 8px', color: 'var(--text-secondary)' }}
            >
              <span style={{ display: 'inline-block', transform: isRefreshing ? 'rotate(360deg)' : 'none', transition: 'transform 0.6s' }}>
                🔄
              </span>
              {isRefreshing ? ' Refreshing...' : ' Refresh'}
            </button>
            <div
              onClick={() => navigate('alerts', { severity: 'critical' })}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
                background: '#fff0f0', padding: '4px 10px', borderRadius: 20, border: '1px solid #ffd4d4',
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)', display: 'inline-block' }} />
              <span style={{ fontSize: 13, color: 'var(--red)', fontWeight: 600 }}>{activeAlerts} active alerts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live ERP & CRM Telemetry Strip */}
      {erpLive && (
        <div
          className="card"
          style={{
            marginTop: 14,
            marginBottom: 18,
            padding: '10px 16px',
            background: '#f8faf9',
            border: '1px solid #d4e4da',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 12, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: 'var(--accent-green)' }}>🗄️ {erpLive.erp_status}</span>
            <span>Sales Orders: <strong>{erpLive.sales_orders_total?.toLocaleString()}</strong></span>
            <span>Purchase Orders: <strong>{erpLive.purchase_orders_total?.toLocaleString()}</strong></span>
            <span>Work Orders: <strong>{erpLive.work_orders_total?.toLocaleString()}</strong></span>
            <span>Vendors: <strong>{erpLive.vendors_total}</strong></span>
            <span>CRM Customers: <strong>{erpLive.customers_total?.toLocaleString()}</strong></span>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('erp')}>
            Open ERP &amp; CRM Console →
          </button>
        </div>
      )}

      {/* Company Health */}
      <div className="section-header" style={{ marginTop: 16 }}>
        <div>
          <div className="section-title">{activeRole} Priority Indicators</div>
          <div className="section-sub">Tailored for {currentRole?.name} · Click any card to inspect</div>
        </div>
      </div>
      <div className="grid grid-3">
        {metrics.map((m, idx) => (
          <div
            key={m.key || idx}
            onClick={() => handleMetricClick(m)}
            style={{ cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s' }}
            title={`Click to analyze ${m.label}`}
          >
            <MetricCard
              label={m.label}
              value={m.value}
              delta={m.delta}
              deltaType={m.deltaType}
              tag={m.tag}
              tagColor={m.tagColor}
            />
          </div>
        ))}
      </div>

      {/* Copilot CTA */}
      <div className="card mt-24" style={{ background: '#f0f4f1', border: '1px solid #d4e4da', marginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>A clearer answer. A better decision.</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              Ask anything for the {currentRole?.name} perspective, or switch to Personal Chat for private exploration.
            </div>
          </div>
          <span className="tag ok" style={{ background: '#e2f0e6', color: 'var(--accent-green)', borderColor: '#b8ddc2' }}>
            <span className="dot" /> 6 Specialist Agents Ready
          </span>
        </div>

        {/* Role-Tailored Prompt Pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0 12px 0' }}>
          {suggestedPrompts.map((prompt, i) => (
            <button
              key={i}
              className="btn btn-outline btn-sm"
              style={{
                fontSize: 12,
                borderRadius: 20,
                background: '#ffffff',
                borderColor: '#cce0d2',
                color: 'var(--text-primary)',
              }}
              onClick={() => handleAskCopilot(prompt)}
            >
              💡 {prompt}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              className="input"
              placeholder={`Ask as ${activeRole}...`}
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAskCopilot()}
              style={{ paddingRight: 44, background: '#ffffff' }}
            />
            <span
              onClick={handleMicClick}
              style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                color: isListening ? 'var(--red)' : 'var(--text-muted)', cursor: 'pointer',
              }}
              title="Voice query"
            >
              <Icon name="mic" size={16} />
            </span>
          </div>
          <button className="btn btn-primary" onClick={() => handleAskCopilot()} style={{ minWidth: 140, justifyContent: 'center' }}>
            Ask copilot <Icon name="arrowRight" size={14} />
          </button>
        </div>
      </div>

      {/* Needs Attention */}
      <div className="section-header" style={{ marginTop: 32 }}>
        <div className="section-title">Needs your attention ({activeRole})</div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate('alerts')}
          style={{ color: 'var(--accent-green)', fontSize: 13 }}
        >
          View all alerts <Icon name="arrowRight" size={12} />
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {needsAttention.map((al) => (
          <AlertRow
            key={al.id}
            dot={al.severity === 'critical' ? 'red' : 'amber'}
            title={al.title}
            sub={`${al.sub} · ${al.agent}`}
            tag={al.severity === 'critical' ? 'Critical' : al.severity === 'warning' ? 'Warning' : 'Info'}
            tagColor={al.severity === 'critical' ? 'critical' : al.severity === 'warning' ? 'warning' : 'ok'}
            onInvestigate={() => navigate('copilot', { query: al.query || al.title, autoRun: true })}
            onRowClick={() => navigate('alerts')}
          />
        ))}
        {needsAttention.length === 0 && (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>
            No active high-priority alerts for {activeRole}.
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value, delta, deltaType, tag, tagColor = 'critical' }) {
  return (
    <div className="metric-card">
      <div className="metric-label">
        <span>{label}</span>
        <span className={`tag ${tagColor}`}><span className="dot" />{tag}</span>
      </div>
      <div className="metric-value">{value}</div>
      <div className={`metric-delta ${deltaType}`}>{delta}</div>
    </div>
  );
}

function AlertRow({ dot, title, sub, tag, tagColor, onInvestigate, onRowClick }) {
  const dotColor = dot === 'red' ? 'var(--red)' : 'var(--amber)';
  return (
    <div
      className="card"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, cursor: 'pointer' }} onClick={onRowClick}>
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{title}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{sub}</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className={`tag ${tagColor}`}><span className="dot" />{tag}</span>
        <button
          className="btn btn-outline btn-sm"
          onClick={(e) => {
            e.stopPropagation();
            onInvestigate();
          }}
          style={{ fontSize: 12 }}
        >
          Investigate <Icon name="arrowRight" size={11} />
        </button>
      </div>
    </div>
  );
}
