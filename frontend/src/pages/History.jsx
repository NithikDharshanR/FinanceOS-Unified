import React, { useState, useEffect, useCallback } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

export default function History() {
  const { navigate, setActiveBriefId, showToast, chatHistoryVersion } = useApp();
  const [allBriefs, setAllBriefs] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  const fetchHistory = useCallback(() => {
    api.getHistory('all', '').then((res) => {
      if (res && Array.isArray(res.briefs)) {
        setAllBriefs(res.briefs);
      }
    });
  }, []);

  // Real-time refresh whenever chatHistoryVersion increments via WebSocket or query execution
  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, chatHistoryVersion]);

  const tabs = [
    { id: 'all', label: 'All briefs', count: allBriefs.length },
    { id: 'approved', label: 'Approved', count: allBriefs.filter((b) => b.status === 'approved').length },
    { id: 'rejected', label: 'Rejected', count: allBriefs.filter((b) => b.status === 'rejected').length },
    { id: 'noted', label: 'Noted', count: allBriefs.filter((b) => b.status === 'noted').length },
    { id: 'pending', label: 'Pending', count: allBriefs.filter((b) => b.status === 'pending').length },
  ];

  const displayedBriefs = allBriefs.filter((b) => {
    if (activeTab !== 'all' && b.status !== activeTab) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = b.title && b.title.toLowerCase().includes(q);
      const matchDec = b.decision && b.decision.toLowerCase().includes(q);
      const matchModel = b.model && b.model.toLowerCase().includes(q);
      const matchAuthor = b.author && b.author.toLowerCase().includes(q);
      if (!matchTitle && !matchDec && !matchModel && !matchAuthor) return false;
    }
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['ID', 'Date', 'Status', 'Title', 'Decision', 'Confidence', 'Model', 'Impact', 'Author'];
    const rows = displayedBriefs.map((b) => [
      b.id, `"${b.date}"`, b.status, `"${b.title}"`, `"${b.decision}"`,
      b.confidence, `"${b.model}"`, `"${b.impact || ''}"`, `"${b.author || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'EFDMF_Decision_History_Audit_Log.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Exported EFDMF_Decision_History_Audit_Log.csv', 'success');
  };

  const handleViewBrief = (brief) => {
    setActiveBriefId(brief.id);
    navigate('brief', { briefId: brief.id });
  };

  return (
    <div className="page">
      <div className="page-label">Live SQLite Decision Log · Auto-Updated</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Reports &amp; decision history</h1>
          <p className="page-sub">Updates automatically in real time whenever a new Copilot query or executive decision occurs.</p>
        </div>
        <button className="btn btn-primary" onClick={handleExportCSV}>
          Export CSV audit log <Icon name="download" size={13} />
        </button>
      </div>

      {/* Search & Month Filter Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
            <Icon name="search" size={14} />
          </span>
          <input
            className="input"
            placeholder="Search past briefs by keyword, model, or decision..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 36 }}
          />
        </div>
        <select className="input" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} style={{ width: 170, fontSize: 13 }}>
          <option value="all">All Dates</option>
          <option value="nov2026">November 2026</option>
        </select>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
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
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Showing {displayedBriefs.length} live records</span>
      </div>

      {/* Brief Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {displayedBriefs.map((brief) => (
          <div key={brief.id} className="card" style={{ padding: '18px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {brief.date} · Logged by {brief.author || 'Executive'}
              </div>
              <span className={`tag ${brief.status}`}>
                <span className="dot" />
                {brief.status.toUpperCase()}
              </span>
            </div>

            <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{brief.title}</div>

            <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 12, background: '#f8faf9', padding: '10px 14px', borderRadius: 6 }}>
              <strong>Decision / Action:</strong> {brief.decision}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
                <span>Model: <strong>{brief.model}</strong></span>
                <span>Confidence: <strong>{brief.confidence}</strong></span>
                {brief.impact && <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>{brief.impact}</span>}
              </div>

              <button className="btn btn-outline btn-sm" onClick={() => handleViewBrief(brief)} style={{ fontSize: 12 }}>
                View full brief <Icon name="arrowRight" size={12} />
              </button>
            </div>
          </div>
        ))}

        {displayedBriefs.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
            No decision briefs found.
          </div>
        )}
      </div>
    </div>
  );
}
