import React, { useState, useEffect, useRef } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

function FormattedMessage({ content, isUser }) {
  if (isUser || !content) {
    return <div style={{ fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{content}</div>;
  }

  // Parse inline markdown: **bold** and `code`
  const renderInline = (text) => {
    const parts = [];
    const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(<span key={key++}>{text.substring(lastIndex, match.index)}</span>);
      }
      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        parts.push(
          <strong key={key++} style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
            {token.slice(2, -2)}
          </strong>
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        parts.push(
          <code
            key={key++}
            style={{
              background: '#eef2ed',
              color: '#1a2e25',
              padding: '1px 5px',
              borderRadius: 4,
              fontSize: 12,
              fontFamily: 'monospace',
            }}
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      parts.push(<span key={key++}>{text.substring(lastIndex)}</span>);
    }
    return parts.length > 0 ? parts : text;
  };

  const lines = content.split('\n');
  return (
    <div style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-primary)' }}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} style={{ height: 6 }} />;
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={idx}
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: 'var(--accent-green)',
                margin: '10px 0 6px 0',
                letterSpacing: '-0.01em',
              }}
            >
              {trimmed.replace(/^###\s+/, '')}
            </h4>
          );
        }
        if (trimmed.startsWith('#### ')) {
          return (
            <h5
              key={idx}
              style={{
                fontSize: 13.5,
                fontWeight: 700,
                color: 'var(--text-primary)',
                margin: '8px 0 4px 0',
              }}
            >
              {trimmed.replace(/^####\s+/, '')}
            </h5>
          );
        }
        if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: 8,
                marginLeft: 4,
                marginBottom: 4,
                alignItems: 'flex-start',
              }}
            >
              <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>•</span>
              <span style={{ flex: 1 }}>{renderInline(trimmed.replace(/^[•-]\s+/, ''))}</span>
            </div>
          );
        }
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: 8,
                marginLeft: 4,
                marginBottom: 4,
                alignItems: 'flex-start',
              }}
            >
              <span style={{ color: 'var(--accent-green)', fontWeight: 700, minWidth: 16 }}>
                {numMatch[1]}.
              </span>
              <span style={{ flex: 1 }}>{renderInline(numMatch[2])}</span>
            </div>
          );
        }
        return (
          <div key={idx} style={{ marginBottom: 4 }}>
            {renderInline(trimmed)}
          </div>
        );
      })}
    </div>
  );
}

