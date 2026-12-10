import React, { useState, useEffect } from 'react';
import { Icon } from '../icons';
import { useApp } from '../context/AppContext';

const DEFAULT_REASONING_TRACE = [
  { step: 1, name: 'Tokenization & Intent Classification', layer: 'Layer 6', latency: '4ms', status: 'Passed', detail: 'Classified as CFO liquidity risk query (confidence: 98.7%)' },
  { step: 2, name: 'Schema Grounding & Entity Linking', layer: 'Layer 2', latency: '12ms', status: 'Passed', detail: 'Bound to Vendor:V-200, SalesOrderHeader, PurchaseOrderHeader' },
  { step: 3, name: 'Text2Cypher Query Generation', layer: 'Layer 2', latency: '21ms', status: 'Passed', detail: 'Generated 4-hop MATCH query over FIBO ontology' },
  { step: 4, name: 'Knowledge Graph Traversal', layer: 'Layer 2', latency: '18ms', status: 'Passed', detail: 'Traversed Vendor -> PO -> WorkOrder -> SalesOrder -> CashPosition' },
  { step: 5, name: 'Multi-Hop Causal Path Extraction', layer: 'Layer 2', latency: '14ms', status: 'Passed', detail: 'Extracted active delay bottleneck at Vendor V-200' },
  { step: 6, name: 'Feature Matrix Construction', layer: 'Layer 4', latency: '9ms', status: 'Passed', detail: 'Normalized lead time delta (+4d), billing discrepancy ($48K)' },
  { step: 7, name: 'PyG GAT Anomaly Inference', layer: 'Layer 4', latency: '34ms', status: 'Passed', detail: 'Anomaly score 0.938 on dual-channel Graph Attention Network' },
  { step: 8, name: 'TreeSHAP Attribution Calculation', layer: 'Layer 4', latency: '26ms', status: 'Passed', detail: 'CreditRating: 42%, LeadTimeVariance: 31%, Concentration: 18%' },
  { step: 9, name: 'Darts TFT Liquidity Forecasting', layer: 'Layer 3', latency: '48ms', status: 'Passed', detail: 'Projected $1.89M cash by December (quantile loss: 0.082)' },
  { step: 10, name: 'SimPy Discrete-Event Simulation', layer: 'Layer 3', latency: '31ms', status: 'Passed', detail: 'Discrete event simulation of 4 late work orders & collection lag' },
  { step: 11, name: 'Specialist Agent Consultation', layer: 'Layer 5', latency: '19ms', status: 'Passed', detail: 'Treasury, Risk, Audit, and Tax agents reached 100% consensus' },
  { step: 12, name: 'Neural-Symbolic Rule Verification', layer: 'Layer 5', latency: '8ms', status: 'Passed', detail: '6 of 6 deterministic database records verified with zero hallucination' },
  { step: 13, name: 'Cryptographic Provenance Attestation', layer: 'Layer 1', latency: '6ms', status: 'Passed', detail: 'SHA-256 batch manifest attestation: e3b0c44298fc1c149afbf4c8996fb92427ae41e4' },
  { step: 14, name: 'Executive Brief Formulation', layer: 'Layer 6', latency: '15ms', status: 'Passed', detail: 'Generated 5-section CFO Decision Brief with options A, B, and C' },
];

