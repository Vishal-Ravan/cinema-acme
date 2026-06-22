import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function ClientApprovalPO() {
  const { campaigns, recordClientApproval } = useAuth();
  const { params, goBack } = useNavigate();
  const { showToast } = useToast();

  const activeCampId = params.id;
  const camp = campaigns.find(c => c.id === activeCampId);

  // Form states for Client Approval Logger
  const [approverName, setApproverName] = useState('');
  const [approvalMethod, setApprovalMethod] = useState('Email Approval');
  const [approvalTime, setApprovalTime] = useState('');

  useEffect(() => {
    // Set current date/time as default
    const now = new Date();
    const formatted = now.toISOString().slice(0, 16);
    setApprovalTime(formatted);
  }, []);

  if (!camp) {
    return (
      <div className="text-center py-16 space-y-4 text-slate-500 text-xs">
        <p>No campaign proposal selected for Purchase Order audit.</p>
        <button onClick={goBack} className="text-cinema-blue hover:underline font-bold">Return to Dashboard</button>
      </div>
    );
  }

  const handleLogApproval = async (e) => {
    e.preventDefault();
    if (!approverName) {
      showToast('Please enter the client approver name', 'error');
      return;
    }

    await recordClientApproval(camp.id, approverName, approvalMethod);
    showToast(`Campaign status updated to Client Approved. PO Generated!`, 'success');
  };

  const calculateCost = () => {
    return camp.marketPlans.reduce((sum, mp) => sum + mp.finalCost, 0);
  };

  return (
    <div className="space-y-8 text-left pb-12 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-cinema-blue rounded-full"></span>
            Purchase Order Console
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Post-approval logs and client estimate trackers.</p>
        </div>
        <button
          onClick={goBack}
          className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 transition-colors cursor-pointer"
        >
          &larr; Back
        </button>
      </div>

      {/* Conditional rendering based on campaign status */}
      {camp.status !== 'Client Approved' ? (
        <div className="glass-panel p-6 rounded-2xl space-y-6 max-w-lg mx-auto">
          <div>
            <h2 className="text-base font-black text-slate-900">Log Client Authorization</h2>
            <p className="text-slate-500 text-xs mt-0.5">Record client feedback to lock budget and release media booking orders.</p>
          </div>

          <form onSubmit={handleLogApproval} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Client Approver Name *</label>
              <input
                type="text"
                value={approverName}
                onChange={(e) => setApproverName(e.target.value)}
                placeholder="e.g. Sarah Jenkins (Nike Brand Manager)"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Authorization Method</label>
                <select
                  value={approvalMethod}
                  onChange={(e) => setApprovalMethod(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                >
                  <option value="Email Approval">Email Approval</option>
                  <option value="WhatsApp Approval">WhatsApp Confirmation</option>
                  <option value="Client Portal Signoff">Client Portal Signoff</option>
                  <option value="Verbal / Call Lock">Verbal / Call Confirmation</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Time of approval</label>
                <input
                  type="datetime-local"
                  value={approvalTime}
                  onChange={(e) => setApprovalTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs font-mono"
                  required
                />
              </div>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-100 text-cinema-blue text-[10px] rounded-lg">
              ℹ️ Budget Estimate: **${calculateCost().toLocaleString()}k USD** for {camp.marketPlans.length} screens.
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-cinema-blue hover:bg-cinema-blue-dark text-white font-bold rounded-xl text-xs uppercase tracking-wider glow-btn-blue transition-all cursor-pointer"
            >
              Verify Client Approval & Generate PO
            </button>
          </form>
        </div>
      ) : (
        /* Visual B2B Purchase Order Sheet (White, Blue, Yellow Theme) */
        <div className="space-y-6 animate-fade-in">
          
          <div className="bg-white border border-slate-200 shadow-2xl rounded-3xl p-8 md:p-12 font-sans relative overflow-hidden">
            
            {/* Stamp Ribbon */}
            <div className="absolute top-0 right-0">
              <span className="bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest px-8 py-2 block rotate-45 translate-x-8 translate-y-3 border-y border-white shadow shadow-emerald-700/30">
                Authorized
              </span>
            </div>

            {/* PO Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-slate-100 pb-8">
              <div className="space-y-2">
                <span className="text-xs font-black text-cinema-blue uppercase tracking-widest">Acme Advertising Media</span>
                <h2 className="text-3xl font-black text-slate-900">PURCHASE ORDER</h2>
                <div className="text-xs text-slate-500 font-medium">
                  <p>Acme Corporate Office, Sector 4</p>
                  <p>Bengaluru, Karnataka - 560001</p>
                  <p>billing@acmecinema-ads.com</p>
                </div>
              </div>

              <div className="text-left sm:text-right text-xs font-bold text-slate-600 space-y-1">
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">PO NUMBER</span>
                  <span className="text-sm font-mono font-black text-slate-900">{camp.poDetails.poNumber}</span>
                </div>
                <div className="pt-2">
                  <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">DATE GENERATED</span>
                  <span className="text-slate-800 font-mono">{new Date(camp.poDetails.dateGenerated).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Parties Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-8 text-xs font-semibold text-slate-700">
              <div className="space-y-1">
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">VENDOR BILL TO</span>
                <p className="font-extrabold text-sm text-slate-900">{camp.client}</p>
                <p className="text-slate-500 font-normal">Target Brand: {camp.brand}</p>
                <p className="text-slate-500 font-normal">Authorized Client Contact: {camp.clientApprovalDetails.clientName}</p>
              </div>
              <div className="space-y-1 text-left sm:text-right">
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">CAMPAIGN DETAILS</span>
                <p className="font-extrabold text-slate-900">{camp.name}</p>
                <p className="text-slate-500 font-normal">Period: {camp.startDate} to {camp.endDate}</p>
                <p className="text-slate-500 font-normal">Length: {camp.creativeDuration}s Creative Spot</p>
              </div>
            </div>

            {/* Media Items Table */}
            <div className="border border-slate-200/80 rounded-2xl overflow-hidden mb-8">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-extrabold uppercase text-[9px] tracking-wider">
                    <th className="p-3">Media Market / State</th>
                    <th className="p-3">Cinema Group</th>
                    <th className="p-3">Audi Type</th>
                    <th className="p-3 font-semibold">Matched Movie Target</th>
                    <th className="p-3 text-right">Standard Rate</th>
                    <th className="p-3 text-right">Volume Discount</th>
                    <th className="p-3 text-right pr-4">Total Proposed Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-bold text-slate-700">
                  {camp.marketPlans.map(mp => (
                    <tr key={mp.id}>
                      <td className="p-3.5">
                        <span className="text-slate-950 block">{mp.city}</span>
                        <span className="text-[9px] text-slate-400 font-normal">{mp.state}</span>
                      </td>
                      <td className="p-3.5 text-slate-650">{mp.vendor}</td>
                      <td className="p-3.5">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[9px] text-slate-550 font-bold">{mp.audiType}</span>
                      </td>
                      <td className="p-3.5 italic text-slate-800">{mp.movie}</td>
                      <td className="p-3.5 text-right text-slate-400 font-normal">${mp.rate}k</td>
                      <td className="p-3.5 text-right text-cinema-yellow-dark">-{mp.discount}%</td>
                      <td className="p-3.5 text-right text-cinema-blue font-black pr-4">${mp.finalCost}k</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Signature & Financial Summary */}
            <div className="flex flex-col sm:flex-row justify-between items-end gap-8 pt-6 border-t border-slate-100">
              
              {/* Signatures */}
              <div className="w-full sm:w-auto text-xs font-semibold text-left space-y-4">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-bold">Client Authorization Stamp</span>
                  <div className="mt-1 border border-slate-100 p-2.5 rounded-xl bg-slate-50/60 max-w-[280px]">
                    <p className="text-[10px] text-slate-700 font-extrabold">{camp.clientApprovalDetails.clientName}</p>
                    <p className="text-[9px] text-slate-400 font-normal mt-0.5">Approved via: {camp.clientApprovalDetails.approvedVia}</p>
                    <p className="text-[8px] text-slate-400 font-mono mt-0.5">Timestamp: {new Date(camp.clientApprovalDetails.timeOfApproval).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Financial Totals */}
              <div className="text-right shrink-0 w-full sm:w-auto space-y-1">
                <div className="flex justify-between sm:justify-end gap-6 text-xs text-slate-500 font-bold">
                  <span>Subtotal Budget:</span>
                  <span>${calculateCost().toFixed(2)}k USD</span>
                </div>
                <div className="flex justify-between sm:justify-end gap-6 text-xs text-slate-500 font-bold">
                  <span>Acme Processing:</span>
                  <span className="text-emerald-600">Free/Promo</span>
                </div>
                <div className="flex justify-between sm:justify-end gap-6 border-t border-slate-200 pt-1 mt-1 font-black text-slate-900 text-lg">
                  <span className="text-sm font-bold text-slate-500">Authorized Total Budget:</span>
                  <span className="text-cinema-blue">${camp.poDetails.totalBudget}k USD</span>
                </div>
              </div>

            </div>

          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={() => window.print()}
              className="px-6 py-3 bg-cinema-blue hover:bg-cinema-blue-dark text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>Download PO Invoice</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
