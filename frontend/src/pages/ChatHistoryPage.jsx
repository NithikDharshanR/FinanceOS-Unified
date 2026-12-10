import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useApp } from '../context/AppContext';

export default function ChatHistoryPage() {
  const { chatHistoryItems, refreshPersonalChatHistory, chatHistoryVersion, sendChatMessage, navigate, showToast } = useApp();
  const [search, setSearch] = useState('');

  useEffect(() => {
    refreshPersonalChatHistory();
  }, [chatHistoryVersion, refreshPersonalChatHistory]);

  const filtered = chatHistoryItems.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (item.message || '').toLowerCase().includes(q) ||
      (item.response || '').toLowerCase().includes(q) ||
      (item.notes || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="page">
      <div className="page-label">Private Log Notes · Real-Time SQLite Sync</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Personal chat history &amp; notes</h1>
          <p className="page-sub">
            Private executive queries logged only as personal notes (not shared). Automatically updates as new chats occur.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('chat')}>
          Back to Personal Chat →
        </button>
      </div>

      <div style={{ marginBottom: 18 }}>
        <input
          className="input"
          placeholder="Search personal chat queries, responses, or notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((item) => (
          <div key={item.id} className="card" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-green)' }}>
                🔒 PRIVATE · {item.role} · {item.timestamp?.slice(0, 19).replace('T', ' ')}
              </span>
              <span className="tag ok" style={{ fontSize: 10 }}>Not Shared</span>
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{item.message}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{item.response}</div>
            {item.notes && (
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '8px 12px', borderRadius: 6, fontSize: 12, marginBottom: 10 }}>
                <strong>Personal Note:</strong> {item.notes}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  navigate('chat');
                  sendChatMessage(item.message);
                }}
              >
                Re-run in Personal Chat
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  showToast('Promoting query to Executive Decision Brief (Mode A)...', 'info');
                  navigate('copilot', { query: item.message, autoRun: true });
                }}
              >
                ↗ Create Shared Decision Brief
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            No personal chats logged yet. Ask a question in Personal Chat to see real-time logs here.
          </div>
        )}
      </div>
    </div>
  );
}
