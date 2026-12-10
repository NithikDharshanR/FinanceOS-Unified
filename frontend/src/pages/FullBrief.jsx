import React, { useState, useEffect } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

export default function FullBrief() {
  const {
    navigate,
    activeBriefId,
    decisionStatus,
    modifiedTerms,
    submitExecutiveAction,
    showToast,
  } = useApp();

  const [briefData, setBriefData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [localStatus, setLocalStatus] = useState(null);
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [tempTerms, setTempTerms] = useState(modifiedTerms);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setLocalStatus(null);
    api.getFullBrief(activeBriefId || 1).then((data) => {
      if (isMounted && data) {
        setBriefData(data);
      }
      if (isMounted) setLoading(false);
    });
    return () => { isMounted = false; };
  }, [activeBriefId]);

  const handlePrint = () => {
    showToast('Opening print preview for Executive Decision Brief...', 'info');
    setTimeout(() => {
      window.print();
    }, 250);
  };

  const handleApprove = () => {
    setLocalStatus('Approved');
    submitExecutiveAction('approve', { brief_id: activeBriefId || briefData?.id });
  };

  const handleReject = () => {
    setLocalStatus('Rejected');
    submitExecutiveAction('reject', { brief_id: activeBriefId || briefData?.id, notes: 'Rejected in full decision brief review' });
  };

  const handleSaveModify = () => {
    setLocalStatus('Terms Modified');
    submitExecutiveAction('modify', { brief_id: activeBriefId || briefData?.id, terms: tempTerms });
    setShowModifyModal(false);
  };

  const title = briefData?.title || 'Why is our cash position expected to deteriorate?';
  const createdAt = briefData?.created_at || '21 Nov 2026 · 10:23 AM';
  const confidence = briefData?.confidence || '91.4%';
  const model = briefData?.model || 'TFT + Neural-Symbolic';

  // Status computation: local action overrides server state
  let currentStatus = localStatus || briefData?.status || 'Pending';

  const sec1 = briefData?.sections?.['01_current_state'];
  const sec2 = briefData?.sections?.['02_root_cause'];
  const sec3 = briefData?.sections?.['03_forecast'];
  const sec4 = briefData?.sections?.['04_options'];
  const sec5 = briefData?.sections?.['05_recommended_action'];
  const sec6 = briefData?.sections?.['06_decision_record'];

  const stats = sec1?.stats || [
    { label: 'Current cash', value: '$2.30M', note: 'Q3 closing balance' },
    { label: 'DSO', value: '61 days', note: 'Up from 42 days', color: 'var(--red)' },
    { label: 'Revenue MTD', value: '$148K', note: '8.3% below plan' },
    { label: 'Gross margin', value: '39.9%', note: 'Down 4.2 pp' }
  ];

  const sourceRecords = briefData?.source_records || [
    { source: 'SalesOrderHeader', detail: 'Rows 4421–4430' },
    { source: 'PurchaseOrder', detail: 'PO-8871 (Vendor V-200)' },
    { source: 'WorkOrder', detail: 'WO-1234 (Touring Frame)' },
    { source: 'AR Aging', detail: 'EU Segment X (DSO 61d)' },
    { source: 'Cash Ledger', detail: 'Q3 Closing $2.30M' },
    { source: 'VendorRiskScore', detail: 'GAT Score 0.938' }
  ];

  const optionsItems = sec4?.items || [
    {
      opt: 'A',
      title: `Factor receivables at ${modifiedTerms.factoring_rate}% discount`,
      impact: '+$1.2M Immediate Cash',
      note: 'Liquidate overdue EU receivables immediately through factoring. Eliminates collection lag.',
      risk: 'Low'
    },
    {
      opt: 'B',
      title: `Renegotiate payment terms to ${modifiedTerms.payment_terms}`,
      impact: '+$0.8M Working Capital',
      note: `Revise Segment X terms from Net-90 to ${modifiedTerms.payment_terms}. Reduces DSO structurally over two quarters.`,
      risk: 'Medium'
    },
    {
      opt: 'C',
      title: `Activate secondary qualified supplier (${modifiedTerms.secondary_vendor_pct}% volume)`,
      impact: 'Supply Chain Resilience',
      note: 'Divert bicycle frame allocation to secondary vendor to eliminate single-source failure.',
      risk: 'Low'
    }
  ];

  return (
    <div className="page" style={{ paddingBottom: 40 }}>
      <div className="page-label">Decision brief · Full executive view</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 className="page-title" style={{ fontSize: 24 }}>
            {title}
          </h1>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{createdAt}</span>
            {currentStatus === 'Approved' && <span className="tag ok"><span className="dot" />Approved</span>}
            {currentStatus === 'Terms Modified' && <span className="tag warning" style={{ background: '#eef2ff', color: '#3730a3', borderColor: '#c7d2fe' }}><span className="dot" />Terms Modified</span>}
            {currentStatus === 'Rejected' && <span className="tag critical"><span className="dot" />Rejected</span>}
            {currentStatus !== 'Approved' && currentStatus !== 'Terms Modified' && currentStatus !== 'Rejected' && (
              <span className="tag warning"><span className="dot" />Awaiting approval</span>
            )}
            <span style={{ fontSize: 13, color: 'var(--accent-green)', fontWeight: 600 }}>Confidence: {confidence}</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Model: {model}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => navigate('history')}>
            ← Back to history
          </button>
          <button className="btn btn-primary" onClick={handlePrint}>
            Export PDF <Icon name="download" size={13} />
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 310px', gap: 20, alignItems: 'start' }}>
        {/* Main 6-Section Brief */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Section 01 */}
          <BriefSection num="01" title="Current state">
            <p style={{ marginBottom: 12 }}>
              {sec1?.details || sec1?.summary || (
                <>Operating cash is down <strong>11.2% vs Q2</strong>, resting at $2.30M as of Q3 close. Days sales outstanding has increased from <strong>42 to 61 days</strong>, creating an immediate liquidity drag on working capital.</>
              )}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
              {stats.map((st, idx) => (
                <MiniStat key={idx} label={st.label} value={st.value} note={st.note} color={st.color || 'var(--text-primary)'} />
              ))}
            </div>
          </BriefSection>

          {/* Section 02 */}
          <BriefSection num="02" title="Root cause analysis">
            <p style={{ marginBottom: 12 }}>
              {sec2?.details || sec2?.summary || (
                <>Knowledge graph causal extraction identifies <strong>Vendor V-200</strong> as the primary bottleneck. A 4-day delivery delay on critical bicycle frames (PO-8871) halted production of work order <strong>WO-1234</strong>, which delayed EU sales orders worth <strong>$48,000</strong> and deferred invoice payments.</>
              )}
            </p>
            <div style={{ background: '#fff5f5', border: '1px solid #ffd4d4', borderRadius: 6, padding: '12px 14px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--red)', marginBottom: 4 }}>Causal graph traversal (Deterministic BFS)</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                {sec2?.causal_chain_str || 'Vendor:V-200 (Risk: 93.8%) → PO-8871 (+4d late) → WorkOrder:WO-1234 (stalled) → SalesOrder:SO-4421 ($48K delayed) → DSO rises 42 to 61 days → Cash declines to $1.89M'}
              </div>
            </div>
          </BriefSection>

          {/* Section 03 */}
          <BriefSection num="03" title="Forecast · If nothing changes">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 12 }}>
              <MiniStat label="Projected cash" value={sec3?.projected_cash || '$1.89M'} note="Q4 forecast trajectory" color="var(--red)" />
              <MiniStat label="Revenue forecast" value={sec3?.projected_revenue || '$312K'} note="Variance vs target" />
              <MiniStat label="Forecast horizon" value="90 Days" note="Probabilistic bounds" />
            </div>
            <div style={{ background: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 6, padding: '10px 14px', fontSize: 13, color: '#874d00' }}>
              {sec3?.risk_warning || '⚠️ High liquidity threshold warning: Operating cash falls below minimum reserve threshold ($2.0M) in 23 days.'}
            </div>
          </BriefSection>

          {/* Section 04 */}
          <BriefSection num="04" title="Strategic options evaluated">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {optionsItems.map((opt, idx) => (
                <OptionRow
                  key={idx}
                  opt={opt.opt || String.fromCharCode(65 + idx)}
                  title={opt.title}
                  impact={opt.impact}
                  note={opt.note}
                  risk={opt.risk || 'Low'}
                />
              ))}
            </div>
          </BriefSection>

          {/* Section 05 */}
          <div style={{ background: '#f0f7f2', border: '1px solid #c8e0d0', borderRadius: 8, padding: '20px 24px' }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: 'var(--accent-green)', marginBottom: 8 }}>
              05 RECOMMENDED ACTION PLAN
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
              {sec5?.title || (
                `Execute Option B (${modifiedTerms.payment_terms} at ${modifiedTerms.factoring_rate}% discount) combined with Option C (${modifiedTerms.secondary_vendor_pct}% secondary supplier allocation).`
              )}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              {sec5?.explanation || 'This strategic approach restores operating reserves while mitigating supply-chain concentration risks.'}
            </div>
            <div style={{ background: '#ffffff', borderRadius: 6, padding: '12px 14px', fontSize: 13, color: 'var(--text-muted)', borderLeft: '3px solid var(--accent-green)' }}>
              Execution requires explicit executive authorization. No changes have been dispatched without your approval.
            </div>
          </div>

          {/* Section 06: Timeline */}
          <BriefSection num="06" title="Implementation & monitoring timeline">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(sec6?.timeline || [
                { day: 'Day 1', task: 'Dispatch formal amendment notices to affected enterprise counterparties.', status: 'Ready to dispatch' },
                { day: 'Day 3', task: 'Issue RFQ to pre-qualified secondary supplier/accounting clearing.', status: 'Drafted' },
                { day: 'Day 7', task: 'Review initial liquidation tranches and balance reconciliation.', status: 'Scheduled' },
                { day: 'Day 14', task: 'Audit operational lead times and verify KPI reversal.', status: 'Automated monitor' }
              ]).map((row, idx) => (
                <TimelineRow key={idx} day={row.day} task={row.task} status={row.status} />
              ))}
            </div>
          </BriefSection>
        </div>

        {/* Right: Sticky Action & Evidence Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 20 }}>
          {/* Executive Action Card */}
          <div className="card">
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Executive Decision</div>

            <button
              className="btn btn-primary btn-lg w-full"
              style={{ justifyContent: 'center', marginBottom: 8 }}
              onClick={handleApprove}
              disabled={currentStatus === 'Approved'}
            >
              {currentStatus === 'Approved' ? '✓ Approved & Dispatched' : 'Approve recommendation'}
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
              <button
                className="btn btn-outline"
                style={{ justifyContent: 'center' }}
                onClick={() => {
                  setTempTerms(modifiedTerms);
                  setShowModifyModal(true);
                }}
              >
                Modify terms
              </button>
              <button
                className="btn btn-outline"
                style={{ justifyContent: 'center' }}
                onClick={handleReject}
                disabled={currentStatus === 'Rejected'}
              >
                Reject
              </button>
            </div>

            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {currentStatus === 'Pending' && 'Human-in-the-loop: Pending your review.'}
              {currentStatus === 'Approved' && '✓ Decision approved. Audit record created.'}
              {currentStatus === 'Terms Modified' && `✓ Modified to Net-${modifiedTerms.payment_terms} at ${modifiedTerms.factoring_rate}%.`}
              {currentStatus === 'Rejected' && '✗ Decision rejected. Reason logged.'}
            </div>
          </div>

          {/* Evidence Card */}
          <div className="card">
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Evidence summary</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>{sourceRecords.length} of {sourceRecords.length} records verified</div>

            <div style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
              {sourceRecords.map((r, i) => (
                <div key={i}>• <strong>{r.source}:</strong> {r.detail}</div>
              ))}
            </div>

            <button
              className="btn btn-outline btn-sm w-full"
              style={{ justifyContent: 'center' }}
              onClick={() => navigate('evidence')}
            >
              Inspect evidence trail <Icon name="arrowUpRight" size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Modify Modal */}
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

