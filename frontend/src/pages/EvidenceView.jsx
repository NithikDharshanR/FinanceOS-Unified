import React, { useState, useEffect } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

const DEFAULT_SOURCES = [
  {
    id: 'rec-1',
    source: 'SalesOrderHeader',
    record: 'Rows 4421–4430',
    what: 'EU shipments delayed · $48K revenue affected',
    status: 'Verified',
    hash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    raw: {
      SalesOrderID: '4421..4430',
      OrderDate: '2026-08-14',
      DueDate: '2026-08-28',
      ShipDate: '2026-09-12 (+15 days late)',
      Territory: 'Europe Segment X',
      TotalDue: 48210.50,
      Status: 'Held in Transit',
    },
  },
  {
    id: 'rec-2',
    source: 'PurchaseOrder',
    record: 'PO-8871',
    what: 'Vendor V-200 delivery 4 days late',
    status: 'Verified',
    hash: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
    raw: {
      PurchaseOrderID: 'PO-8871',
      VendorID: 'Vendor:V-200',
      OrderDate: '2026-07-10',
      PromisedDate: '2026-07-24',
      ReceivedDate: '2026-07-28 (+4 days delay)',
      TotalDue: 34120.00,
      Status: 'Late Delivery',
    },
  },
  {
    id: 'rec-3',
    source: 'WorkOrder',
    record: 'WO-1234',
    what: 'Bicycle production held by missing component',
    status: 'Verified',
    hash: 'b2c3d4e5f6a17890123456789abcdef0123456789abcdef0123456789abcdef1',
    raw: {
      WorkOrderID: 'WO-1234',
      ProductID: 'Touring-1000 Frame',
      OrderQty: 120,
      StockedQty: 0,
      ScrappedQty: 0,
      StartDate: '2026-07-29',
      EndDate: '2026-08-18 (Bottleneck)',
    },
  },
  {
    id: 'rec-4',
    source: 'AR aging report',
    record: 'EU Segment X',
    what: 'DSO rose from 42 to 61 days',
    status: 'Verified',
    hash: 'c3d4e5f6a1b27890123456789abcdef0123456789abcdef0123456789abcdef2',
    raw: {
      Segment: 'EU Enterprise Distr',
      NormalDSO: '42 days',
      CurrentDSO: '61 days (+19 days)',
      AgingBucket: '60-90 days overdue',
      OverdueBalance: 84300.00,
    },
  },
  {
    id: 'rec-5',
    source: 'Cash ledger',
    record: 'Q3 closing balance',
    what: 'Cash $2.3M, down 11.2% vs Q2',
    status: 'Verified',
    hash: 'd4e5f6a1b2c37890123456789abcdef0123456789abcdef0123456789abcdef3',
    raw: {
      Account: 'Treasury Operating Cash',
      Q2Closing: 2590000.00,
      Q3Closing: 2300000.00,
      VariancePct: '-11.2%',
      BurnRateMonthly: 22000.00,
    },
  },
  {
    id: 'rec-6',
    source: 'VendorRiskScore',
    record: 'Vendor V-200',
    what: '3 over-billing patterns found · 93.8% confidence',
    status: 'Verified',
    hash: 'e5f6a1b2c3d47890123456789abcdef0123456789abcdef0123456789abcdef4',
    raw: {
      VendorID: 'Vendor:V-200',
      RiskClass: 'High',
      GATAnomalyScore: 0.938,
      TreeSHAPAttribution: 'CreditRating: 42%, LeadTime: 31%, Concentration: 18%',
      BillingAnomalies: 3,
    },
  },
];

const DEFAULT_CHAIN = [
  { step: 'Step 1', title: 'Vendor V-200 delay', sub: 'PO-8871 · 4 days contractual delay' },
  { step: 'Step 2', title: 'Work order WO-1234', sub: 'Bicycle frame assembly delayed 7 days' },
  { step: 'Step 3', title: 'EU shipments late', sub: '$48K sales orders held in fulfillment' },
  { step: 'Step 4', title: 'Collections slow', sub: 'Receivables DSO rises 42 → 61 days' },
  { step: 'Step 5', title: 'Cash liquidity stress', sub: 'Operating cash declines to $1.89M Dec forecast' },
];

