import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../api';

const AppContext = createContext(null);

const ROLES = [
  { id: 'CEO', name: 'Chief Executive Officer', icon: '👑' },
  { id: 'CFO', name: 'Chief Financial Officer', icon: '💰' },
  { id: 'COO', name: 'Chief Operating Officer', icon: '⚙️' },
  { id: 'CTO', name: 'Chief Technology Officer', icon: '🔧' },
  { id: 'CPO', name: 'Chief Product Officer', icon: '🎯' },
  { id: 'CRO', name: 'Chief Risk Officer', icon: '🛡️' },
  { id: 'BOARD', name: 'Board Member', icon: '🏛️' },
];

export function AppProvider({ children }) {
  // App Mode: 'decision' (Mode A) | 'chat' (Mode B)
  const [appMode, setAppMode] = useState('decision');

  // C-Suite Role System
  const [activeRole, setActiveRole] = useState('CFO');
  const [roleData, setRoleData] = useState(null);
  const [showRolePicker, setShowRolePicker] = useState(false);

  // Navigation
  const [page, setPage] = useState('overview');
  const [navParams, setNavParams] = useState({});

  // Real-Time Versions (incremented on WebSocket events so screens auto-sync)
  const [chatHistoryVersion, setChatHistoryVersion] = useState(0);
  const [alertsVersion, setAlertsVersion] = useState(0);
  const [twinVersion, setTwinVersion] = useState(0);

  // Global Toasts
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);
  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // WebSocket Real-Time Feed
  const wsRef = useRef(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [liveAlertCount, setLiveAlertCount] = useState(3);
  const [liveNotifications, setLiveNotifications] = useState([]);

  const connectWs = useCallback(() => {
    try {
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsHost = window.location.port === '5173' ? 'localhost:8000' : window.location.host;
      const ws = new WebSocket(`${wsProto}//${wsHost}/ws/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        const ping = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send('ping');
        }, 30000);
        ws._pingInterval = ping;
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'new_alert') {
            setLiveAlertCount((n) => n + 1);
            setAlertsVersion((v) => v + 1);
            setLiveNotifications((prev) => [data.payload, ...prev].slice(0, 15));
            showToast(`New alert: ${data.payload?.title || 'System alert'}`, 'warning', 4500);
          } else if (data.type === 'alerts_updated') {
            if (data.summary?.active !== undefined) {
              setLiveAlertCount(data.summary.active);
            }
            setAlertsVersion((v) => v + 1);
          } else if (data.type === 'chat_history_update') {
            setChatHistoryVersion((v) => v + 1);
          } else if (data.type === 'twin_state_update') {
            setTwinVersion((v) => v + 1);
          } else if (data.type === 'notification') {
            showToast(data.payload?.message || 'Live system update', data.payload?.level || 'info');
          }
        } catch (_) {}
      };

      ws.onerror = () => setWsConnected(false);
      ws.onclose = () => {
        setWsConnected(false);
        if (ws._pingInterval) clearInterval(ws._pingInterval);
        setTimeout(connectWs, 5000);
      };
    } catch (_) {
      setWsConnected(false);
    }
  }, [showToast]);

  useEffect(() => {
    connectWs();
    return () => {
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connectWs]);

  // Copilot State
  const [activeQuery, setActiveQuery] = useState(
    'Why is our cash position expected to deteriorate over the next two quarters?'
  );
  const [autoRunQuery, setAutoRunQuery] = useState(false);
  const [copilotResponse, setCopilotResponse] = useState(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [decisionStatus, setDecisionStatus] = useState(null);
  const [modifiedTerms, setModifiedTerms] = useState({
    factoring_rate: 1.5,
    payment_terms: 'net-45',
    secondary_vendor_pct: 25,
  });
  const [showReasoningTrace, setShowReasoningTrace] = useState(false);
  const [showChart, setShowChart] = useState(false);

  // Alerts State
  const [alerts, setAlerts] = useState([]);
  const [agentFilter, setAgentFilter] = useState('all');
  const [alertSort, setAlertSort] = useState('severity');

  // Digital Twin State
  const [twinScenario, setTwinScenario] = useState('+15 days');
  const [customDays, setCustomDays] = useState(15);
  const [supplierLoss, setSupplierLoss] = useState('Top 2');
  const [simulationResult, setSimulationResult] = useState(null);
  const [selectedChainNode, setSelectedChainNode] = useState(null);

  // Brief & History
  const [activeBriefId, setActiveBriefId] = useState(1);

  // Personal Chat (Mode B)
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatSessionId, setChatSessionId] = useState(() => `session_${Date.now()}`);
  const [rightPanelTool, setRightPanelTool] = useState('kg'); // null | 'kg' | 'dt' | 'erp' | 'agents'
  const [chatHistoryItems, setChatHistoryItems] = useState([]);

  const refreshPersonalChatHistory = useCallback(async () => {
    const data = await api.getPersonalChatHistory('all', 50);
    if (data && Array.isArray(data.history)) {
      setChatHistoryItems(data.history);
    }
  }, []);

  useEffect(() => {
    refreshPersonalChatHistory();
  }, [chatHistoryVersion, refreshPersonalChatHistory]);

  // Load role data and alert count when role changes
  useEffect(() => {
    api.getRole(activeRole).then((data) => {
      if (data) setRoleData(data);
    });
    api.getAlerts('all', 'all', 'severity', activeRole).then((res) => {
      if (res?.summary?.active !== undefined) {
        setLiveAlertCount(res.summary.active);
      }
    });
  }, [activeRole, alertsVersion]);

  const navigate = (targetPage, params = {}) => {
    setPage(targetPage);
    setNavParams(params);
    if (targetPage === 'chat' || targetPage === 'chat-history') {
      setAppMode('chat');
    } else if (['overview', 'copilot', 'alerts', 'twin', 'history', 'evidence', 'brief', 'erp'].includes(targetPage)) {
      setAppMode('decision');
    }
    if (params.query) {
      setActiveQuery(params.query);
      if (params.autoRun) setAutoRunQuery(true);
    }
    if (params.briefId) setActiveBriefId(params.briefId);
  };

  const runCopilotQuery = async (queryText = activeQuery) => {
    if (!queryText.trim()) return;
    setIsQuerying(true);
    setDecisionStatus(null);
    setActiveQuery(queryText);
    const res = await api.queryCopilot(queryText, activeRole);
    if (res) {
      setCopilotResponse(res);
      setChatHistoryVersion((v) => v + 1);
      showToast('Copilot reasoning complete across 6 layers', 'success');
    } else {
      showToast('Loaded offline fallback response', 'warning');
    }
    setIsQuerying(false);
    setAutoRunQuery(false);
    return res;
  };

  const submitExecutiveAction = async (action, details = {}) => {
    const targetBriefId = details.brief_id !== undefined ? details.brief_id : (activeBriefId || 1);
    const res = await api.submitAction(action, { ...details, brief_id: targetBriefId, terms: modifiedTerms });
    if (action === 'approve') {
      setDecisionStatus('approved');
      showToast(`${activeRole} Decision Approved. Changes dispatched to ERP & Procurement.`, 'success');
    } else if (action === 'modify') {
      setDecisionStatus('modified');
      if (details.terms) setModifiedTerms(details.terms);
      const termName = (details.terms?.payment_terms || 'net-45').toUpperCase();
      showToast(`Terms modified: ${termName} at ${details.terms?.factoring_rate || '1.5'}% discount`, 'info');
    } else if (action === 'reject') {
      setDecisionStatus('rejected');
      showToast(`${activeRole} Decision Rejected. Logged in audit history.`, 'warning');
    }
    setChatHistoryVersion((v) => v + 1);
    return res;
  };

  const sendChatMessage = async (message) => {
    if (!message.trim()) return;
    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    const data = await api.sendPersonalChat(message, activeRole, chatSessionId);
    if (data) {
      const assistantMsg = {
        id: data.id || Date.now() + 1,
        logId: data.id,
        role: 'assistant',
        content: data.response || 'Query processed.',
        reasoning_steps: data.reasoning_steps || [],
        tools_used: data.tools_used || [],
        notes: data.notes || '',
        raw: data.raw_intelligence || null,
        timestamp: data.timestamp || new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
      setChatHistoryVersion((v) => v + 1);
    } else {
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', content: 'Connection error. Please retry.', timestamp: new Date().toISOString() },
      ]);
    }
    setIsChatLoading(false);
  };

  const startNewChatSession = () => {
    setChatMessages([]);
    setChatSessionId(`session_${Date.now()}`);
    showToast('Started new private chat session', 'info');
  };

  const currentRole = ROLES.find((r) => r.id === activeRole) || ROLES[1];

  return (
    <AppContext.Provider
      value={{
        appMode,
        setAppMode,
        activeRole,
        setActiveRole,
        currentRole,
        roleData,
        ROLES,
        showRolePicker,
        setShowRolePicker,
        page,
        navigate,
        navParams,
        toasts,
        showToast,
        removeToast,
        wsConnected,
        liveAlertCount,
        setLiveAlertCount,
        liveNotifications,
        chatHistoryVersion,
        alertsVersion,
        twinVersion,
        activeQuery,
        setActiveQuery,
        autoRunQuery,
        copilotResponse,
        setCopilotResponse,
        isQuerying,
        runCopilotQuery,
        decisionStatus,
        setDecisionStatus,
        modifiedTerms,
        setModifiedTerms,
        submitExecutiveAction,
        showReasoningTrace,
        setShowReasoningTrace,
        showChart,
        setShowChart,
        alerts,
        setAlerts,
        agentFilter,
        setAgentFilter,
        alertSort,
        setAlertSort,
        twinScenario,
        setTwinScenario,
        customDays,
        setCustomDays,
        supplierLoss,
        setSupplierLoss,
        simulationResult,
        setSimulationResult,
        selectedChainNode,
        setSelectedChainNode,
        activeBriefId,
        setActiveBriefId,
        chatMessages,
        setChatMessages,
        chatInput,
        setChatInput,
        isChatLoading,
        sendChatMessage,
        startNewChatSession,
        rightPanelTool,
        setRightPanelTool,
        chatHistoryItems,
        refreshPersonalChatHistory,
      }}
    >
      {children}
      {/* Toast Portal */}
      <div
        style={{
          position: 'fixed',
          bottom: 84,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          pointerEvents: 'none',
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => removeToast(t.id)}
            style={{
              pointerEvents: 'auto',
              cursor: 'pointer',
              background:
                t.type === 'success'
                  ? '#1a2e25'
                  : t.type === 'warning'
                  ? '#b45309'
                  : t.type === 'error'
                  ? '#c0392b'
                  : '#2d6a4f',
              color: '#ffffff',
              padding: '12px 18px',
              borderRadius: 8,
              boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
              fontSize: 13,
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              minWidth: 260,
              maxWidth: 420,
              animation: 'fadeInUp 0.25s ease-out',
            }}
          >
            <span>
              {t.type === 'success' && '✓'}
              {t.type === 'warning' && '⚠️'}
              {t.type === 'error' && '✕'}
              {t.type === 'info' && 'ℹ'}
            </span>
            <span style={{ flex: 1 }}>{t.message}</span>
            <span style={{ opacity: 0.6, fontSize: 11 }}>✕</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
