import React, { useState, useEffect, useCallback } from 'react';
import { Icon } from '../icons';
import { api } from '../api';
import { useApp } from '../context/AppContext';

const CHAIN_NODE_DETAILS = {
  vendor: {
    id: 'Vendor:V-200',
    title: 'Vendor V-200 (Continental Parts Ltd)',
    type: 'External Supplier · Critical Component Supplier',
    riskScore: '93.8% (PyG GAT Anomaly Flagged)',
    leadTimeVariance: '+4.2 days above contractual SLA',
    affectedPOs: ['PO-8871 ($48,200)', 'PO-8894 ($12,400)'],
    action: 'Activate secondary qualified vendor for bike frames to mitigate single-source failure.',
  },
  workOrder: {
    id: 'WorkOrder:WO-1234',
    title: 'Work Order WO-1234 (Touring-1000 Assembly)',
    type: 'Internal Assembly Line · EU Production Batch',
    riskScore: 'Delayed (Bottleneck: Missing Frames from V-200)',
    leadTimeVariance: '7 days work-in-progress idle time',
    affectedPOs: ['WO-1234', 'WO-1235', 'WO-1236'],
    action: 'Expedite frame delivery or reallocate assembly crew to Road-500 series.',
  },
  salesOrder: {
    id: 'SalesOrder:SO-4421',
    title: 'EU Sales Orders (SO-4421 through SO-4430)',
    type: 'Customer Fulfillment · Enterprise Fleet Order',
    riskScore: '$48,000 delayed revenue recognition',
    leadTimeVariance: '14 days past promised delivery date',
    affectedPOs: ['SO-4421 to SO-4430 (Segment X EU)'],
    action: 'Notify EU distributors and negotiate temporary Net-45 factoring coverage.',
  },
  collections: {
    id: 'CashPosition:CASH-Q3',
    title: 'Cash Collections & Working Capital',
    type: 'Treasury & Liquidity Pool',
    riskScore: 'DSO extended from 42 to 61 days',
    leadTimeVariance: '19 days collection lag',
    affectedPOs: ['Q3 Operating Liquidity: $2.30M -> $1.89M Dec Forecast'],
    action: 'Execute AR receivables factoring at 1.5% to inject $1.2M immediate liquidity.',
  },
};

const DOMAINS = [
  { id: 'overview', label: 'All Enterprise' },
  { id: 'financial', label: 'Financial' },
  { id: 'operational', label: 'Operations' },
  { id: 'supply_chain', label: 'Supply Chain' },
  { id: 'hr', label: 'HR & People' },
  { id: 'customer', label: 'Customer & CRM' },
  { id: 'compliance', label: 'Compliance & Tax' },
];

const ENTERPRISE_SCENARIOS = [
  { id: 'revenue_shock', label: 'Revenue Shock (%)', paramKey: 'shock_pct', min: 5, max: 40, defaultVal: 15, unit: '%' },
  { id: 'headcount_reduction', label: 'Headcount Reduction (%)', paramKey: 'reduction_pct', min: 5, max: 30, defaultVal: 10, unit: '%' },
  { id: 'price_increase', label: 'Price Increase (%)', paramKey: 'price_pct', min: 2, max: 20, defaultVal: 5, unit: '%' },
  { id: 'market_expansion', label: 'APAC Expansion ($M)', paramKey: 'investment_m', min: 1, max: 8, defaultVal: 2.5, step: 0.5, unit: 'M' },
  { id: 'compliance_breach', label: 'Regulatory Breach Stress Test', paramKey: null },
];

