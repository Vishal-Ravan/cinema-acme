import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function AdminDashboard() {
  const {
    campaigns,
    isLoadingCampaigns,
    apiError,
    deleteCampaign
  } = useAuth();
  const { navigate } = useNavigate();
  const { showToast } = useToast();

  const totalBudget = campaigns.reduce((sum, campaign) => {
    const campaignBudget = (campaign.marketPlans || []).reduce(
      (planSum, plan) => planSum + (Number(plan.finalCost) || 0),
      0
    );
    return sum + campaignBudget;
  }, 0);

  const statusCounts = campaigns.reduce((acc, campaign) => {
    acc[campaign.status] = (acc[campaign.status] || 0) + 1;
    return acc;
  }, {});

  const handleDelete = async (campaign) => {
    if (!window.confirm(`Delete campaign "${campaign.name}" permanently?`)) return;

    await deleteCampaign(campaign.id);
    showToast('Campaign deleted from backend', 'info');
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Client Approved':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'Approved by TL':
        return 'bg-blue-50 border-blue-200 text-cinema-blue';
      case 'Pending TL Approval':
        return 'bg-yellow-50 border-yellow-200 text-cinema-yellow-dark';
      default:
        return 'bg-slate-100 border-slate-200 text-slate-600';
    }
  };

  return (
    <div className="space-y-8 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <span className="w-2.5 h-8 bg-slate-900 rounded-full"></span>
            Admin Campaign Control
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Backend-driven overview across operation planning, TL approval and client PO stages.
          </p>
          {apiError && (
            <p className="text-rose-600 text-xs font-bold mt-2">API error: {apiError}</p>
          )}
        </div>

        <button
          onClick={() => navigate('campaign-creator')}
          className="bg-cinema-blue hover:bg-cinema-blue-dark text-white font-bold text-sm py-3 px-6 rounded-2xl flex items-center gap-2 glow-btn-blue transition-all cursor-pointer"
        >
          <span>Create Campaign</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-2xl accent-border-blue">
          <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider block">Total Campaigns</span>
          <span className="text-3xl font-black text-slate-900 mt-1 block">{campaigns.length}</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl accent-border-yellow">
          <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider block">Pending TL</span>
          <span className="text-3xl font-black text-cinema-yellow-dark mt-1 block">{statusCounts['Pending TL Approval'] || 0}</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl accent-border-blue">
          <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider block">Client Approved</span>
          <span className="text-3xl font-black text-emerald-600 mt-1 block">{statusCounts['Client Approved'] || 0}</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider block">Planned Budget</span>
          <span className="text-3xl font-black text-slate-900 mt-1 block">${totalBudget.toFixed(2)}k</span>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <h2 className="text-lg font-black text-slate-950">All Backend Campaigns</h2>
          <button
            onClick={() => navigate('tl-dashboard')}
            className="px-4 py-2 rounded-xl border border-slate-200 hover:border-cinema-blue text-xs font-bold text-slate-600 hover:text-cinema-blue transition-colors"
          >
            Open TL Queue
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                <th className="pb-3 pl-2">Campaign</th>
                <th className="pb-3">Client</th>
                <th className="pb-3">Period</th>
                <th className="pb-3 text-center">Markets</th>
                <th className="pb-3 text-right">Budget</th>
                <th className="pb-3 text-center">Status</th>
                <th className="pb-3 text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {isLoadingCampaigns && (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    Loading campaigns from backend...
                  </td>
                </tr>
              )}

              {!isLoadingCampaigns && campaigns.map(campaign => {
                const budget = (campaign.marketPlans || []).reduce(
                  (sum, plan) => sum + (Number(plan.finalCost) || 0),
                  0
                );

                return (
                  <tr key={campaign.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 pl-2">
                      <span className="font-extrabold text-slate-900 block text-sm">{campaign.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{campaign.id}</span>
                    </td>
                    <td className="py-4">
                      <span className="font-extrabold text-slate-800 block">{campaign.client}</span>
                      <span className="text-[10px] text-slate-500">{campaign.brand || 'No brand set'}</span>
                    </td>
                    <td className="py-4 text-slate-600">
                      {campaign.startDate || '-'} to {campaign.endDate || '-'}
                    </td>
                    <td className="py-4 text-center">{campaign.marketPlans?.length || 0}</td>
                    <td className="py-4 text-right font-black text-slate-900">${budget.toFixed(2)}k</td>
                    <td className="py-4 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getStatusClass(campaign.status)}`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="py-4 pr-2">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => navigate('campaign-creator', { id: campaign.id })}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-cinema-blue text-slate-600 hover:text-cinema-blue text-[10px] font-bold transition-colors"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDelete(campaign)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 text-[10px] font-bold hover:bg-rose-100 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!isLoadingCampaigns && campaigns.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    No campaigns found in backend.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
