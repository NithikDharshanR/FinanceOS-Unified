import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { useApp } from '../context/AppContext';

export default function ErpCrmConsole() {
  const { showToast, twinVersion } = useApp();
  const [summary, setSummary] = useState(null);
  const [tables, setTables] = useState([]);
  const [activeTable, setActiveTable] = useState('Vendor');
  const [tableData, setTableData] = useState({ columns: [], rows: [], total: 0 });
  const [opportunities, setOpportunities] = useState([]);
  const [auditEvents, setAuditEvents] = useState([]);

  // Create PO form
  const [poVendorId, setPoVendorId] = useState(1492);
  const [poSubtotal, setPoSubtotal] = useState(18500);
  const [poNotes, setPoNotes] = useState('Secondary frame contingency order');

  // Create CRM Opportunity form
  const [oppAccount, setOppAccount] = useState('Nordic Bike Logistics');
  const [oppValue, setOppValue] = useState(84000);
  const [oppStage, setOppStage] = useState('Negotiation');

  const loadAll = useCallback(async () => {
    const [sumRes, oppRes, tblRes] = await Promise.all([
      api.getErpSummary(),
      api.getCrmOpportunities(),
      api.getErpTable(activeTable, 15),
    ]);
    if (sumRes) {
      setSummary(sumRes.summary);
      setTables(sumRes.tables || []);
      setAuditEvents(sumRes.audit_events || []);
    }
    if (oppRes?.opportunities) setOpportunities(oppRes.opportunities);
    if (tblRes) setTableData(tblRes);
  }, [activeTable]);

  useEffect(() => {
    loadAll();
  }, [loadAll, twinVersion]);

  const handleCreatePO = async (e) => {
    e.preventDefault();
    const vendorNum = parseInt(String(poVendorId).replace(/\D/g, ''), 10) || 1492;
    const res = await api.createPurchaseOrder(vendorNum, Number(poSubtotal), poNotes);
    if (res?.status === 'success') {
      showToast(`Live ERP PO-${res.purchase_order.purchase_order_id} persisted to SQLite!`, 'success');
      loadAll();
    }
  };

  const handleCreateOpp = async (e) => {
    e.preventDefault();
    const res = await api.createCrmOpportunity({
      account_name: oppAccount,
      territory: 'Europe',
      stage: oppStage,
      value_usd: Number(oppValue),
      owner: 'EU Enterprise Sales',
    });
    if (res?.status === 'success') {
      showToast(`Live CRM deal "${oppAccount}" persisted to SQLite!`, 'success');
      loadAll();
    }
  };

  return (
    <div className="page">
      <div className="page-label">Open-Source SQLite + SQLAlchemy + AdventureWorks</div>
      <h1 className="page-title">Live ERP &amp; CRM Console</h1>
      <p className="page-sub">
        Real AdventureWorks dataset loaded into persistent relational ERP/CRM tables. Writes update the Digital Twin and trigger real-time WebSocket updates.
      </p>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-4" style={{ marginBottom: 22 }}>
          <div className="metric-card">
            <div className="metric-label">Sales Orders (ERP)</div>
            <div className="metric-value">{summary.sales_orders_total?.toLocaleString()}</div>
            <div className="metric-delta ok">Revenue: ${(summary.total_erp_revenue / 1e6).toFixed(1)}M</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Purchase Orders</div>
            <div className="metric-value">{summary.purchase_orders_total?.toLocaleString()}</div>
            <div className="metric-delta neutral">Spend: ${(summary.total_procurement_spend / 1e6).toFixed(1)}M</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Work Orders &amp; Inventory</div>
            <div className="metric-value">{summary.work_orders_total?.toLocaleString()}</div>
            <div className="metric-delta neutral">Stock Units: {summary.inventory_units?.toLocaleString()}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">CRM Customers &amp; Vendors</div>
            <div className="metric-value">{summary.customers_total?.toLocaleString()}</div>
            <div className="metric-delta ok">{summary.vendors_total} Active Vendors</div>
          </div>
        </div>
      )}

      {/* Live Transaction Forms */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 24 }}>
        <form className="card" onSubmit={handleCreatePO}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>📦 Create Live ERP Purchase Order</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Vendor ID</label>
              <input className="input" type="text" placeholder="1492 or V-200" value={poVendorId} onChange={(e) => setPoVendorId(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Subtotal ($ USD)</label>
              <input className="input" type="number" value={poSubtotal} onChange={(e) => setPoSubtotal(e.target.value)} />
            </div>
          </div>
          <input className="input" value={poNotes} onChange={(e) => setPoNotes(e.target.value)} placeholder="PO Notes" style={{ marginBottom: 10 }} />
          <button className="btn btn-primary btn-sm" type="submit">Write PO to SQLite ERP →</button>
        </form>

        <form className="card" onSubmit={handleCreateOpp}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>🤝 Create Live CRM Opportunity</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Account Name</label>
              <input className="input" value={oppAccount} onChange={(e) => setOppAccount(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Deal Value ($)</label>
              <input className="input" type="number" value={oppValue} onChange={(e) => setOppValue(e.target.value)} />
            </div>
          </div>
          <select className="input" value={oppStage} onChange={(e) => setOppStage(e.target.value)} style={{ marginBottom: 10 }}>
            <option value="Qualification">Qualification</option>
            <option value="Proposal">Proposal</option>
            <option value="Negotiation">Negotiation</option>
            <option value="At Risk">At Risk</option>
          </select>
          <button className="btn btn-primary btn-sm" type="submit">Add Deal to SQLite CRM →</button>
        </form>
      </div>

      {/* Table Browser */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Live AdventureWorks SQL Table Inspector</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total rows in {activeTable}: {tableData.total?.toLocaleString()}</div>
          </div>
          <select className="input" value={activeTable} onChange={(e) => setActiveTable(e.target.value)} style={{ width: 220 }}>
            {tables.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8faf9', textAlign: 'left' }}>
                {(tableData.columns || []).slice(0, 7).map((col) => (
                  <th key={col} style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)' }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(tableData.rows || []).map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  {(tableData.columns || []).slice(0, 7).map((col) => (
                    <td key={col} style={{ padding: '7px 10px' }}>{String(row[col] ?? '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRM Pipeline + Audit */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 18 }}>
        <div className="card">
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Active CRM Pipeline ({opportunities.length} deals)</div>
          {opportunities.slice(0, 6).map((o) => (
            <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: 12 }}>
              <div>
                <strong>{o.account_name}</strong>
                <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{o.territory} · {o.stage}</div>
              </div>
              <div style={{ fontWeight: 700, color: o.stage === 'At Risk' ? 'var(--red)' : 'var(--accent-green)' }}>
                ${o.value_usd?.toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Live ERP/CRM Audit Stream</div>
          {auditEvents.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Create a PO, CRM deal, or approve a decision to see real-time audit logs.</div>
          ) : (
            auditEvents.map((ev) => (
              <div key={ev.id} style={{ padding: '7px 0', borderBottom: '1px solid #f0f0f0', fontSize: 12 }}>
                <strong>[{ev.system}] {ev.action}</strong> · {ev.entity}
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ev.details} · {ev.created_at}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
