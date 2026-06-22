import React from 'react';
import { useAuth } from './context/AuthContext';
import { useNavigate } from './context/NavigationContext';

// Auth Pages
import LoginPage from './components/auth/LoginPage';

// Common Components
import DashboardLayout from './components/common/DashboardLayout';

// Operations Portals (Pivoted Customer/Staff pages)
import CampaignDashboard from './components/operations/CampaignDashboard';
import CampaignCreator from './components/operations/CampaignCreator';
import ClientApprovalPO from './components/operations/ClientApprovalPO';

// Team Lead Portals (Pivoted Admin pages)
import TLLeadDashboard from './components/admin/TLLeadDashboard';
import AdminDashboard from './components/admin/AdminDashboard';

function App() {
  const { currentUser } = useAuth();
  const { currentPath } = useNavigate();

  // Render view based on authentication and path state
  const renderContent = () => {
    if (!currentUser) {
      return <LoginPage />;
    }

    // Role-based routing table
    switch (currentUser.role) {
      case 'admin':
        switch (currentPath) {
          case 'admin-dashboard':
            return <AdminDashboard />;
          case 'tl-dashboard':
            return <TLLeadDashboard />;
          case 'ops-dashboard':
            return <CampaignDashboard />;
          case 'campaign-creator':
            return <CampaignCreator />;
          case 'po-generator':
            return <ClientApprovalPO />;
          default:
            return <AdminDashboard />;
        }

      case 'tl': // Team Lead / Admin TL
        switch (currentPath) {
          case 'tl-dashboard':
            return <TLLeadDashboard />;
          default:
            return <TLLeadDashboard />;
        }
      
      case 'operation': // Operations Manager
      default:
        switch (currentPath) {
          case 'ops-dashboard':
            return <CampaignDashboard />;
          case 'campaign-creator':
            return <CampaignCreator />;
          case 'po-generator':
            return <ClientApprovalPO />;
          default:
            return <CampaignDashboard />;
        }
    }
  };

  return (
    <DashboardLayout>
      {renderContent()}
    </DashboardLayout>
  );
}

export default App;