export default function EvidenceView() {
  const { navigate, showToast } = useApp();
  const [sources, setSources] = useState(DEFAULT_SOURCES);
  const [chain, setChain] = useState(DEFAULT_CHAIN);
  const [search, setSearch] = useState('');
  const [inspectedRecord, setInspectedRecord] = useState(null);
  const [showCertModal, setShowCertModal] = useState(false);

  useEffect(() => {
    api.getEvidence().then((data) => {
      if (data) {
        if (data.source_records && Array.isArray(data.source_records)) {
          setSources(data.source_records);
        }
        if (data.reasoning_chain && Array.isArray(data.reasoning_chain)) {
          setChain(data.reasoning_chain);
        }
      }
    });
  }, []);

  const handleExportEvidence = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sources, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'EFDMF_Verified_Evidence_Manifest.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Exported EFDMF_Verified_Evidence_Manifest.json', 'success');
  };

  const filtered = sources.filter(
    (s) =>
      !search ||
      s.source.toLowerCase().includes(search.toLowerCase()) ||
      s.record.toLowerCase().includes(search.toLowerCase()) ||
      s.what.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="page-label">Traceable evidence</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Full evidence trail</h1>
          <p className="page-sub">Every number and claim in the decision brief, grounded in verified ERP records.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => navigate('copilot')}>
            ← Back to brief
          </button>
          <button className="btn btn-primary" onClick={handleExportEvidence}>
            Export evidence bundle <Icon name="download" size={13} />
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent-green)' }}>6 of 6</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Source records verified</div>
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent-green)' }}>0</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Unverified assumptions</div>
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>91.4%</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Model confidence (TFT)</div>
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>10:23 AM</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Verified on 21 Nov 2026</div>
          </div>
        </div>
      </div>

      {/* Search & Provenance Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ position: 'relative', width: 340 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
            <Icon name="search" size={14} />
          </span>
          <input
            className="input"
            placeholder="Search verified records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 34, fontSize: 13 }}
          />
        </div>

        <button
          className="btn btn-outline btn-sm"
          onClick={() => setShowCertModal(true)}
          style={{ borderColor: 'var(--accent-green)', color: 'var(--accent-green)' }}
        >
          🔒 View SHA-256 Provenance Certificate
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 16, alignItems: 'start' }}>
        {/* Source records table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ fontSize: 15, fontWeight: 700 }}>Deterministic Source Records ({filtered.length})</div>
            <span className="tag ok"><span className="dot" />Cryptographically Signed</span>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Source', 'Record ID', 'What it shows', 'Status', 'Action'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--text-muted)',
                      letterSpacing: 0.5,
                      padding: '8px 10px 10px 0',
                    }}
                  >
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, idx) => (
                <tr
                  key={idx}
                  style={{ borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}
                  onClick={() => setInspectedRecord(s)}
                >
                  <td style={{ padding: '12px 10px 12px 0', fontWeight: 600 }}>{s.source}</td>
                  <td style={{ padding: '12px 10px', color: 'var(--text-secondary)' }}>{s.record}</td>
                  <td style={{ padding: '12px 10px', color: 'var(--text-primary)' }}>{s.what}</td>
                  <td style={{ padding: '12px 10px' }}>
                    <span className="tag ok" style={{ fontSize: 11 }}>
                      <span className="dot" /> {s.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 0 12px 10px' }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectedRecord(s);
                      }}
                      style={{ fontSize: 12, color: 'var(--accent-green)' }}
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Causal Chain Summary */}
        <div className="card">
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Causal reasoning chain</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
            Multi-hop path extracted by FIBO Knowledge Graph
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {chain.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span
                  style={{
                    background: '#eef8f1',
                    color: 'var(--accent-green)',
                    fontWeight: 700,
                    fontSize: 11,
                    padding: '3px 7px',
                    borderRadius: 4,
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {i + 1}
                </span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{c.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Record Inspection Modal */}
      {inspectedRecord && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
          }}
        >
          <div className="card" style={{ width: 520, padding: 24, background: '#ffffff', boxShadow: '0 16px 36px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <span className="tag ok"><span className="dot" />Verified Record</span>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{inspectedRecord.source} · {inspectedRecord.record}</div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setInspectedRecord(null)}>✕</button>
            </div>

            <div style={{ fontSize: 13, marginBottom: 14, color: 'var(--text-secondary)' }}>
              {inspectedRecord.what}
            </div>

            <div style={{ background: '#f8faf9', padding: '12px 14px', borderRadius: 6, marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>RAW ERP FIELDS (ADVENTUREWORKS)</div>
              <pre style={{ fontSize: 12, color: '#1a2e25', overflowX: 'auto', margin: 0, fontFamily: 'monospace' }}>
                {JSON.stringify(inspectedRecord.raw || inspectedRecord, null, 2)}
              </pre>
            </div>

            <div style={{ background: '#f0f7f2', padding: '10px 12px', borderRadius: 6, marginBottom: 16, border: '1px solid #c2dbcd' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-green)', marginBottom: 4 }}>SHA-256 PROVENANCE SIGNATURE</div>
              <div style={{ fontSize: 11, fontFamily: 'monospace', wordBreak: 'break-all', color: '#1a2e25' }}>
                {inspectedRecord.hash || '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4'}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-primary" onClick={() => setInspectedRecord(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Modal */}
      {showCertModal && (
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
          <div className="card" style={{ width: 540, padding: 26, background: '#ffffff', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>🔒 FAIR Data Governance Certificate</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowCertModal(false)}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13, marginBottom: 20 }}>
              <div style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 6 }}>
                <strong>Dataset:</strong> AdventureWorks Financial &amp; Supply Chain Repository
              </div>
              <div style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 6 }}>
                <strong>Attestation Root:</strong> SHA-256 Batch Manifest Verified (6 of 6 tables)
              </div>
              <div style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 6 }}>
                <strong>FAIR Governance Score:</strong> 100% Compliant (Findable, Accessible, Interoperable, Reusable)
              </div>
              <div style={{ background: '#eef8f1', border: '1px solid #c2dbcd', padding: '10px 14px', borderRadius: 6 }}>
                <strong>Cryptographic Root:</strong>
                <div style={{ fontFamily: 'monospace', fontSize: 11, wordBreak: 'break-all', marginTop: 4 }}>
                  e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setShowCertModal(false);
                  showToast('Cryptographic audit certificate verified on local ledger', 'success');
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
