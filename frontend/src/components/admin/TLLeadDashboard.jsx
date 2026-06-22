import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function TLLeadDashboard() {
  const { campaigns, approveCampaignByTL, rejectCampaignByTL } = useAuth();
  const { showToast } = useToast();

  const [selectedCampId, setSelectedCampId] = useState('');
  const [stage1Checked, setStage1Checked] = useState(false);
  const [stage2Checked, setStage2Checked] = useState(false);

  // Client sharing states
  const [clientEmail, setClientEmail] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [sharingCamp, setSharingCamp] = useState(null);

  // Filter campaigns needing TL approval
  const pendingApprovals = campaigns.filter(c => c.status === 'Pending TL Approval');
  const activeCamp = campaigns.find(c => c.id === selectedCampId) || pendingApprovals[0];

  const handleSelectCampaign = (id) => {
    setSelectedCampId(id);
    setStage1Checked(false);
    setStage2Checked(false);
  };

  const handleApprove = async () => {
    if (!activeCamp) return;
    if (!stage1Checked || !stage2Checked) {
      showToast('Please check off both compliance set lists (Approvals Sets 1 & 2) first', 'error');
      return;
    }

    await approveCampaignByTL(activeCamp.id);
    showToast(`Campaign plan "${activeCamp.name}" approved successfully by Team Lead!`, 'success');
    
    // Clear selections
    setSelectedCampId('');
    setStage1Checked(false);
    setStage2Checked(false);
  };

  const handleReject = async () => {
    if (!activeCamp) return;
    await rejectCampaignByTL(activeCamp.id);
    showToast(`Campaign "${activeCamp.name}" rejected and reverted to draft (WIP).`, 'info');
    setSelectedCampId('');
  };

  const openShareModal = (camp) => {
    setSharingCamp(camp);
    // Pre-populate email list based on client name
    const emailMap = {
      'Nike': 'sarah.jenkins@nike.com',
      'Coca-Cola': 'mark.coke@coca-cola.com',
      'Samsung': 'j.kim@samsung.com',
      'Netflix': 'tim.netflix@netflix.com',
      'Apple': 'procurement@apple.com'
    };
    setClientEmail(emailMap[camp.client] || 'client.contact@agency.com');
    setIsShareModalOpen(true);
  };

  const handleSharePlan = (e) => {
    e.preventDefault();
    if (!clientEmail) {
      showToast('Please enter a valid recipient mail ID', 'error');
      return;
    }

    showToast(`Proposal sent successfully to ${clientEmail}! Attached PPT proposal.`, 'success');
    setIsShareModalOpen(false);
    setSharingCamp(null);
  };

  const calculateBudget = (camp) => {
    if (!camp) return 0;
    return Number(camp.marketPlans.reduce((sum, mp) => sum + mp.finalCost, 0).toFixed(2));
  };

  // Campaigns that are ready to be shared with client (Approved by TL or Client Approved)
  const shareableCampaigns = campaigns.filter(c => c.status === 'Approved by TL' || c.status === 'Client Approved');

  return (
    <div className="space-y-6 text-left">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <span className="w-2.5 h-8 bg-cinema-blue rounded-full"></span>
          Team Lead Approval Console
        </h1>
        <p className="text-slate-500 text-sm mt-1">Verify rates compliance, check audience capacities, and release proposals to clients.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Approvals Queue List */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-100 flex justify-between items-center">
              <span>Pending Queue</span>
              <span className="bg-cinema-yellow/20 text-cinema-yellow-dark text-xs px-2 py-0.5 rounded-full font-black">
                {pendingApprovals.length} Plans
              </span>
            </h2>

            <div className="space-y-3">
              {pendingApprovals.map(camp => (
                <button
                  key={camp.id}
                  onClick={() => handleSelectCampaign(camp.id)}
                  className={`w-full text-left p-3 rounded-xl border flex flex-col gap-1 transition-all cursor-pointer
                    ${activeCamp && activeCamp.id === camp.id
                      ? 'bg-blue-50 border-cinema-blue text-cinema-blue'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                >
                  <span className="text-xs font-black truncate block">{camp.name}</span>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mt-1">
                    <span>{camp.client}</span>
                    <span className="font-mono">${calculateBudget(camp)}k</span>
                  </div>
                </button>
              ))}

              {pendingApprovals.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                  Queue is clear! No campaigns pending review.
                </div>
              )}
            </div>
          </div>

          {/* Share with Client Dashboard Actions */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-100">
              Share Approved Decks
            </h2>
            <div className="space-y-2">
              {shareableCampaigns.map(camp => (
                <div key={camp.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs font-bold">
                  <div className="truncate max-w-[150px]">
                    <span className="text-slate-800 block truncate">{camp.name}</span>
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase">{camp.status}</span>
                  </div>
                  <button
                    onClick={() => openShareModal(camp)}
                    className="px-2.5 py-1.5 bg-cinema-blue hover:bg-cinema-blue-dark text-white rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    Share Deck
                  </button>
                </div>
              ))}

              {shareableCampaigns.length === 0 && (
                <div className="text-center py-4 text-slate-400 text-xs font-semibold">
                  No TL-approved campaigns ready to share.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Active Campaign Audit & Verification (2-stage Check lists) */}
        <div className="lg:col-span-8">
          {activeCamp ? (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              
              <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                <div>
                  <span className="bg-yellow-50 border border-yellow-200 text-cinema-yellow-dark text-[9px] font-black uppercase px-2 py-0.5 rounded">
                    Audit Review Block
                  </span>
                  <h2 className="text-xl font-black text-slate-900 mt-1">{activeCamp.name}</h2>
                  <p className="text-xs text-slate-500 font-bold">{activeCamp.client} &rarr; {activeCamp.brand} • {activeCamp.creativeDuration}s Ad</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block font-bold">Total Proposed Value</span>
                  <span className="text-2xl font-black text-cinema-blue">${calculateBudget(activeCamp)}k</span>
                </div>
              </div>

              {/* Proposal Grid Matrix Details */}
              <div>
                <h3 className="text-xs font-extrabold uppercase text-slate-400 mb-3 tracking-wider">Scheduled Screenings Map</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-extrabold uppercase text-[9px] pb-2">
                        <th className="pb-2">Location</th>
                        <th className="pb-2">Cinema Vendor</th>
                        <th className="pb-2">Audi Size</th>
                        <th className="pb-2">Target Movie</th>
                        <th className="pb-2 text-right">Acme Rate</th>
                        <th className="pb-2 text-right">Discount Applied</th>
                        <th className="pb-2 text-right">Final Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      {activeCamp.marketPlans.map(mp => (
                        <tr key={mp.id}>
                          <td className="py-2.5">{mp.city}, {mp.state}</td>
                          <td className="py-2.5 text-slate-650">{mp.vendor}</td>
                          <td className="py-2.5">{mp.audiType}</td>
                          <td className="py-2.5 italic text-slate-800">{mp.movie}</td>
                          <td className="py-2.5 text-right text-slate-400">${mp.rate}k</td>
                          <td className="py-2.5 text-right text-cinema-yellow-dark">-{mp.discount}%</td>
                          <td className="py-2.5 text-right text-cinema-blue font-bold">${mp.finalCost}k</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2-stage Verification Check lists (2-sets approvals) */}
              <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold uppercase text-slate-500 tracking-wider">Required Compliance Verification (2-Stage Approval)</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                  
                  {/* Set 1 Checkbox */}
                  <label className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-sm cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={stage1Checked}
                      onChange={(e) => setStage1Checked(e.target.checked)}
                      className="w-4 h-4 text-cinema-blue focus:ring-cinema-blue border-slate-300 rounded mt-0.5"
                    />
                    <div>
                      <span className="text-slate-800 font-extrabold block">Stage 1: Rate Card Compliance</span>
                      <span className="text-[10px] text-slate-400 font-normal block mt-0.5">
                        Verify client-specific discounts are within pre-approved thresholds and rates matches standard card.
                      </span>
                    </div>
                  </label>

                  {/* Set 2 Checkbox */}
                  <label className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-sm cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={stage2Checked}
                      onChange={(e) => setStage2Checked(e.target.checked)}
                      className="w-4 h-4 text-cinema-blue focus:ring-cinema-blue border-slate-300 rounded mt-0.5"
                    />
                    <div>
                      <span className="text-slate-800 font-extrabold block">Stage 2: Movie & Audi Allocation</span>
                      <span className="text-[10px] text-slate-400 font-normal block mt-0.5">
                        Confirm selected movies release dates overlap with campaign period, and regional movies are tagged to large screens.
                      </span>
                    </div>
                  </label>

                </div>
              </div>

              {/* Final Actions Block */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  onClick={handleReject}
                  className="px-5 py-3 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300 text-slate-500 text-xs font-bold transition-all cursor-pointer"
                >
                  Request Changes (Revert Draft)
                </button>
                <button
                  onClick={handleApprove}
                  className="px-6 py-3 rounded-xl bg-cinema-blue hover:bg-cinema-blue-dark text-white text-xs font-bold transition-all glow-btn-blue cursor-pointer flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Approve Media Plan (Lock sets)</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center text-center text-slate-400">
              <svg className="w-12 h-12 text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <h3 className="font-bold text-slate-800 text-sm">Review queue is clear</h3>
              <p className="text-xs max-w-xs mt-1">
                When operations managers create B2B cinema campaign drafts and request reviews, proposals will populate in this column.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Share Proposal with Client Modal */}
      {isShareModalOpen && sharingCamp && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h2 className="text-base font-black text-slate-900">Share Plan with Client</h2>
              <button
                onClick={() => {
                  setIsShareModalOpen(false);
                  setSharingCamp(null);
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg border border-slate-155"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSharePlan} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-500 mb-1.5 uppercase text-[9px] tracking-wider">Select Client Mail ID *</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="contact@brand.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800"
                  required
                />
              </div>

              <div className="p-3 bg-blue-50 border border-blue-100 text-cinema-blue text-[10px] rounded-lg">
                📎 Attached: **{sharingCamp.name}_SmartPPT_Proposal.pptx** (Auto-packaged from target film schedules). No smart ppt layout needed for non-movie deals.
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-650 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cinema-blue hover:bg-cinema-blue-dark text-white rounded-xl font-bold transition-all cursor-pointer shadow-md"
                >
                  Send Proposal Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
