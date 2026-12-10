import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Copilot from './pages/Copilot';
import Alerts from './pages/Alerts';
import DigitalTwin from './pages/DigitalTwin';
import History from './pages/History';
import EvidenceView from './pages/EvidenceView';
import FullBrief from './pages/FullBrief';
import HelpSupport from './pages/HelpSupport';
import PersonalChat from './pages/PersonalChat';
import ChatHistoryPage from './pages/ChatHistoryPage';
import ErpCrmConsole from './pages/ErpCrmConsole';

const BREADCRUMBS = {
  overview: 'Executive workspace',
  copilot: 'Executive copilot',
  alerts: 'Alerts & notifications',
  twin: 'Enterprise digital twin',
  erp: 'Live ERP & CRM Console',
  history: 'Reports & history',
  evidence: 'Executive copilot / Full evidence',
  brief: 'Reports & history / Decision brief',
  help: 'Help & support',
  chat: 'Personal intelligence chat',
  'chat-history': 'Personal chat notes & log',
};

function AppContent() {
  const { page, navigate } = useApp();

  const renderPage = () => {
    switch (page) {
      case 'overview':
        return <Dashboard onNavigate={navigate} />;
      case 'copilot':
        return <Copilot onNavigate={navigate} />;
      case 'alerts':
        return <Alerts onNavigate={navigate} />;
      case 'twin':
        return <DigitalTwin onNavigate={navigate} />;
      case 'erp':
        return <ErpCrmConsole onNavigate={navigate} />;
      case 'history':
        return <History onNavigate={navigate} />;
      case 'evidence':
        return <EvidenceView onNavigate={navigate} />;
      case 'brief':
        return <FullBrief onNavigate={navigate} />;
      case 'help':
        return <HelpSupport onNavigate={navigate} />;
      case 'chat':
        return <PersonalChat onNavigate={navigate} />;
      case 'chat-history':
        return <ChatHistoryPage onNavigate={navigate} />;
      default:
        return <Dashboard onNavigate={navigate} />;
    }
  };

  return (
    <Layout currentPage={page} onNavigate={navigate} breadcrumb={BREADCRUMBS[page] || 'Executive workspace'}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