export default function PersonalChat() {
  const {
    activeRole, currentRole, roleData,
    chatMessages, setChatMessages, chatInput, setChatInput, isChatLoading,
    sendChatMessage, startNewChatSession,
    rightPanelTool, setRightPanelTool,
    showToast, navigate,
  } = useApp();

  const messagesEndRef = useRef(null);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Right-panel live state
  const [kgNodes, setKgNodes] = useState([]);
  const [selectedKgNode, setSelectedKgNode] = useState(null);
  const [miniDays, setMiniDays] = useState(15);
  const [miniSimRes, setMiniSimRes] = useState(null);
  const [erpTable, setErpTable] = useState('Vendor');
  const [erpRows, setErpRows] = useState([]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatLoading]);

  useEffect(() => {
    if (rightPanelTool === 'kg') {
      api.getGraphSubgraph(25).then((res) => {
        if (res && Array.isArray(res.nodes)) setKgNodes(res.nodes);
      });
    } else if (rightPanelTool === 'dt' && !miniSimRes) {
      api.simulateScenario('Custom', 'Vendor V-200', miniDays).then((r) => r && setMiniSimRes(r));
    } else if (rightPanelTool === 'erp') {
      api.getErpTable(erpTable, 8).then((res) => {
        if (res && Array.isArray(res.rows)) setErpRows(res.rows);
      });
    }
  }, [rightPanelTool, erpTable]);

  const handleSend = () => {
    if (!chatInput.trim() || isChatLoading) return;
    const text = chatInput;
    setChatInput('');
    sendChatMessage(text);
  };

  const handleSaveNote = async (msgId, logId) => {
    const noteText = noteDraft.trim();
    if (!noteText) {
      setEditingNoteId(null);
      return;
    }
    // Update local state immediately so user sees it right away in the chat bubble
    setChatMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, notes: noteText } : m))
    );
    if (logId) {
      const res = await api.saveChatNote(logId, noteText);
      if (res?.status === 'success') {
        showToast('Personal log note saved (private, not shared)', 'success');
      }
    } else {
      showToast('Personal log note saved to session', 'info');
    }
    setEditingNoteId(null);
  };

  const inspectKgNode = async (key) => {
    const res = await api.getNodeDetails(key);
    if (res?.node) setSelectedKgNode(res.node);
  };

  const suggested = roleData?.definition?.suggested_queries || [
    'Why is our cash position expected to deteriorate?',
    'What is the operational risk for Vendor V-200?',
    'Show EU VAT liability and compliance posture',
    'What happens if we lose our top 2 suppliers?',
  ];

  const latestAssistant = [...chatMessages].reverse().find((m) => m.role === 'assistant');

  const toolButtons = [
    { id: 'kg', label: '🔗 KG', title: 'Knowledge Graph Inspector' },
    { id: 'dt', label: '📊 DT', title: 'Digital Twin Mini-Lab' },
    { id: 'erp', label: '🗄️ ERP/CRM', title: 'Live AdventureWorks SQL Explorer' },
    { id: 'agents', label: '🤖 Trace', title: 'MoE Routing & 14-Step Trace' },
  ];

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 56px)' }}>
      {/* LEFT: Clean Claude/Gemini-style Conversational Workspace */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', background: '#f9f9f6', overflow: 'hidden' }}>
        {/* Chat Sub-Header */}
        <div style={{
          padding: '12px 20px', background: '#ffffff', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 220 }}>
            <span style={{ fontSize: 16 }}>{currentRole?.icon}</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                Personal Intelligence Chat · {activeRole}
              </div>
              <div style={{ fontSize: 11, color: 'var(--accent-green)', fontWeight: 500 }}>
                🔒 Private workspace — logged only to your personal notes (not shared)
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <button className="btn btn-outline btn-sm" onClick={startNewChatSession}>
              + New chat
            </button>
            {toolButtons.map((tb) => (
              <button
                key={tb.id}
                title={tb.title}
                className={`btn btn-sm ${rightPanelTool === tb.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setRightPanelTool(rightPanelTool === tb.id ? null : tb.id)}
              >
                {tb.label}
              </button>
            ))}
          </div>
        </div>

        {/* Messages Thread */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {chatMessages.length === 0 && (
            <div style={{ maxWidth: 680, margin: '40px auto', textAlign: 'center' }}>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#1a2e25', marginBottom: 8 }}>
                Ask anything about your enterprise, privately.
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>
                Explore company metrics, test assumptions, and inspect live ERP/CRM, Digital Twin, and Knowledge Graph tools in the right drawer whenever you need them. Nothing here is shared unless you explicitly promote it to a Decision Brief.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, textAlign: 'left' }}>
                {suggested.map((q, i) => (
                  <button
                    key={i}
                    className="card"
                    style={{
                      padding: '12px 14px', cursor: 'pointer', border: '1px solid #d4e4da',
                      background: '#ffffff', textAlign: 'left', fontSize: 13, color: 'var(--text-primary)',
                    }}
                    onClick={() => sendChatMessage(q)}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>💬 {q}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Private {activeRole} query</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              style={{
                maxWidth: 780,
                width: '100%',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div
                style={{
                  background: msg.role === 'user' ? '#1a2e25' : '#ffffff',
                  color: msg.role === 'user' ? '#ffffff' : 'var(--text-primary)',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                  borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  padding: '14px 18px',
                  maxWidth: '88%',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ fontSize: 10, opacity: 0.65, marginBottom: 4, fontWeight: 600, letterSpacing: '0.05em' }}>
                  {msg.role === 'user' ? `YOU (${activeRole}) · PRIVATE` : 'EFDMF COPILOT · PRIVATE LOG'}
                </div>
                <FormattedMessage content={msg.content} isUser={msg.role === 'user'} />

                {/* Inline Private Note Box */}
                {msg.notes && (
                  <div style={{
                    marginTop: 10,
                    background: '#fffbe6',
                    border: '1px solid #ffe58f',
                    borderRadius: 6,
                    padding: '8px 12px',
                    fontSize: 12,
                    color: '#874d00',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}>
                    <span style={{ fontWeight: 700 }}>🔒 Personal Note:</span> {msg.notes}
                  </div>
                )}

                {/* Assistant Action Bar (Note + Promote + Inspect) */}
                {msg.role === 'assistant' && (
                  <div style={{
                    marginTop: 12, paddingTop: 10, borderTop: '1px solid #eef0ec',
                    display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center',
                  }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ fontSize: 11 }}
                      onClick={() => { setEditingNoteId(msg.id); setNoteDraft(msg.notes || ''); }}
                    >
                      📝 {msg.notes ? 'Edit private note' : 'Add personal note'}
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ fontSize: 11 }}
                      onClick={() => setRightPanelTool('agents')}
                    >
                      🤖 Inspect 14-step trace
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ fontSize: 11, color: 'var(--accent-green)' }}
                      onClick={() => {
                        showToast('Projecting query to Formal Decision Brief (Mode A)...', 'info');
                        navigate('copilot', { query: msg.content.slice(0, 140), autoRun: true });
                      }}
                    >
                      ↗ Create Decision Brief
                    </button>
                  </div>
                )}

                {editingNoteId === msg.id && (
                  <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                    <input
                      className="input"
                      placeholder="Write a private executive note..."
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      style={{ fontSize: 12, padding: '6px 10px' }}
                    />
                    <button className="btn btn-primary btn-sm" onClick={() => handleSaveNote(msg.id, msg.logId)}>
                      Save
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isChatLoading && (
            <div style={{ maxWidth: 780, width: '100%', margin: '0 auto' }}>
              <div className="card" style={{ display: 'inline-block', padding: '12px 18px', fontSize: 13, color: 'var(--accent-green)' }}>
                ⚡ Analyzing across Knowledge Graph, Digital Twin &amp; AdventureWorks ERP...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer */}
        <div style={{ padding: '14px 32px 18px', background: '#ffffff', borderTop: '1px solid var(--border)' }}>
          <div style={{ maxWidth: 780, margin: '0 auto', display: 'flex', gap: 10 }}>
            <input
              className="input"
              placeholder={`Message EFDMF privately as ${activeRole} (saved to personal notes)...`}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              style={{ flex: 1, background: '#f9f9f6' }}
            />
            <button className="btn btn-primary" onClick={handleSend} disabled={isChatLoading}>
              {isChatLoading ? 'Thinking...' : 'Send'} <Icon name="send" size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: On-Demand Collapsible Inspector Dock */}
      {rightPanelTool && (
        <aside style={{
          width: 'clamp(280px, 32%, 370px)', minWidth: 280, background: '#ffffff', borderLeft: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0,
        }}>
          <div style={{
            padding: '12px 16px', borderBottom: '1px solid var(--border)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8faf9',
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1a2e25' }}>
              {rightPanelTool === 'kg' && '🔗 Knowledge Graph Inspector'}
              {rightPanelTool === 'dt' && '📊 Digital Twin Mini-Lab'}
              {rightPanelTool === 'erp' && '🗄️ Live ERP & CRM Explorer'}
              {rightPanelTool === 'agents' && '🤖 MoE & 14-Step Reasoning'}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setRightPanelTool(null)}>✕</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
            {/* KG INSPECTOR */}
            {rightPanelTool === 'kg' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Click any enterprise node to inspect real-time graph attributes:
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['Vendor:V-200', 'WorkOrder:WO-1234', 'SalesOrder:SO-4421-4430', 'CashPosition:CASH-Q3'].map((k) => (
                    <button key={k} className="btn btn-outline btn-sm" style={{ fontSize: 11 }} onClick={() => inspectKgNode(k)}>
                      {k}
                    </button>
                  ))}
                </div>
                {selectedKgNode && (
                  <div className="card" style={{ padding: 12, background: '#f0f7f2', border: '1px solid #c2dbcd', fontSize: 12 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{selectedKgNode.label || selectedKgNode.key}</div>
                    <pre style={{ fontSize: 11, whiteSpace: 'pre-wrap', color: '#1a2e25' }}>
                      {JSON.stringify(selectedKgNode.properties || selectedKgNode, null, 2)}
                    </pre>
                  </div>
                )}
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6 }}>Live Graph Nodes ({kgNodes.length})</div>
                {kgNodes.slice(0, 12).map((n, i) => (
                  <div
                    key={i}
                    onClick={() => inspectKgNode(n.key || n.id)}
                    style={{
                      padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)',
                      fontSize: 12, cursor: 'pointer', background: '#fff',
                    }}
                  >
                    <strong>{n.label || n.key}</strong>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{n.entity_type || n.key}</div>
                  </div>
                ))}
              </div>
            )}

            {/* DIGITAL TWIN MINI-LAB */}
            {rightPanelTool === 'dt' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Run instant SimPy collections delay &amp; V-200 stress simulations right beside your chat:
                </div>
                <div className="card" style={{ padding: 12, background: '#f8faf9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span>Collections Delay</span>
                    <strong>+{miniDays} days</strong>
                  </div>
                  <input
                    type="range" min="1" max="60" value={miniDays}
                    onChange={(e) => {
                      const d = parseInt(e.target.value);
                      setMiniDays(d);
                      api.simulateScenario('Custom', 'Vendor V-200', d).then((r) => r && setMiniSimRes(r));
                    }}
                    style={{ width: '100%' }}
                  />
                </div>
                {miniSimRes && (
                  <div className="card" style={{ padding: 14, border: '1px solid #c2dbcd' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-green)' }}>SIMPY OUTPUT</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--red)', margin: '6px 0' }}>
                      {miniSimRes.projected_cash} <span style={{ fontSize: 12 }}>({miniSimRes.decline_pct}% decline)</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                      {miniSimRes.narrative}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Risk: <strong>{miniSimRes.liquidity_risk}</strong> · Impact: {miniSimRes.revenue_impact_formatted}
                    </div>
                  </div>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => navigate('twin')}>
                  Open Full 6-Domain Digital Twin →
                </button>
              </div>
            )}

            {/* LIVE ERP & CRM EXPLORER */}
            {rightPanelTool === 'erp' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <select
                  className="input"
                  value={erpTable}
                  onChange={(e) => setErpTable(e.target.value)}
                  style={{ fontSize: 12, padding: '6px 10px' }}
                >
                  <option value="Vendor">ERP: Vendor</option>
                  <option value="PurchaseOrderHeader">ERP: PurchaseOrderHeader</option>
                  <option value="WorkOrder">ERP: WorkOrder</option>
                  <option value="Product">ERP: Product</option>
                  <option value="SalesOrderHeader">ERP: SalesOrderHeader</option>
                  <option value="crm_opportunities">CRM: Opportunities</option>
                </select>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {erpRows.map((row, idx) => (
                    <div key={idx} style={{ padding: 8, borderRadius: 6, border: '1px solid var(--border)', fontSize: 11, background: '#fcfdfc' }}>
                      {Object.entries(row).slice(0, 5).map(([k, v]) => (
                        <div key={k}><strong>{k}:</strong> {String(v)}</div>
                      ))}
                    </div>
                  ))}
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => navigate('erp')}>
                  Open Full ERP &amp; CRM Console →
                </button>
              </div>
            )}

            {/* AGENTS & TRACE */}
            {rightPanelTool === 'agents' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {latestAssistant?.tools_used?.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Active Tools &amp; MoE Routing</div>
                    {latestAssistant.tools_used.map((t, idx) => (
                      <div key={idx} style={{ padding: '8px 10px', borderRadius: 6, background: '#f0f7f2', marginBottom: 6, fontSize: 11 }}>
                        <strong>{t.tool}:</strong> {t.detail}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: 12, fontWeight: 700 }}>14-Step Audit Trace</div>
                {(latestAssistant?.reasoning_steps || []).length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Send a message in Personal Chat to inspect the live 14-step trace and MoE agent attributions.
                  </div>
                ) : (
                  latestAssistant.reasoning_steps.map((s, idx) => (
                    <div key={idx} style={{ padding: 8, borderRadius: 6, border: '1px solid var(--border)', fontSize: 11 }}>
                      <strong>[{s.step || idx + 1}] {s.label || s.name}</strong>
                      <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{s.detail}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
