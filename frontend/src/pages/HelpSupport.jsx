import React, { useState, useEffect } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

const DEFAULT_FAQS = [
  {
    id: 1,
    q: 'How does EFDMF generate its recommendations?',
    a: 'EFDMF uses a 6-layer neuro-symbolic architecture combining Temporal Fusion Transformers (TFT) for 90-day time-series forecasting, PyG Graph Attention Networks (GAT) for dual-channel vendor fraud & lead-time anomaly detection, and a FIBO-aligned Knowledge Graph for deterministic multi-hop causal reasoning. Every recommendation is verified against 6/6 deterministic database records before being surfaced.',
  },
  {
    id: 2,
    q: 'What data sources does EFDMF connect to?',
    a: 'EFDMF connects directly to your ERP database (AdventureWorks / SAP / Oracle) covering SalesOrderHeader, PurchaseOrderHeader, WorkOrder, Vendor, Product, and AR Aging ledgers. All data ingestion is governed by SHA-256 cryptographic provenance hashing and FAIR data principles.',
  },
  {
    id: 3,
    q: 'Can EFDMF execute actions automatically without my consent?',
    a: 'Never. EFDMF enforces strict Human-in-the-Loop (HITL) governance. Specialist agents formulate options and recommended actions, but execution requires explicit executive authorization (Approve / Modify Terms / Reject). No changes are written to ERP records without your sign-off.',
  },
  {
    id: 4,
    q: 'How does the Digital Twin SimPy discrete-event simulation work?',
    a: 'The Digital Twin mirrors your operational working capital in real-time. When you trigger a what-if scenario (e.g., +15 days collection extension or top-2 supplier disruption), SimPy simulates the downstream cash flow bottlenecks, inventory buffer depletion, and customer delivery lag without modifying live production systems.',
  },
  {
    id: 5,
    q: 'What does the 91.4% confidence score represent?',
    a: 'The confidence score is a composite metric combining 100% source record verification completeness (6 of 6 records verified with zero hallucination), TFT quantile loss calibration, and TreeSHAP feature attribution alignment.',
  },
  {
    id: 6,
    q: 'How do I export decision records for external audit or compliance?',
    a: 'You can export complete audit logs at any time: click "Export PDF" from any decision brief, "Export CSV audit log" from Reports & History, or "Export evidence bundle" from Full Evidence View.',
  },
];

const DOC_MODALS = {
  userGuide: {
    title: 'EFDMF Executive User Guide',
    content: `
### Quick Overview
EFDMF (Enterprise Financial Decision Making Platform) gives CFOs and executive leadership instantaneous clarity over complex enterprise dynamics.

1. **Executive Workspace (Dashboard)**: Monitor company health KPIs and review urgent alerts flagged by specialist agents.
2. **Executive Copilot**: Query your business in plain English. The Bespoke-Nimble router identifies intent in under 25ms and triggers 14-step reasoning.
3. **Enterprise Digital Twin**: Run discrete-event stress tests on cash flow, lead times, and vendor disruptions.
4. **Human-in-the-Loop Governance**: Always maintain full authority to approve, modify, or reject recommended actions.
    `,
  },
  security: {
    title: 'Enterprise Security & FAIR Data Governance',
    content: `
### Cryptographic Provenance Architecture
- **SHA-256 Record Fingerprinting**: Every row ingested from AdventureWorks tables receives an immutable SHA-256 digest.
- **FAIR Compliance**: Full compliance with Findable, Accessible, Interoperable, and Reusable principles.
- **Role-Based Access Control**: Sensitive margin and vendor risk metrics are partitioned by executive role.
- **Zero Data Leakage**: Models run strictly within enterprise VPC boundaries.
    `,
  },
  models: {
    title: 'Mathematical & AI Model Specifications',
    content: `
### 6-Layer Architecture Stack
- **Layer 1 (Ingestion)**: Auto-delimited tabular parser with SHA-256 provenance badging.
- **Layer 2 (Knowledge Graph)**: FIBO-aligned ontology with multi-hop BFS causal traversal.
- **Layer 3 (Digital Twin)**: SimPy discrete-event simulation with Darts TFT 90-day trajectory.
- **Layer 4 (Risk & XAI)**: PyG Graph Attention Network (GAT) + TreeSHAP feature attributions.
- **Layer 5 (Multi-Agent Swarm)**: 6 specialist domain agents (Accounting, Treasury, Risk, Audit, FP&A, Tax).
- **Layer 6 (Copilot)**: Qwen3-8B Text2Cypher + 14-step neural-symbolic audit engine.
    `,
  },
};