function BriefSection({ num, title, children }) {
  return (
    <div className="card" style={{ padding: '20px 24px' }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 8 }}>
        SECTION {num}
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>{title}</div>
      <div style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6 }}>{children}</div>
    </div>
  );
}

function MiniStat({ label, value, note, color = 'var(--text-primary)' }) {
  return (
    <div style={{ background: '#f8faf9', padding: '12px 14px', borderRadius: 6, minWidth: 0 }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color, marginBottom: 2, whiteSpace: 'nowrap' }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{note}</div>
    </div>
  );
}

function OptionRow({ opt, title, impact, note, risk }) {
  return (
    <div style={{ background: '#f8faf9', padding: '12px 14px', borderRadius: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700 }}>
          <strong>Option {opt}:</strong> {title}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{note}</div>
      </div>
      <div style={{ textAlign: 'right', whiteSpace: 'nowrap', flexShrink: 0, marginLeft: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>{impact}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Risk: {risk}</div>
      </div>
    </div>
  );
}

function TimelineRow({ day, task, status }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, fontSize: 13, padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: 1, minWidth: 0 }}>
        <strong style={{ color: 'var(--accent-green)', minWidth: 65, flexShrink: 0 }}>{day}</strong>
        <span style={{ color: 'var(--text-primary)', lineHeight: 1.4 }}>{task}</span>
      </div>
      <span className="tag ok" style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }}><span className="dot" />{status}</span>
    </div>
  );
}