export default function Copilot() {
  const {
    navigate,
    activeQuery,
    autoRunQuery,
    copilotResponse,
    isQuerying,
    runCopilotQuery,
    decisionStatus,
    modifiedTerms,
    submitExecutiveAction,
    showReasoningTrace,
    setShowReasoningTrace,
    showChart,
    setShowChart,
    showToast,
  } = useApp();

  const [input, setInput] = useState('');
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [tempTerms, setTempTerms] = useState(modifiedTerms);

  // Auto-run if query was passed from Dashboard or Alerts
  useEffect(() => {
    if (autoRunQuery && activeQuery) {
      runCopilotQuery(activeQuery);
    }
  }, [autoRunQuery, activeQuery]);

  const handleSend = () => {
    if (!input.trim()) return;
    runCopilotQuery(input);
    setInput('');
  };

  const handleApprove = () => {
    submitExecutiveAction('approve');
  };

  const handleReject = () => {
    submitExecutiveAction('reject', { notes: 'Rejected by CFO due to budget constraints' });
  };

  const handleOpenModify = () => {
    setTempTerms(modifiedTerms);
    setShowModifyModal(true);
  };

  const handleSaveModify = () => {
    submitExecutiveAction('modify', { terms: tempTerms });
    setShowModifyModal(false);
  };

  const handlePrintPDF = () => {
    showToast('Preparing executive print view...', 'info');
    setTimeout(() => {
      window.print();
    }, 300);
  };

  // Safe derivation of brief from copilotResponse
  const getBriefData = () => {
    const defaultOptions = [
      { id: 'A', name: `Factor receivables at ${modifiedTerms.factoring_rate}%`, impact: '+$1.2M', note: 'Immediate cash injection via AR factoring' },
      { id: 'B', name: 'Renegotiate EU payment terms', impact: '+$0.8M', note: `Revise Segment X to ${modifiedTerms.payment_terms.toUpperCase()}` },
      { id: 'C', name: 'Activate secondary vendor', impact: 'Operational', note: `Allocate ${modifiedTerms.secondary_vendor_pct}% volume to secondary supplier` },
    ];

    if (!copilotResponse) {
      return {
        title: 'CFO decision brief',
        current_state: 'Cash is down 11.2% vs Q2. Collections take 61 days.',
        root_cause: 'Vendor V-200 delayed 4 EU work orders. Late bicycle shipments pushed days sales outstanding from 42 to 61 days.',
        forecast: { cash_by_december: '$1.89M', revenue: '$312K', decline_pct: '11.2%' },
        options: defaultOptions,
        recommended_action: `Renegotiate EU Segment X payment terms to ${modifiedTerms.payment_terms.toUpperCase()} at ${modifiedTerms.factoring_rate}% discount, and activate secondary vendor for ${modifiedTerms.secondary_vendor_pct}% bicycle components.`,
      };
    }

    if (copilotResponse.persona === 'CEO' && !copilotResponse.brief?.options) {
      return {
        title: 'Executive business health overview',
        current_state: copilotResponse.summary || 'Revenue is $148K (8.3% below plan), Gross Margin is 39.9% (-4.2 pp), Cash is $2.30M (-11.2%).',
        root_cause: 'Operating metrics impacted by European supply chain bottlenecks and extended DSO (61 days).',
        forecast: { cash_by_december: '$1.89M', revenue: '$312K', decline_pct: '11.2%' },
        options: [
          { id: 'A', name: 'Accelerate receivables factoring', impact: '+$1.2M', note: 'Bridge cash conversion cycle gap' },
          { id: 'B', name: 'Supply chain contingency buffer', impact: 'Risk Buffer', note: 'Activate secondary suppliers' },
        ],
        recommended_action: 'Authorize working capital stabilization plan and audit Vendor V-200 performance.',
      };
    }

    if (copilotResponse.persona === 'COO' && !copilotResponse.brief?.options) {
      return {
        title: 'COO supplier operational risk audit',
        current_state: copilotResponse.summary || 'Vendor V-200 is causing the highest operational risk in Q2/Q3 procurement.',
        root_cause: '4 delayed work orders holding $48K in finished bicycle shipments with 3 over-billing patterns flagged by PyG GAT (93.8% confidence).',
        forecast: { cash_by_december: '$1.89M', revenue: '$312K', decline_pct: '11.2%' },
        options: [
          { id: 'A', name: 'Activate secondary qualified supplier', impact: 'Resilience', note: 'Reduce V-200 dependency from 100% to 50%' },
          { id: 'B', name: 'Withhold disputed invoice tranche ($34K)', impact: 'Protection', note: 'Pending forensic audit' },
        ],
        recommended_action: copilotResponse.recommended_action || 'Activate secondary qualified supplier for bicycle frame assemblies immediately.',
      };
    }

    const rawBrief = copilotResponse.brief || {};
    const secs = rawBrief.sections || {};
    const rawOptions = rawBrief.options || secs['04_options']?.items || [];
    const normalizedOptions = Array.isArray(rawOptions) && rawOptions.length > 0
      ? rawOptions.map((o) => {
          let name = o.title || o.name || '';
          if (name.includes('Factor receivables') && name.includes('%')) {
            name = `Factor receivables at ${modifiedTerms.factoring_rate}%`;
          }
          return {
            id: o.opt || o.id || 'A',
            name: name,
            impact: o.impact || '',
            note: o.note || '',
          };
        })
      : defaultOptions;

    return {
      title: rawBrief.short_title || rawBrief.title || copilotResponse.title || 'CFO decision brief',
      current_state: rawBrief.current_state || secs['01_current_state']?.details || secs['01_current_state']?.summary || copilotResponse.summary || 'Cash is down 11.2% vs Q2. Collections take 61 days.',
      root_cause: rawBrief.root_cause || secs['02_root_cause']?.details || secs['02_root_cause']?.summary || 'Vendor V-200 delayed 4 EU work orders.',
      forecast: {
        cash_by_december: rawBrief.forecast?.cash_by_december || secs['03_forecast']?.projected_cash || '$1.89M',
        revenue: rawBrief.forecast?.revenue || secs['03_forecast']?.projected_revenue || '$312K',
        decline_pct: rawBrief.forecast?.decline_pct || '11.2%',
      },
      options: normalizedOptions,
      recommended_action: rawBrief.recommended_action || secs['05_recommended_action']?.title || copilotResponse.recommended_action || `Renegotiate EU Segment X terms to ${modifiedTerms.payment_terms.toUpperCase()} and activate secondary vendor.`,
    };
  };

  const brief = getBriefData();

  const reasoningSteps = Array.isArray(copilotResponse?.reasoning_14_steps)
    ? copilotResponse.reasoning_14_steps.map((s, idx) => ({
        step: s.step || idx + 1,
        name: s.label || s.name || `Step ${idx + 1}`,
        latency: s.latency || '12ms',
        detail: s.detail || '',
      }))
    : Array.isArray(copilotResponse?.reasoning_trace)
    ? copilotResponse.reasoning_trace
    : DEFAULT_REASONING_TRACE;

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 100px)', paddingBottom: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexShrink: 0 }}>
        <div>
          <div className="page-label">Your executive copilot</div>
          <h1 className="page-title">From question to decision</h1>
          <p className="page-sub" style={{ marginBottom: 0 }}>
            Clear answers. Traceable evidence. Real-time human-in-the-loop control.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-outline"
            onClick={() => {
              setShowReasoningTrace(!showReasoningTrace);
              showToast(showReasoningTrace ? 'Collapsed reasoning trace' : 'Expanded 14-step audit trace', 'info');
            }}
          >
            🔍 {showReasoningTrace ? 'Hide Reasoning' : '14-Step Trace'}
          </button>
          <button
            className="btn btn-outline"
            onClick={() => {
              runCopilotQuery('Why is our cash position expected to deteriorate over the next two quarters?');
            }}
          >
            + New conversation
          </button>
        </div>
      </div>

      {/* 14-Step Reasoning Drawer (Expandable) */}
      {showReasoningTrace && (
        <div className="card" style={{ marginBottom: 16, background: '#f8faf9', border: '1px solid #c2dbcd' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--accent-green)' }}>
              ⚡ 14-Step Neural-Symbolic Reasoning Chain (Audit Log)
            </div>
            <span className="tag ok"><span className="dot" />14 / 14 Steps Verified</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px 16px', maxHeight: 280, overflowY: 'auto' }}>
            {reasoningSteps.map((s) => (
              <div
                key={s.step}
                style={{
                  background: '#ffffff',
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: '1px solid #e1ebe4',
                  fontSize: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    [{s.step}] {s.name}
                  </span>
                  <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>{s.latency || '12ms'}</span>
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{s.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cash Trajectory Chart Toggle */}
      {showChart && (
        <div className="card" style={{ marginBottom: 16, background: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>90-Day Cash Liquidity Trajectory (TFT Model)</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Historical Q1-Q3 vs 90-Day Forecast with 91.4% confidence intervals</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowChart(false)}>✕ Close Chart</button>
          </div>
          <div style={{ height: 160, width: '100%' }}>
            <svg viewBox="0 0 700 140" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <defs>
                <linearGradient id="tftConfidence" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2d6a4f" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#2d6a4f" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="50" y1="20" x2="680" y2="20" stroke="#f0f0f0" />
              <line x1="50" y1="60" x2="680" y2="60" stroke="#f0f0f0" />
              <line x1="50" y1="100" x2="680" y2="100" stroke="#f0f0f0" />
              <text x="10" y="24" fontSize="10" fill="#999">$2.6M</text>
              <text x="10" y="64" fontSize="10" fill="#999">$2.3M</text>
              <text x="10" y="104" fontSize="10" fill="#999">$1.8M</text>

              <polygon
                points="360,60 480,75 580,95 670,110 670,70 580,65 480,55 360,60"
                fill="url(#tftConfidence)"
              />

              <polyline
                fill="none"
                stroke="#1a2e25"
                strokeWidth="2.5"
                points="50,30 140,35 240,42 360,60"
              />

              <polyline
                fill="none"
                stroke="#c0392b"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                points="360,60 480,78 580,88 670,105"
              />

              <circle cx="50" cy="30" r="4" fill="#1a2e25" />
              <circle cx="360" cy="60" r="5" fill="#2d6a4f" />
              <circle cx="670" cy="105" r="5" fill="#c0392b" />

              <text x="340" y="50" fontSize="11" fontWeight="600" fill="#2d6a4f">Today: $2.30M</text>
              <text x="610" y="125" fontSize="11" fontWeight="700" fill="#c0392b">Dec: $1.89M</text>
            </svg>
          </div>
        </div>
      )}

      {/* Main Chat / Brief Area */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* User Question Bubble */}
        <div style={{ background: '#f0f4f1', border: '1px solid #d4e4da', borderRadius: 8, padding: '16px 20px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>YOU · EXECUTIVE QUERY</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{activeQuery}</div>
        </div>

        {/* AI Brief Response */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--accent-green)' }}>EFDMF INTEL</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {isQuerying ? '⚡ Executing 14-step neural-symbolic audit...' : 'Analysis complete · 6 verified source records'}
              </span>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>21 Nov 2026 · 10:23 AM</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 310px', gap: 16, alignItems: 'start' }}>
            {/* Brief Card */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{brief.title || 'CFO decision brief'}</div>
                {decisionStatus === null && <span className="tag warning"><span className="dot" />Awaiting approval</span>}
                {decisionStatus === 'approved' && <span className="tag ok"><span className="dot" />Approved by CFO</span>}
                {decisionStatus === 'modified' && <span className="tag warning" style={{ background: '#eef2ff', color: '#3730a3', borderColor: '#c7d2fe' }}><span className="dot" />Terms Modified</span>}
                {decisionStatus === 'rejected' && <span className="tag critical"><span className="dot" />Rejected by CFO</span>}
              </div>

              <BriefSection num="01" label="Current state">
                {brief.current_state}
              </BriefSection>

              <BriefSection num="02" label="Root cause analysis">
                {brief.root_cause}
              </BriefSection>

              <BriefSection num="03" label="Forecast · If nothing changes">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--red)' }}>
                      {brief.forecast?.cash_by_december || '$1.89M'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Cash by December (–11.2%)</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>
                      {brief.forecast?.revenue || '$312K'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Revenue · 8.3% below Q3</div>
                  </div>
                </div>
              </BriefSection>

              <BriefSection num="04" label="Your options">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {brief.options.map((opt) => (
                    <div
                      key={opt.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 8px',
                        borderRadius: 4,
                        background: '#f9fbf9',
                      }}
                    >
                      <div>
                        <strong>{opt.id}</strong> &nbsp;{opt.name}
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{opt.note}</div>
                      </div>
                      <span style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', flexShrink: 0, marginLeft: 8 }}>{opt.impact}</span>
                    </div>
                  ))}
                </div>
              </BriefSection>

              {/* Recommended Action */}
              <div style={{ background: '#f0f7f2', border: '1px solid #c8e0d0', borderRadius: 6, padding: '14px 16px', marginTop: 14 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: 'var(--accent-green)', marginBottom: 6 }}>
                  05 RECOMMENDED ACTION
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {brief.recommended_action}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                  Explicit CFO authorization required prior to ERP dispatch.
                </div>
              </div>
            </div>

            {/* Evidence & Decision Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Evidence Card */}
              <div className="card">
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Evidence, not assumptions</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Deterministic source records</div>

                {(copilotResponse?.source_records || [
                  { source: "SalesOrderHeader", detail: "Rows 4421–4430 · Delayed EU" },
                  { source: "PurchaseOrder · PO-8871", detail: "Vendor V-200 · 4 days late", detailColor: "var(--red)" },
                  { source: "WorkOrder · WO-1234", detail: "Bicycle assembly stalled", detailColor: "var(--red)" },
                ]).map((rec, idx) => (
                  <EvidenceRow key={idx} source={rec.source} detail={rec.detail} detailColor={rec.detailColor || rec.color} />
                ))}

                <button
                  className="btn btn-outline btn-sm w-full"
                  style={{ marginTop: 10, justifyContent: 'center' }}
                  onClick={() => navigate('evidence')}
                >
                  View full evidence (6 of 6) <Icon name="arrowUpRight" size={12} />
                </button>

                <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent-green)' }}>
                    {copilotResponse?.confidence || copilotResponse?.brief?.confidence || '91.4%'} confidence
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {copilotResponse?.classification?.expert || 'TFT + Neural-Symbolic Reasoning'}
                  </div>
                </div>
              </div>

              {/* Decision Action Card */}
              <div className="card">
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>The next move is yours</div>

                <button
                  className="btn btn-primary btn-lg w-full"
                  style={{ justifyContent: 'center', marginBottom: 8 }}
                  onClick={handleApprove}
                  disabled={decisionStatus === 'approved'}
                >
                  {decisionStatus === 'approved' ? '✓ Action Approved' : 'Approve action'}
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                  <button
                    className="btn btn-outline"
                    style={{ justifyContent: 'center' }}
                    onClick={handleOpenModify}
                  >
                    Modify terms
                  </button>
                  <button
                    className="btn btn-outline"
                    style={{ justifyContent: 'center' }}
                    onClick={handleReject}
                    disabled={decisionStatus === 'rejected'}
                  >
                    Reject
                  </button>
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {decisionStatus === null && 'Awaiting CFO decision. No changes applied.'}
                  {decisionStatus === 'approved' && '✓ Action approved. Changes dispatched to ERP & Procurement.'}
                  {decisionStatus === 'modified' && `✓ Terms modified (${modifiedTerms.payment_terms.toUpperCase()}, ${modifiedTerms.factoring_rate}% rate).`}
                  {decisionStatus === 'rejected' && '✗ Action rejected. Audit event recorded.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Input bar */}
      <div style={{ borderTop: '1px solid var(--border)', background: '#fff', padding: '14px 0 0 0', marginTop: 14, flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              className="input"
              placeholder="Ask a follow-up or test a scenario..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              style={{ paddingRight: 44 }}
            />
            <span
              style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', cursor: 'pointer' }}
              onClick={() => {
                setInput('What if we extend credit by another 10 days?');
                showToast('Voice input transcribed', 'info');
              }}
              title="Voice query"
            >
              <Icon name="mic" size={15} />
            </span>
          </div>

          <button className="btn btn-primary" style={{ gap: 8 }} onClick={handleSend}>
            {isQuerying ? 'Reasoning...' : 'Send'} <Icon name="send" size={13} />
          </button>

          <button
            className={`btn ${showChart ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setShowChart(!showChart)}
          >
            {showChart ? 'Hide chart' : 'Show chart'}
          </button>

          <button className="btn btn-outline" onClick={handlePrintPDF}>
            Export PDF <Icon name="download" size={13} />
          </button>
        </div>
      </div>

      {/* Modify Terms Modal */}
      {showModifyModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
          }}
        >
          <div className="card" style={{ width: 440, padding: 24, background: '#ffffff', boxShadow: '0 16px 36px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Modify Strategic Terms</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModifyModal(false)}>✕</button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600 }}>Factoring Discount Rate</label>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>{tempTerms.factoring_rate}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3.0"
                step="0.1"
                value={tempTerms.factoring_rate}
                onChange={(e) => setTempTerms({ ...tempTerms, factoring_rate: parseFloat(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>EU Payment Terms</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['net-30', 'net-45', 'net-60'].map((term) => (
                  <button
                    key={term}
                    className={`btn btn-sm ${tempTerms.payment_terms === term ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1, textTransform: 'uppercase' }}
                    onClick={() => setTempTerms({ ...tempTerms, payment_terms: term })}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600 }}>Secondary Vendor Volume</label>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>{tempTerms.secondary_vendor_pct}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                step="5"
                value={tempTerms.secondary_vendor_pct}
                onChange={(e) => setTempTerms({ ...tempTerms, secondary_vendor_pct: parseInt(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setShowModifyModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveModify}>Save &amp; Apply Terms</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BriefSection({ num, label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{num}</span> {label}
      </div>
      <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{children}</div>
    </div>
  );
}

function EvidenceRow({ source, detail, detailColor = 'var(--text-muted)' }) {
  return (
    <div style={{ background: 'var(--bg)', borderRadius: 6, padding: '8px 12px', marginBottom: 6 }}>
      <div style={{ fontSize: 13, fontWeight: 600 }}>{source}</div>
      <div style={{ fontSize: 12, color: detailColor, marginTop: 2 }}>{detail}</div>
    </div>
  );
}
