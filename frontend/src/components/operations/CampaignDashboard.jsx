import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';

export default function CampaignDashboard() {
  const { campaigns, deleteCampaign, isLoadingCampaigns, apiError } = useAuth();
  const { navigate } = useNavigate();
  const [filter, setFilter] = useState('All');

  // Calculations
  const wipCampaigns = campaigns.filter(c => c.status === 'WIP');
  const pendingCampaigns = campaigns.filter(c => c.status === 'Pending TL Approval');
  const approvedCampaigns = campaigns.filter(c => c.status === 'Client Approved');
  
  const totalWipCount = wipCampaigns.length;
  const totalPendingCount = pendingCampaigns.length;
  const totalApprovedCount = approvedCampaigns.length;

  const totalApprovedBudget = approvedCampaigns.reduce((sum, c) => {
    const plansCost = c.marketPlans.reduce((pSum, mp) => pSum + mp.finalCost, 0);
    return sum + plansCost;
  }, 0);

  const filteredCampaigns = campaigns.filter(c => {
    if (filter === 'All') return true;
    return c.status === filter;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Client Approved':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'Approved by TL':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'Pending TL Approval':
        return 'bg-yellow-50 border-yellow-200 text-yellow-700 font-bold animate-pulse';
      case 'WIP':
      default:
        return 'bg-slate-100 border-slate-200 text-slate-600';
    }
  };

  const calculateCampCost = (camp) => {
    const total = camp.marketPlans.reduce((sum, mp) => sum + mp.finalCost, 0);
    return Number(total.toFixed(2));
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete Campaign "${name}"?`)) {
      await deleteCampaign(id);
    }
  };

  return (
    <div className="space-y-8 text-left">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <span className="w-2.5 h-8 bg-cinema-blue rounded-full"></span>
            Media Planning Terminal
          </h1>
          <p className="text-slate-500 text-sm mt-1">Operations dashboard for booking and proposing cinema campaign plans.</p>
          {apiError && (
            <p className="text-rose-600 text-xs font-bold mt-2">API error: {apiError}</p>
          )}
        </div>
        <button
          onClick={() => navigate('campaign-creator')}
          className="bg-cinema-blue hover:bg-cinema-blue-dark text-white font-bold text-sm py-3 px-6 rounded-2xl flex items-center gap-2 glow-btn-blue transition-all cursor-pointer"
        >
          <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span>Create Campaign Plan</span>
        </button>
      </div>

      {/* KPI Stats Cards (White, Blue, Yellow Theme) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        <div className="glass-panel p-5 rounded-2xl accent-border-blue flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider block">Proposed Campaigns (WIP)</span>
            <span className="text-3xl font-black text-slate-800 mt-1 block">{totalWipCount}</span>
          </div>
          <span className="text-[10px] text-slate-500 font-semibold mt-2">Awaiting media plan design</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl accent-border-yellow flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider block">Awaiting TL Approvals</span>
            <span className="text-3xl font-black text-cinema-yellow-dark mt-1 block">{totalPendingCount}</span>
          </div>
          <span className="text-[10px] text-cinema-yellow-dark font-extrabold mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cinema-yellow animate-ping"></span>
            Requires Team Lead review
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl accent-border-blue flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider block">Active / Approved</span>
            <span className="text-3xl font-black text-cinema-blue mt-1 block">{totalApprovedCount}</span>
          </div>
          <span className="text-[10px] text-slate-500 font-semibold mt-2">Passed client review & locked</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-yellow-50/30 border border-blue-100 flex flex-col justify-between">
          <div>
            <span className="text-slate-500 text-[10px] uppercase font-extrabold tracking-wider block">Total Booked Budget</span>
            <span className="text-3xl font-black text-slate-900 mt-1 block">${totalApprovedBudget.toLocaleString()}k</span>
          </div>
          <span className="text-[10px] text-cinema-blue font-extrabold mt-2">Active brand expenditures</span>
        </div>

      </div>

      {/* Campaigns Listing Grid */}
      <div className="glass-panel rounded-2xl p-6 space-y-6">
        
        {/* Table Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
          <h2 className="text-lg font-black text-slate-950">Active Campaign Catalog</h2>
          
          {/* Status Filters */}
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {['All', 'WIP', 'Pending TL Approval', 'Client Approved'].map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer
                  ${filter === tab
                    ? 'bg-white text-cinema-blue shadow-sm border border-slate-200/50'
                    : 'text-slate-500 hover:text-slate-800'
                  }`}
              >
                {tab === 'Pending TL Approval' ? 'Pending Approval' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Campaign List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider pb-3">
                <th className="pb-3 pl-2">Campaign Details</th>
                <th className="pb-3">Client & Brand</th>
                <th className="pb-3">Activity Period</th>
                <th className="pb-3 text-center">Creative Dur.</th>
                <th className="pb-3 text-center">Market Locations</th>
                <th className="pb-3 text-right">Budget (Cost)</th>
                <th className="pb-3 text-center">Plan Status</th>
                <th className="pb-3 text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredCampaigns.map(camp => {
                const totalCost = calculateCampCost(camp);
                
                return (
                  <tr key={camp.id} className="hover:bg-slate-50/50 transition-colors text-xs">
                    <td className="py-4 pl-2">
                      <span className="font-extrabold text-slate-900 block text-sm">{camp.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">{camp.id}</span>
                    </td>
                    <td className="py-4">
                      <span className="font-extrabold text-slate-800 block">{camp.client}</span>
                      <span className="text-[10px] text-slate-500">{camp.brand}</span>
                    </td>
                    <td className="py-4 text-slate-600 font-bold">
                      {camp.startDate} to {camp.endDate}
                    </td>
                    <td className="py-4 text-center font-bold text-slate-800">
                      {camp.creativeDuration}s
                    </td>
                    <td className="py-4 text-center">
                      <span className="bg-blue-50 border border-blue-100 text-cinema-blue text-[10px] font-bold px-2 py-0.5 rounded-lg">
                        {camp.marketPlans.length} Markets
                      </span>
                    </td>
                    <td className="py-4 text-right font-black text-slate-900 text-sm">
                      ${totalCost.toLocaleString()}k
                    </td>
                    <td className="py-4 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getStatusStyle(camp.status)}`}>
                        {camp.status === 'Pending TL Approval' ? 'Pending Approval' : camp.status}
                      </span>
                    </td>
                    <td className="py-4 text-right pr-2">
                      <div className="flex justify-end gap-1.5">
                        
                        {/* Edit Plan / View Details */}
                        <button
                          onClick={() => navigate('campaign-creator', { id: camp.id })}
                          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-600 rounded-lg hover:border-cinema-blue hover:text-cinema-blue transition-colors cursor-pointer"
                          title="Design Media Plan"
                        >
                          {camp.status === 'WIP' ? 'Edit Plan' : 'View Plan'}
                        </button>

                        {/* PO button if approved */}
                        {camp.status === 'Client Approved' && (
                          <button
                            onClick={() => navigate('po-generator', { id: camp.id })}
                            className="px-2.5 py-1.5 bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                          >
                            PO Sheet
                          </button>
                        )}

                        {/* Delete button (only drafts) */}
                        {camp.status === 'WIP' && (
                          <button
                            onClick={() => handleDelete(camp.id, camp.name)}
                            className="p-1.5 bg-slate-50 border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-300 rounded-lg transition-colors cursor-pointer"
                            title="Delete Campaign"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}

                      </div>
                    </td>
                  </tr>
                );
              })}

              {isLoadingCampaigns && (
                <tr>
                  <td colSpan="8" className="text-center py-10 text-slate-400 text-xs font-semibold">
                    Loading campaigns from backend...
                  </td>
                </tr>
              )}

              {!isLoadingCampaigns && filteredCampaigns.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center py-10 text-slate-400 text-xs font-semibold">
                    No campaigns found matching this filter.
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