export default function DigitalTwin() {
  const {
    twinScenario, setTwinScenario,
    customDays, setCustomDays,
    supplierLoss, setSupplierLoss,
    simulationResult, setSimulationResult,
    twinVersion, showToast, navigate,
  } = useApp();

  const [activeDomain, setActiveDomain] = useState('overview');
  const [fullState, setFullState] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [inspectedNode, setInspectedNode] = useState(null);

  // Enterprise multi-domain simulator state
  const [selectedEntScenario, setSelectedEntScenario] = useState('revenue_shock');
  const [entParamVal, setEntParamVal] = useState(15);
  const [entResult, setEntResult] = useState(null);

  const loadFullState = useCallback(async () => {
    const data = await api.getFullTwinState();
    if (data) setFullState(data);
  }, []);

  useEffect(() => {
    loadFullState();
  }, [loadFullState, twinVersion]);

  const runSimulation = async (
    chosenScenario = twinScenario,
    chosenSupplier = supplierLoss,
    days = customDays
  ) => {
    setIsSimulating(true);
    const effectiveDays = chosenScenario === 'Custom' ? days : parseInt(chosenScenario) || 15;
    const res = await api.simulateScenario(chosenScenario, chosenSupplier, effectiveDays);
    if (res) {
      setSimulationResult(res);
      showToast(`SimPy Complete: Projected cash ${res.projected_cash} (${res.decline_pct}% decline)`, 'info');
    }
    setIsSimulating(false);
  };

  const runEnterpriseShock = async (scenarioId = selectedEntScenario, val = entParamVal) => {
    const cfg = ENTERPRISE_SCENARIOS.find((s) => s.id === scenarioId);
    const params = cfg?.paramKey ? { [cfg.paramKey]: val } : {};
    const res = await api.runEnterpriseScenario(scenarioId, params);
    if (res) {
      setEntResult(res);
      showToast(`Enterprise DT modeled: ${cfg?.label || scenarioId}`, 'info');
    }
  };

  useEffect(() => {
    if (!simulationResult) runSimulation(twinScenario, supplierLoss, customDays);
    if (!entResult) runEnterpriseShock('revenue_shock', 15);
  }, []);

  const currentResult = simulationResult || {
    scenario_name: '15-day extension in collections',
    initial_cash: '$2.30M',
    projected_cash: '$2.04M',
    decline_pct: 11.2,
    liquidity_risk: 'High',
    revenue_impact_formatted: '–$42,000',
    note: 'SimPy discrete-event simulation',
  };

  const fin = fullState?.financial || {};
  const ops = fullState?.operational || {};
  const sc = fullState?.supply_chain || {};
  const hr = fullState?.hr || {};
  const cust = fullState?.customer || {};
  const comp = fullState?.compliance || {};

  return (
    <div className="page">
      <div className="page-label">Full 6-Domain Enterprise Virtual Twin</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <h1 className="page-title">Enterprise digital twin</h1>
          <p className="page-sub">Live 360° virtual model across Finance, Operations, Supply Chain, HR, Customers &amp; Compliance.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
            Last synced · {fullState?.last_synced || 'Live'}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              loadFullState();
              runSimulation(twinScenario, supplierLoss, customDays);
              runEnterpriseShock(selectedEntScenario, entParamVal);
            }}
            disabled={isSimulating}
          >
            {isSimulating ? 'Simulating...' : 'Sync & Re-Simulate'} <Icon name="arrowRight" size={13} />
          </button>
        </div>
      </div>

      {/* Domain Tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {DOMAINS.map((d) => (
          <button
            key={d.id}
            className={`btn btn-sm ${activeDomain === d.id ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: 20 }}
            onClick={() => setActiveDomain(d.id)}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Financial */}
      {(activeDomain === 'overview' || activeDomain === 'financial') && (
        <>
          <div className="section-header"><div className="section-title">1. Financial State (FIBO Ledger Mirror)</div></div>
          <div className="grid grid-4" style={{ marginBottom: 20 }}>
            <StateCard label="Cash balance" value={fin.cash?.value || '$2.30M'} delta={fin.cash?.delta || '↓ 11.2% vs Q2'} deltaType="down" />
            <StateCard label="EBITDA" value={fin.ebitda?.value || '$18.4M'} delta={fin.ebitda?.delta || 'Margin 12.4%'} deltaType="down" />
            <StateCard label="AR aging" value={fin.ar_aging?.value || '$892K'} delta={fin.ar_aging?.overdue_risk || '$251K overdue'} deltaType="risk" />
            <StateCard label="Gross margin" value={fin.gross_margin?.value || '39.9%'} delta={fin.gross_margin?.delta || '↓ 4.2pp'} deltaType="down" />
          </div>
        </>
      )}

      {/* Operations */}
      {(activeDomain === 'overview' || activeDomain === 'operational') && (
        <>
          <div className="section-header"><div className="section-title">2. Operational State (ERP Production &amp; Working Capital)</div></div>
          <div className="grid grid-4" style={{ marginBottom: 20 }}>
            <StateCard label="Inventory buffer" value={ops.inventory?.value || '$1.1M'} delta="● Turnover 4.2x · 87 DOH" deltaType="ok" />
            <StateCard label="Days sales outstanding" value={ops.dso?.value || '61 days'} delta="● High risk · Up from 42d" deltaType="risk" />
            <StateCard label="Production capacity" value={ops.production?.value || '78.4%'} delta={`Open WOs: ${ops.work_orders?.value || '47'} (12 delayed)`} deltaType="down" />
            <StateCard label="Monthly payroll burn" value={ops.payroll?.value || '$2.84M'} delta={`${ops.payroll?.headcount || 1284} employees`} deltaType="neutral" />
          </div>
        </>
      )}

      {/* Supply Chain */}
      {(activeDomain === 'overview' || activeDomain === 'supply_chain') && (
        <>
          <div className="section-header">
            <div className="section-title">3. Supply Chain Causal Topology</div>
            <div className="section-sub">Click any node to inspect delayed POs, ERP lead times, and root cause</div>
          </div>
          <div className="card" style={{ padding: '18px 20px', marginBottom: 20, background: '#ffffff' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr auto 1fr auto 1fr', gap: 8, alignItems: 'center' }}>
              <InteractiveNode title="Vendor V-200" sub="High risk · 4-day delay" subColor="var(--red)" tag="Disrupted" onClick={() => setInspectedNode(CHAIN_NODE_DETAILS.vendor)} />
              <Arrow />
              <InteractiveNode title="Work Order WO-1234" sub="Assembly held · Missing parts" subColor="var(--amber)" tag="Stalled" onClick={() => setInspectedNode(CHAIN_NODE_DETAILS.workOrder)} />
              <Arrow />
              <InteractiveNode title="EU Sales Orders" sub="$48K shipment delayed" subColor="var(--red)" tag="Delayed" onClick={() => setInspectedNode(CHAIN_NODE_DETAILS.salesOrder)} />
              <Arrow />
              <InteractiveNode title="Cash Collections" sub="DSO reaches 61 days" subColor="var(--red)" tag="Critical" onClick={() => setInspectedNode(CHAIN_NODE_DETAILS.collections)} />
            </div>
          </div>
        </>
      )}

      {/* HR & People */}
      {(activeDomain === 'hr' || activeDomain === 'overview') && (
        <>
          <div className="section-header"><div className="section-title">4. HR &amp; Workforce Allocation</div></div>
          <div className="grid grid-4" style={{ marginBottom: 20 }}>
            <StateCard label="Total headcount" value={hr.headcount?.value || '1,284'} delta={`Open reqs: ${hr.headcount?.open_positions || 24}`} deltaType="neutral" />
            <StateCard label="Attrition rate" value={hr.attrition?.value || '8.4%'} delta={`Risk dept: ${hr.attrition?.top_risk_dept || 'Engineering'}`} deltaType="down" />
            <StateCard label="Engineering burn" value={hr.payroll_by_dept?.Engineering?.monthly_cost || '$0.52M'} delta={`${hr.payroll_by_dept?.Engineering?.headcount || 182} engineers`} deltaType="neutral" />
            <StateCard label="Key person risk" value={hr.talent_risk?.value || 'Medium'} delta={`Succession: ${hr.talent_risk?.succession_coverage || '43%'}`} deltaType="down" />
          </div>
        </>
      )}

      {/* Customer & CRM */}
      {(activeDomain === 'customer' || activeDomain === 'overview') && (
        <>
          <div className="section-header"><div className="section-title">5. Customer &amp; CRM Risk Mirror</div></div>
          <div className="grid grid-4" style={{ marginBottom: 20 }}>
            <StateCard label="Concentration risk" value={cust.concentration?.value || 'HIGH'} delta={`Top 5 = ${cust.concentration?.top5_revenue_pct || '58%'} revenue`} deltaType="risk" />
            <StateCard label="Avg customer LTV" value={cust.clv?.value || '$48,200'} delta={cust.clv?.delta || '↑ 12% YoY'} deltaType="ok" />
            <StateCard label="Churn probability" value={cust.churn?.value || '12.4%'} delta={`At risk: ${cust.churn?.at_risk_revenue || '$214K'}`} deltaType="down" />
            <StateCard label="Enterprise mix" value={cust.segments?.Enterprise?.revenue_pct || '42%'} delta={`Margin ${cust.segments?.Enterprise?.margin || '44%'}`} deltaType="ok" />
          </div>
        </>
      )}

      {/* Compliance & Tax */}
      {(activeDomain === 'compliance' || activeDomain === 'overview') && (
        <>
          <div className="section-header"><div className="section-title">6. Compliance, Tax &amp; Fraud Posture</div></div>
          <div className="grid grid-4" style={{ marginBottom: 24 }}>
            <StateCard label="SOX compliance" value={comp.sox?.value || '98.1%'} delta={`Open findings: ${comp.sox?.open_findings || 4}`} deltaType="ok" />
            <StateCard label="EU VAT liability" value={comp.vat?.value || '$14,200'} delta={`Due: ${comp.vat?.filing_due || '15 Dec 2026'}`} deltaType="down" />
            <StateCard label="Fraud anomalies (30d)" value={comp.fraud?.value || '3 flagged'} delta="PyG GAT verified" deltaType="risk" />
            <StateCard label="Audit resolution avg" value={`${comp.audit_findings?.avg_resolution_days || 24} days`} delta={`Closed Q3: ${comp.audit_findings?.closed_this_quarter || 7}`} deltaType="neutral" />
          </div>
        </>
      )}

      {/* SimPy Cash & Supply Chain Stress Test */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) minmax(280px, 340px)', gap: 18, alignItems: 'start', marginBottom: 24 }}>
        <div className="card">
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>SimPy Cash &amp; Supply Chain Stress Test</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Simulate receivables lag and supplier failures via SimPy discrete-event engine.
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Extend Collection Time</span>
              {twinScenario === 'Custom' && (
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>+{customDays} days</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              {['+5 days', '+10 days', '+15 days', 'Custom'].map((opt) => (
                <button
                  key={opt}
                  className={`btn btn-sm ${twinScenario === opt ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: '1 1 auto', minWidth: '70px', justifyContent: 'center' }}
                  onClick={() => { setTwinScenario(opt); runSimulation(opt, supplierLoss, customDays); }}
                >
                  {opt}
                </button>
              ))}
            </div>
            {twinScenario === 'Custom' && (
              <div style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 6, border: '1px solid #dbe6df' }}>
                <input
                  type="range" min="1" max="60" value={customDays}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setCustomDays(val);
                    runSimulation('Custom', supplierLoss, val);
                  }}
                  style={{ width: '100%' }}
                />
              </div>
            )}
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Supplier disruption shock</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Top 1', 'Top 2', 'Top 3', 'Vendor V-200'].map((opt) => (
                <button
                  key={opt}
                  className={`btn btn-sm ${supplierLoss === opt ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: '1 1 auto', minWidth: '75px', justifyContent: 'center' }}
                  onClick={() => { setSupplierLoss(opt); runSimulation(twinScenario, opt, customDays); }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ background: '#ffffff', border: '1px solid #c2dbcd' }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'var(--accent-green)', marginBottom: 6 }}>SIMPY PROJECTION</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>{currentResult.scenario_name}</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
            {currentResult.initial_cash || '$2.30M'} <span style={{ color: 'var(--text-muted)' }}>→</span>{' '}
            <span style={{ color: 'var(--red)' }}>{currentResult.projected_cash}</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--red)', marginBottom: 14 }}>
            Decline {currentResult.decline_pct}% · Risk: <strong>{currentResult.liquidity_risk}</strong>
          </div>
          <div style={{ height: 10, background: '#f0f0f0', borderRadius: 5, overflow: 'hidden', display: 'flex', marginBottom: 14 }}>
            <div style={{ width: `${Math.max(20, 100 - currentResult.decline_pct * 2)}%`, background: '#2d6a4f' }} />
            <div style={{ width: `${Math.min(80, currentResult.decline_pct * 2)}%`, background: '#c0392b' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{currentResult.note}</span>
            <strong style={{ color: 'var(--red)' }}>{currentResult.revenue_impact_formatted}</strong>
          </div>
        </div>
      </div>

      {/* Full Enterprise Multi-Domain Scenario Simulator */}
      <div className="card" style={{ background: '#f8faf9', border: '1px solid #c2dbcd' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Full Enterprise Multi-Domain Simulator</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Test Revenue Shocks, Workforce Changes, Pricing Elasticity, Market Expansion, or Compliance Risk.
            </div>
          </div>
          <span className="tag ok"><span className="dot" />Enterprise DT v2.0</span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {ENTERPRISE_SCENARIOS.map((scItem) => (
            <button
              key={scItem.id}
              className={`btn btn-sm ${selectedEntScenario === scItem.id ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                setSelectedEntScenario(scItem.id);
                const def = scItem.defaultVal ?? 15;
                setEntParamVal(def);
                runEnterpriseShock(scItem.id, def);
              }}
            >
              {scItem.label}
            </button>
          ))}
        </div>

        {(() => {
          const activeCfg = ENTERPRISE_SCENARIOS.find((s) => s.id === selectedEntScenario);
          return (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 18, alignItems: 'center' }}>
              <div style={{ background: '#fff', padding: 16, borderRadius: 8, border: '1px solid var(--border)' }}>
                {activeCfg?.paramKey ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                      <strong>{activeCfg.label}</strong>
                      <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>{entParamVal}{activeCfg.unit}</span>
                    </div>
                    <input
                      type="range"
                      min={activeCfg.min}
                      max={activeCfg.max}
                      step={activeCfg.step || 1}
                      value={entParamVal}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setEntParamVal(v);
                        runEnterpriseShock(selectedEntScenario, v);
                      }}
                      style={{ width: '100%', marginBottom: 12 }}
                    />
                  </>
                ) : (
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
                    Models regulatory penalty, remediation expenditure, and market valuation impact of a SOX/GDPR breach.
                  </div>
                )}
                <button className="btn btn-primary btn-sm w-full" style={{ justifyContent: 'center' }} onClick={() => runEnterpriseShock()}>
                  Run Enterprise Simulation
                </button>
              </div>

              <div style={{ background: '#fff', padding: 16, borderRadius: 8, border: '1px solid #d4e4da' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-green)', marginBottom: 8 }}>
                  SIMULATION IMPACT · CONFIDENCE {entResult?.confidence || '91.4%'}
                </div>
                <div style={{ fontSize: 13, marginBottom: 10, color: 'var(--text-primary)' }}>
                  {entResult?.impact?.narrative || 'Select a scenario to simulate enterprise-wide cascade.'}
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {entResult?.impact && Object.entries(entResult.impact).filter(([k]) => k !== 'narrative').map(([k, v]) => (
                    <div key={k} style={{ background: '#f8faf9', padding: '6px 10px', borderRadius: 6, fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>{k.replace(/_/g, ' ')}: </span>
                      <strong>{String(v)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Node Inspection Modal */}
      {inspectedNode && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
          <div className="card" style={{ width: 500, padding: 24, background: '#ffffff', boxShadow: '0 16px 36px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <span className="tag critical" style={{ marginBottom: 6 }}><span className="dot" />Causal Node</span>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{inspectedNode.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inspectedNode.type}</div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setInspectedNode(null)}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, marginBottom: 18 }}>
              <div style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 6 }}><strong>Risk Score:</strong> {inspectedNode.riskScore}</div>
              <div style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 6 }}><strong>Lead Time Variance:</strong> {inspectedNode.leadTimeVariance}</div>
              <div style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 6 }}><strong>Impacted Records:</strong> {inspectedNode.affectedPOs.join(', ')}</div>
              <div style={{ background: '#eef8f1', border: '1px solid #c2dbcd', padding: '10px 14px', borderRadius: 6 }}><strong>Recommended Action:</strong> {inspectedNode.action}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => setInspectedNode(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => { setInspectedNode(null); navigate('copilot', { query: `Inspect causal bottleneck for ${inspectedNode.title}`, autoRun: true }); }}>
                Investigate in Copilot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StateCard({ label, value, delta, deltaType }) {
  const color = { down: 'var(--red)', up: 'var(--red)', ok: 'var(--green-ok)', risk: 'var(--red)', neutral: 'var(--text-muted)' }[deltaType] || 'var(--text-muted)';
  return (
    <div className="metric-card">
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>{value}</div>
      <div style={{ fontSize: 12, color }}>{delta}</div>
    </div>
  );
}

function InteractiveNode({ title, sub, subColor = 'var(--text-secondary)', tag, onClick }) {
  return (
    <div onClick={onClick} style={{ padding: '12px 14px', borderRadius: 8, background: '#f8faf9', border: '1px solid #dce8e0', cursor: 'pointer' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{title}</div>
        <span style={{ fontSize: 10, background: '#fee2e2', color: '#991b1b', padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>{tag}</span>
      </div>
      <div style={{ fontSize: 12, color: subColor, marginTop: 2 }}>{sub}</div>
    </div>
  );
}

function Arrow() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
      <Icon name="arrowRight" size={14} />
    </div>
  );
}