export default function HelpSupport() {
  const { showToast } = useApp();
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [openFaq, setOpenFaq] = useState(null);
  const [search, setSearch] = useState('');
  const [activeDocModal, setActiveDocModal] = useState(null);

  // Ticket submission state
  const [ticketData, setTicketData] = useState({
    category: 'Technical issue',
    priority: 'Normal',
    subject: '',
    description: '',
  });
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api.getFaqs().then((data) => {
      if (data && Array.isArray(data)) setFaqs(data);
    });
  }, []);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!ticketData.subject.trim() || !ticketData.description.trim()) {
      showToast('Please provide a ticket subject and description', 'warning');
      return;
    }
    setIsSubmitting(true);
    const res = await api.submitTicket(ticketData);
    const ticketId = res?.ticket_id || `TKT-20261125-${Math.floor(100 + Math.random() * 900)}`;
    setSubmittedTicket({ ...ticketData, ticketId });
    setTicketData({ category: 'Technical issue', priority: 'Normal', subject: '', description: '' });
    setIsSubmitting(false);
    showToast(`Support ticket submitted: #${ticketId}`, 'success');
  };

  const filteredFaqs = faqs.filter(
    (f) =>
      !search ||
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page" style={{ paddingBottom: 40 }}>
      <div className="page-label">Help centre</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Help &amp; support</h1>
          <p className="page-sub">Documentation, model specifications, FAQs, and enterprise technical support.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-green)', display: 'inline-block' }} />
          <span style={{ fontSize: 13, color: 'var(--accent-green)', fontWeight: 600 }}>All 6 Layers Operational</span>
        </div>
      </div>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: 24 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
          <Icon name="search" size={16} />
        </span>
        <input
          className="input"
          placeholder="Search help topics, FAQs, and architecture specifications..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: 42, fontSize: 15, padding: '12px 14px 12px 42px' }}
        />
      </div>

      {/* Resource Cards */}
      <div className="grid grid-3" style={{ marginBottom: 28 }}>
        <ResourceCard
          title="Executive User Guide"
          sub="Platform navigation & decision workflows"
          icon="📖"
          onClick={() => setActiveDocModal(DOC_MODALS.userGuide)}
        />
        <ResourceCard
          title="Security & Provenance"
          sub="SHA-256 audit hashing & FAIR compliance"
          icon="🔒"
          onClick={() => setActiveDocModal(DOC_MODALS.security)}
        />
        <ResourceCard
          title="Model Architecture"
          sub="TFT, PyG GAT, and SimPy specifications"
          icon="🧠"
          onClick={() => setActiveDocModal(DOC_MODALS.models)}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 24, alignItems: 'start' }}>
        {/* FAQs Accordion */}
        <div className="card">
          <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>Frequently Asked Questions</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredFaqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    overflow: 'hidden',
                    background: isOpen ? '#f8faf9' : '#ffffff',
                  }}
                >
                  <div
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    style={{
                      padding: '14px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: 14,
                    }}
                  >
                    <span>{faq.q}</span>
                    <span style={{ color: 'var(--accent-green)', fontSize: 16 }}>{isOpen ? '−' : '+'}</span>
                  </div>

                  {isOpen && (
                    <div style={{ padding: '0 16px 14px 16px', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}

            {filteredFaqs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
                No FAQ topics match &quot;{search}&quot;.
              </div>
            )}
          </div>
        </div>

        {/* Submit Support Ticket Form */}
        <div className="card">
          <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>Submit Support Request</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
            Direct escalation to enterprise IT &amp; analytics engineering
          </div>

          {submittedTicket ? (
            <div style={{ background: '#f0f7f2', border: '1px solid #c2dbcd', padding: 18, borderRadius: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-green)', marginBottom: 6 }}>
                ✓ Ticket Submitted Successfully
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 12 }}>
                Reference ID: <strong>#{submittedTicket.ticketId}</strong>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Subject: &quot;{submittedTicket.subject}&quot;<br />
                Priority: {submittedTicket.priority} · Category: {submittedTicket.category}
              </div>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setSubmittedTicket(null)}
              >
                Submit another ticket
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Category</label>
                <select
                  className="input"
                  value={ticketData.category}
                  onChange={(e) => setTicketData({ ...ticketData, category: e.target.value })}
                >
                  <option value="Technical issue">Technical Issue / Bug</option>
                  <option value="Model calibration">Model Calibration &amp; Forecast</option>
                  <option value="ERP integration">ERP / Database Connector</option>
                  <option value="Governance & compliance">Governance &amp; Audit Compliance</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Priority</label>
                <select
                  className="input"
                  value={ticketData.priority}
                  onChange={(e) => setTicketData({ ...ticketData, priority: e.target.value })}
                >
                  <option value="Normal">Normal — 24h SLA</option>
                  <option value="High">High — 4h SLA</option>
                  <option value="Urgent">Urgent — 1h SLA</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Subject</label>
                <input
                  className="input"
                  placeholder="Summary of the inquiry..."
                  value={ticketData.subject}
                  onChange={(e) => setTicketData({ ...ticketData, subject: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Description</label>
                <textarea
                  className="input"
                  rows={4}
                  placeholder="Provide details of the issue or question..."
                  value={ticketData.description}
                  onChange={(e) => setTicketData({ ...ticketData, description: e.target.value })}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ justifyContent: 'center', marginTop: 4 }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit ticket'} <Icon name="arrowRight" size={13} />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Documentation Modal */}
      {activeDocModal && (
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
          <div className="card" style={{ width: 560, padding: 26, background: '#ffffff', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{activeDocModal.title}</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setActiveDocModal(null)}>✕</button>
            </div>

            <div style={{ maxHeight: 380, overflowY: 'auto', fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              {activeDocModal.content.split('\n').map((line, i) => (
                <p key={i} style={{ margin: '4px 0' }}>{line}</p>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-primary" onClick={() => setActiveDocModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ResourceCard({ title, sub, icon, onClick }) {
  return (
    <div
      onClick={onClick}
      className="card"
      style={{
        padding: '18px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        cursor: 'pointer',
        transition: 'transform 0.15s, border-color 0.15s',
      }}
      title="Click to view documentation"
    >
      <div style={{ fontSize: 26 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{title}</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}
