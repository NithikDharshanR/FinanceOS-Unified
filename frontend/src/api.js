/**
 * EFDMF FinanceOS — Unified API Client
 * Connects frontend UI to FastAPI intelligence backend, SQLite ERP/CRM, and Full Enterprise DT.
 */
export const API_BASE = (typeof window !== 'undefined' && window.location.port === '5173')
  ? 'http://localhost:8000/api'
  : '/api';

async function request(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`[EFDMF API] Fallback active for ${endpoint}:`, err.message);
    return null;
  }
}

export const api = {
  // Roles
  getRoles: () => request('/roles'),
  getRole: (role) => request(`/roles/${role}`),

  // Overview
  getOverview: (role = 'CFO') => request(`/overview?role=${encodeURIComponent(role)}`),

  // Alerts
  getAlerts: (severity = 'all', agent = 'all', sort = 'severity', role = 'CFO') =>
    request(`/alerts?severity=${severity}&agent=${agent}&sort=${sort}&role=${encodeURIComponent(role)}`),
  acknowledgeAlert: (id) => request(`/alerts/${id}/acknowledge`, { method: 'POST' }),
  dismissAlert: (id) => request(`/alerts/${id}/dismiss`, { method: 'POST' }),
  restoreAlert: (id) => request(`/alerts/${id}/restore`, { method: 'POST' }),
  createAlert: (payload) => request('/alerts', { method: 'POST', body: JSON.stringify(payload) }),

  // Digital Twin
  getDigitalTwinState: () => request('/digital-twin/state'),
  getFullTwinState: () => request('/digital-twin/full-state'),
  simulateScenario: (collection_extension, supplier_loss, custom_days = 15) =>
    request('/digital-twin/simulate', {
      method: 'POST',
      body: JSON.stringify({
        collection_extension,
        supplier_loss,
        custom_days: Number(custom_days) || 15,
      }),
    }),
  runEnterpriseScenario: (scenario, params = {}) =>
    request('/digital-twin/enterprise-scenario', {
      method: 'POST',
      body: JSON.stringify({ scenario, params }),
    }),

  // Knowledge Graph
  getGraphSubgraph: (limit = 30) => request(`/graph/subgraph?limit=${limit}`),
  getNodeDetails: (nodeId) => request(`/graph/node/${encodeURIComponent(nodeId)}`),

  // Copilot (Mode A)
  queryCopilot: (query, role = 'CFO') =>
    request('/copilot/query', {
      method: 'POST',
      body: JSON.stringify({ query, role }),
    }),
  submitAction: (action, details = {}) =>
    request('/copilot/action', {
      method: 'POST',
      body: JSON.stringify({
        action,
        brief_id: details.brief_id !== undefined ? details.brief_id : null,
        notes: details.notes || '',
        terms: details.terms || null,
      }),
    }),

  // Personal Chat (Mode B)
  sendPersonalChat: (message, role = 'CFO', session_id = 'default', notes = '') =>
    request('/chat/send', {
      method: 'POST',
      body: JSON.stringify({ message, role, session_id, notes }),
    }),
  getPersonalChatHistory: (session_id = 'all', limit = 50) =>
    request(`/chat/history?session_id=${encodeURIComponent(session_id)}&limit=${limit}`),
  saveChatNote: (id, notes) =>
    request('/chat/note', {
      method: 'POST',
      body: JSON.stringify({ id, notes }),
    }),

  // ERP & CRM Live DB
  getErpSummary: () => request('/erp/summary'),
  getErpTable: (tableName, limit = 25, search = '') =>
    request(`/erp/table/${encodeURIComponent(tableName)}?limit=${limit}&search=${encodeURIComponent(search)}`),
  createPurchaseOrder: (vendor_id, subtotal, notes = '') =>
    request('/erp/purchase-order', {
      method: 'POST',
      body: JSON.stringify({ vendor_id, subtotal, notes }),
    }),
  getCrmOpportunities: () => request('/crm/opportunities'),
  createCrmOpportunity: (payload) =>
    request('/crm/opportunities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // History & Briefs
  getHistory: (status = 'all', search = '') =>
    request(`/history?status=${status}&search=${encodeURIComponent(search)}`),
  getFullBrief: (id = 1) => request(`/history/full-brief?id=${id}`),

  // Evidence
  getEvidence: () => request('/evidence'),

  // Help & Support
  getFaqs: () => request('/help/faqs'),
  submitTicket: (ticket) =>
    request('/help/ticket', {
      method: 'POST',
      body: JSON.stringify(ticket),
    }),
};
