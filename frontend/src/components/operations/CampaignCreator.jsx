import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function CampaignCreator() {
  const { 
    campaigns, 
    clients, 
    statesAndCities, 
    vendors, 
    movies, 
    rates, 
    addCampaign, 
    saveCampaign,
    updateCampaignPlans, 
    submitCampaignForApproval 
  } = useAuth();
  const { params, goBack, navigate } = useNavigate();
  const { showToast } = useToast();

  const isEditing = !!params.id;
  const activeCampaign = isEditing ? campaigns.find(c => c.id === params.id) : null;

  // Step 1: Campaign Metadata States
  const [name, setName] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [brand, setBrand] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [creativeDuration, setCreativeDuration] = useState(10);
  const [rateCardType, setRateCardType] = useState('acme');
  const [campaignCode, setCampaignCode] = useState('');

  // Step 2: Market Plan Item Creator States
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedVendor, setSelectedVendor] = useState('PVR Inox');
  const [selectedMovieId, setSelectedMovieId] = useState('');
  const [audiType, setAudiType] = useState('Standard');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Campaign Market Plans list (for current campaign)
  const [marketPlans, setMarketPlans] = useState([]);
  const [savedCampaign, setSavedCampaign] = useState(null);

  // Sync edit campaign
  useEffect(() => {
    if (isEditing && activeCampaign) {
      setName(activeCampaign.name);
      const clientObj = clients.find(c => c.name === activeCampaign.client);
      setSelectedClientId(clientObj ? clientObj.id : '');
      setBrand(activeCampaign.brand);
      setStartDate(activeCampaign.startDate);
      setEndDate(activeCampaign.endDate);
      setCreativeDuration(activeCampaign.creativeDuration);
      setRateCardType(activeCampaign.rateCardType);
      setCampaignCode(activeCampaign.id);
      setMarketPlans(activeCampaign.marketPlans);
      setSavedCampaign(activeCampaign);
    }
  }, [isEditing, activeCampaign]);

  // Derived Database Lists
  const selectedClient = clients.find(c => c.id === selectedClientId);
  const brandsList = selectedClient ? selectedClient.brands : [];
  const discountList = selectedClient ? selectedClient.approvedDiscounts : [0];
  const citiesList = selectedState ? statesAndCities[selectedState] : [];

  // Movie Date Release Validation Logic
  const selectedMovie = movies.find(m => m.id === selectedMovieId);
  const [movieWarning, setMovieWarning] = useState('');
  
  useEffect(() => {
    if (selectedMovie && startDate && endDate) {
      const relDate = new Date(selectedMovie.releaseDate);
      const campaignEnd = new Date(endDate);
      const campaignStart = new Date(startDate);
      
      if (relDate > campaignEnd) {
        setMovieWarning(`⚠️ Release Warning: "${selectedMovie.title}" releases on ${selectedMovie.releaseDate}, which is AFTER your campaign ends on ${endDate}. Please select a different movie.`);
      } else if (relDate > campaignStart) {
        setMovieWarning(`💡 Notice: "${selectedMovie.title}" releases on ${selectedMovie.releaseDate} during your campaign. Audiences will start from mid-campaign.`);
      } else {
        setMovieWarning('');
      }
    } else {
      setMovieWarning('');
    }
  }, [selectedMovie, startDate, endDate]);

  // Audi suggestion rule based on movie language
  useEffect(() => {
    if (selectedMovie) {
      if (selectedMovie.language.toLowerCase().includes('hindi') || selectedMovie.language.toLowerCase().includes('regional')) {
        setAudiType('High Capacity'); // Auto-suggest high capacity
      } else {
        setAudiType('Lower Capacity'); // English movies auto-suggest lower capacity
      }
    }
  }, [selectedMovie]);

  const handleCreateCampaignMetadata = async (e) => {
    e.preventDefault();
    if (!name || !selectedClientId || !brand || !startDate || !endDate) {
      showToast('Please complete all campaign headers', 'error');
      return;
    }

    const clientObj = clients.find(c => c.id === selectedClientId);
    
    const campData = {
      name,
      client: clientObj.name,
      brand,
      startDate,
      endDate,
      creativeDuration: Number(creativeDuration),
      rateCardType
    };

    if (isEditing) {
      const updatedCampaign = await saveCampaign(activeCampaign.id, {
        ...activeCampaign,
        ...campData
      });
      setSavedCampaign(updatedCampaign);
      showToast('Campaign details updated in designer workspace', 'success');
    } else {
      const newCamp = await addCampaign(campData);
      setCampaignCode(newCamp.id);
      setSavedCampaign(newCamp);
      showToast(`Campaign Draft Created: ${newCamp.id}`, 'success');
    }
  };

  const handleAddMarketPlan = async (e) => {
    e.preventDefault();
    if (!savedCampaign) {
      showToast('Please create the campaign details first', 'error');
      return;
    }

    if (!selectedState || !selectedCity || !selectedMovieId) {
      showToast('Please complete all market details (State, City, Movie)', 'error');
      return;
    }

    const movieObj = movies.find(m => m.id === selectedMovieId);
    
    // Read standard preconfigured Rate Card base price
    let baseRate = rates[rateCardType].standard;
    if (audiType === 'High Capacity') baseRate = rates[rateCardType].highCapacity;
    else if (audiType === 'Lower Capacity') baseRate = rates[rateCardType].lowerCapacity;

    const discountValue = Number(discountPercent);
    const finalCost = Number((baseRate * (1 - discountValue / 100)).toFixed(2));

    const newMarketPlan = {
      id: 'mp_' + Math.random().toString(36).substr(2, 9),
      state: selectedState,
      city: selectedCity,
      vendor: selectedVendor,
      movie: movieObj.title,
      audiType,
      rate: baseRate,
      discount: discountValue,
      finalCost
    };

    const updatedPlans = [...marketPlans, newMarketPlan];
    setMarketPlans(updatedPlans);
    await updateCampaignPlans(savedCampaign.id, updatedPlans);
    showToast(`Added plan slot for ${selectedCity} (${selectedVendor})`, 'success');

    // Reset input fields
    setSelectedState('');
    setSelectedCity('');
    setSelectedMovieId('');
  };

  const handleRemoveMarketPlan = async (planId) => {
    const updatedPlans = marketPlans.filter(p => p.id !== planId);
    setMarketPlans(updatedPlans);
    await updateCampaignPlans(savedCampaign.id, updatedPlans);
    showToast('Removed market plan from matrix', 'info');
  };

  const handleSubmitToTL = async () => {
    if (marketPlans.length === 0) {
      showToast('Please schedule at least one market plan', 'error');
      return;
    }
    await submitCampaignForApproval(savedCampaign.id);
    showToast('Campaign successfully shared with Team Lead for approval', 'success');
    navigate('ops-dashboard');
  };

  const totalCost = marketPlans.reduce((sum, mp) => sum + mp.finalCost, 0);

  return (
    <div className="space-y-8 text-left pb-12">
      
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-cinema-blue rounded-full"></span>
            {isEditing ? `Campaign Designer: ${name}` : 'New Cinema Campaign Planner'}
          </h1>
          <p className="text-slate-500 text-xs mt-1">Configure clients, schedule market dates, map cinema vendors, and audit approvals.</p>
        </div>
        <button
          onClick={goBack}
          className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 transition-colors cursor-pointer"
        >
          &larr; Back to Console
        </button>
      </div>

      {/* Grid: Details on Left, Planner Form on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form: Metadata */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h2 className="text-base font-black text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="w-1.5 h-4 bg-cinema-blue rounded-full"></span>
              1. Campaign Headers
            </h2>

            <form onSubmit={handleCreateCampaignMetadata} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Campaign Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nike Summer Run 2026"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800"
                  required
                  disabled={savedCampaign && isEditing && activeCampaign.status !== 'WIP'}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Select Client Database *</label>
                  <select
                    value={selectedClientId}
                    onChange={(e) => {
                      setSelectedClientId(e.target.value);
                      setBrand('');
                      setDiscountPercent(0);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    required
                    disabled={savedCampaign && isEditing && activeCampaign.status !== 'WIP'}
                  >
                    <option value="">-- Select Client --</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Brand Selection *</label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    required
                    disabled={!selectedClientId || (savedCampaign && isEditing && activeCampaign.status !== 'WIP')}
                  >
                    <option value="">-- Choose Brand --</option>
                    {brandsList.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Calendars: Start Date */}
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Activity Period Start *</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs font-mono"
                    required
                    disabled={savedCampaign && isEditing && activeCampaign.status !== 'WIP'}
                  />
                </div>
                {/* Calendars: End Date */}
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Activity Period End *</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs font-mono"
                    required
                    disabled={savedCampaign && isEditing && activeCampaign.status !== 'WIP'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Creative Length (Seconds)</label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    value={creativeDuration}
                    onChange={(e) => setCreativeDuration(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800"
                    disabled={savedCampaign && isEditing && activeCampaign.status !== 'WIP'}
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Standard Rate Card Select</label>
                  <select
                    value={rateCardType}
                    onChange={(e) => setRateCardType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    disabled={savedCampaign && isEditing && activeCampaign.status !== 'WIP'}
                  >
                    <option value="acme">Acme Standard Card</option>
                    <option value="vendor">Vendor Standard Card</option>
                  </select>
                </div>
              </div>

              {(!savedCampaign || (isEditing && activeCampaign.status === 'WIP')) && (
                <button
                  type="submit"
                  className="w-full py-3 bg-cinema-blue hover:bg-cinema-blue-dark text-white font-bold rounded-xl text-xs uppercase tracking-wider glow-btn-blue transition-all cursor-pointer mt-2"
                >
                  {isEditing ? 'Update Headers' : 'Lock Campaign Metadata'}
                </button>
              )}
            </form>
          </div>

          {/* Locked campaign code */}
          {savedCampaign && (
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex justify-between items-center text-xs font-semibold animate-fade-in text-slate-700">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-bold">Locked Campaign Code</span>
                <span className="font-mono font-extrabold text-sm text-cinema-blue block">{campaignCode}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-bold">Status</span>
                <span className="inline-block px-2 py-0.5 rounded bg-white border border-blue-200 text-cinema-blue text-[10px] font-extrabold uppercase mt-0.5">
                  {savedCampaign.status}
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Right Form: Market Media Planning (Only active when Campaign Metadata is locked) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className={`glass-panel p-6 rounded-2xl space-y-4 transition-all duration-300
            ${!savedCampaign ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}
          >
            <h2 className="text-base font-black text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="w-1.5 h-4 bg-cinema-yellow rounded-full"></span>
              2. Add Cinema Ad Slot (State &rarr; City &rarr; Cinema)
            </h2>

            {savedCampaign && savedCampaign.status !== 'WIP' && (
              <div className="bg-yellow-50 border border-yellow-100 text-cinema-yellow-dark text-xs p-3 rounded-xl font-bold mb-4">
                🔒 Editing is disabled because this campaign has been submitted or approved.
              </div>
            )}

            <form onSubmit={handleAddMarketPlan} className="space-y-4 text-xs font-semibold">
              
              <div className="grid grid-cols-2 gap-4">
                {/* Dependent Dropdown: State First */}
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Select State First *</label>
                  <select
                    value={selectedState}
                    onChange={(e) => {
                      setSelectedState(e.target.value);
                      setSelectedCity(''); // Reset dependent city selection
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    required
                    disabled={savedCampaign && savedCampaign.status !== 'WIP'}
                  >
                    <option value="">-- Choose State --</option>
                    {Object.keys(statesAndCities).map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* Dependent Dropdown: City Enabled after State */}
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">City Selection *</label>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    required
                    disabled={!selectedState || (savedCampaign && savedCampaign.status !== 'WIP')}
                  >
                    <option value="">-- Select City --</option>
                    {citiesList.map(ct => (
                      <option key={ct} value={ct}>{ct}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Cinema Vendor *</label>
                  <select
                    value={selectedVendor}
                    onChange={(e) => setSelectedVendor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    disabled={savedCampaign && savedCampaign.status !== 'WIP'}
                  >
                    {vendors.map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Movie selection from Database *</label>
                  <select
                    value={selectedMovieId}
                    onChange={(e) => setSelectedMovieId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    required
                    disabled={savedCampaign && savedCampaign.status !== 'WIP'}
                  >
                    <option value="">-- Choose Movie --</option>
                    {movies.map(m => (
                      <option key={m.id} value={m.id}>{m.title} (Rel: {m.releaseDate})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Movie warning box */}
              {movieWarning && (
                <div className={`p-3 rounded-xl text-xs font-bold animate-fade-in
                  ${movieWarning.includes('Warning') 
                    ? 'bg-rose-50 border border-rose-100 text-rose-600' 
                    : 'bg-blue-50 border border-blue-100 text-cinema-blue'
                  }`}
                >
                  {movieWarning}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* Audi screen suggestions rules */}
                <div>
                  <label className="block text-slate-500 mb-1.5 text-[10px] uppercase tracking-wider flex justify-between">
                    <span>Audi Selection</span>
                    {selectedMovie && (
                      <span className="text-cinema-blue font-extrabold text-[9px] lowercase bg-blue-50 border border-blue-100 px-1.5 rounded">
                        {audiType} Suggested
                      </span>
                    )}
                  </label>
                  <select
                    value={audiType}
                    onChange={(e) => setAudiType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    disabled={savedCampaign && savedCampaign.status !== 'WIP'}
                  >
                    <option value="High Capacity">High Capacity Screen 1/2 (Hindi/Reg.)</option>
                    <option value="Lower Capacity">Lower Capacity Screen 3/4 (Eng.)</option>
                    <option value="Standard">Standard Screen</option>
                    <option value="All Audis">Option for All Audis selection</option>
                  </select>
                </div>

                {/* Client pre-approved discounts list */}
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px] uppercase tracking-wider">Choose Client Discount (%) *</label>
                  <select
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-blue text-slate-800 text-xs"
                    disabled={savedCampaign && savedCampaign.status !== 'WIP'}
                  >
                    <option value="0">No Discount</option>
                    {discountList.map(disc => (
                      <option key={disc} value={disc}>{disc}% Client Special Discount</option>
                    ))}
                  </select>
                  <span className="text-[9px] text-slate-400 block mt-1">Rates are locked standard in Rate Card.</span>
                </div>
              </div>

              {savedCampaign && savedCampaign.status === 'WIP' && (
                <button
                  type="submit"
                  className="w-full py-3 bg-cinema-yellow hover:bg-cinema-yellow-dark text-white font-bold rounded-xl text-xs uppercase tracking-wider glow-btn-yellow transition-all cursor-pointer mt-2"
                >
                  Assign Movie with Plan / Add Market
                </button>
              )}
            </form>
          </div>

        </div>

      </div>

      {/* Plan Matrix Spreadsheet & Summaries */}
      {savedCampaign && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-slate-900">Campaign Planning Matrix (Spreadsheet view)</h2>
              <p className="text-slate-500 text-xs mt-0.5">Repeat the process till plan for all markets is completed.</p>
            </div>
            <span className="text-xs bg-slate-100 border px-3 py-1 rounded-xl text-slate-700 font-extrabold">
              Total Budget: ${totalCost.toFixed(2)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-extrabold uppercase text-[9px] tracking-wider pb-3">
                  <th className="pb-3 pl-2">Market (State / City)</th>
                  <th className="pb-3">Vendor Group</th>
                  <th className="pb-3">Audi Capacity</th>
                  <th className="pb-3 font-semibold">Assigned Movie</th>
                  <th className="pb-3 text-right">Standard Rate</th>
                  <th className="pb-3 text-right">Discount Apply</th>
                  <th className="pb-3 text-right">Final Proposal Cost</th>
                  {savedCampaign.status === 'WIP' && <th className="pb-3 text-right pr-2">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-700">
                {marketPlans.map(mp => (
                  <tr key={mp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 pl-2">
                      <span className="text-slate-800 block">{mp.city}</span>
                      <span className="text-[9px] text-slate-400 font-normal">{mp.state}</span>
                    </td>
                    <td className="py-3.5 text-slate-600 font-semibold">{mp.vendor}</td>
                    <td className="py-3.5">
                      <span className="bg-slate-100 border px-2 py-0.5 rounded text-[9px] text-slate-500 font-bold">
                        {mp.audiType}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-850 font-bold italic">
                      {mp.movie}
                    </td>
                    <td className="py-3.5 text-right text-slate-400 font-normal">${mp.rate}k</td>
                    <td className="py-3.5 text-right text-cinema-yellow-dark">-{mp.discount}%</td>
                    <td className="py-3.5 text-right text-cinema-blue font-extrabold">${mp.finalCost}k</td>
                    {savedCampaign.status === 'WIP' && (
                      <td className="py-3.5 text-right pr-2">
                        <button
                          onClick={() => handleRemoveMarketPlan(mp.id)}
                          className="p-1 border border-slate-200 hover:border-rose-300 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                          title="Remove Market Plan"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}

                {marketPlans.length === 0 && (
                  <tr>
                    <td colSpan="8" className="text-center py-10 text-slate-400 text-xs font-semibold">
                      Your media planning matrix spreadsheet is empty. Configure a slot above and add markets.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Operations Submission actions */}
          {savedCampaign.status === 'WIP' && marketPlans.length > 0 && (
            <div className="flex justify-between items-center border-t border-slate-100 pt-6">
              <span className="text-xs text-slate-500 font-semibold max-w-sm">
                Sharing this plan locks the draft and places it in the Team Lead's approval workspace.
              </span>
              <button
                onClick={handleSubmitToTL}
                className="px-6 py-3 bg-cinema-blue hover:bg-cinema-blue-dark text-white font-bold rounded-2xl text-xs uppercase tracking-wider glow-btn-blue transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Share with Team Lead for Approvals</span>
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

        </div>
      )}

      {/* Visual PPT Mockup Presentation Slide Block (Image 3 requirements: synopsis, summaries, calendars, map markers, smart PPT generation) */}
      {savedCampaign && marketPlans.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl space-y-6 animate-fade-in bg-slate-50 border-blue-50">
          <div>
            <h2 className="text-lg font-black text-slate-900">3. Interactive PowerPoint Presentation Slide Preview</h2>
            <p className="text-slate-500 text-xs mt-0.5">Combining plan with movie synopsis, maps, calendars, and matrices. No smart PPT required to share if not movie-based, but generated automatically for visual reporting.</p>
          </div>

          {/* Presentation Slide frame mockup (B2B design aesthetic) */}
          <div className="bg-white border-2 border-slate-200/60 rounded-3xl aspect-[16/9] w-full max-w-4xl mx-auto shadow-2xl p-8 relative overflow-hidden flex flex-col justify-between font-sans">
            {/* Slide Header */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-cinema-blue font-extrabold uppercase tracking-wider">ACME Campaign Deck</span>
                <h3 className="text-xl md:text-2xl font-black text-slate-900">{savedCampaign.name} — Media Proposal</h3>
              </div>
              <div className="bg-cinema-yellow/20 px-3 py-1 rounded-lg text-cinema-yellow-dark font-extrabold text-[10px]">
                {savedCampaign.client} / {savedCampaign.brand}
              </div>
            </div>

            {/* Slide Body Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-4 flex-1">
              
              {/* Box 1: Plan Summary & Movie synopsis */}
              <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between text-left">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">Proposal Overview</h4>
                  <p className="text-[11px] text-slate-700 leading-normal font-bold">
                    Running a {creativeDuration}s creative length ad campaign. Scheduled period spans from {startDate} to {endDate}.
                  </p>
                </div>
                <div className="border-t border-slate-200/60 pt-2.5 mt-2">
                  <h5 className="text-[8px] font-black text-cinema-blue uppercase tracking-widest">Target Films</h5>
                  <p className="text-[10px] text-slate-500 line-clamp-2 mt-1">
                    Matched targeting to high capacity screenings to maximize brand recall.
                  </p>
                </div>
              </div>

              {/* Box 2: Location Map / State Summary */}
              <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4 text-left flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Cinema Coverage Maps</h4>
                  
                  {/* Mock Map graphics */}
                  <div className="bg-blue-100/50 rounded-xl h-24 relative overflow-hidden border border-blue-200/40 flex items-center justify-center">
                    {/* Simulated Map points */}
                    <div className="absolute top-1/3 left-1/4 w-3 h-3 rounded-full bg-cinema-blue border-2 border-white animate-ping"></div>
                    <div className="absolute top-1/3 left-1/4 w-2 h-2 rounded-full bg-cinema-blue border border-white"></div>
                    
                    <div className="absolute bottom-1/4 right-1/3 w-3 h-3 rounded-full bg-cinema-yellow border-2 border-white animate-ping"></div>
                    <div className="absolute bottom-1/4 right-1/3 w-2 h-2 rounded-full bg-cinema-yellow border border-white"></div>

                    <span className="text-[9px] font-black text-cinema-blue uppercase tracking-wider bg-white/95 px-2 py-0.5 rounded border shadow-sm z-10">
                      Map Markers Active
                    </span>
                  </div>
                </div>

                <div className="text-[10px] font-bold text-slate-500 pt-1">
                  Proposed: {marketPlans.map(mp => mp.city).join(', ')}
                </div>
              </div>

              {/* Box 3: Matrix Schedule Calendar summary */}
              <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4 text-left flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">Schedule Calendar</h4>
                  
                  {/* Fake Grid Calendar blocks */}
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <span 
                        key={i} 
                        className={`aspect-square rounded flex items-center justify-center text-[7px] font-bold
                          ${i >= 2 && i <= 10 
                            ? 'bg-cinema-blue text-white shadow-sm' 
                            : 'bg-slate-100 text-slate-400'
                          }`}
                      >
                        {i + 1}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-200/60 pt-2.5 text-[9px] font-bold flex justify-between">
                  <span className="text-slate-400">Total Budget:</span>
                  <span className="text-cinema-blue font-black">${totalCost.toFixed(2)}k</span>
                </div>
              </div>

            </div>

            {/* Slide Footer */}
            <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-[8px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Cinema Acme B2B Proposal Deck</span>
              <span>© {new Date().getFullYear()} Acme Ltd. All rights reserved.</span>
            </div>
          </div>

          <div className="flex justify-center mt-4">
            <button
              onClick={() => {
                showToast('Smart PPT Presentation exported successfully! Saved to workspace downloads.', 'success');
              }}
              className="px-5 py-2.5 bg-white border border-slate-200 hover:border-cinema-blue hover:text-cinema-blue rounded-xl text-xs font-bold text-slate-600 transition-colors cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <svg className="w-4 h-4 text-cinema-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Export B2B Smart PPT Proposal</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
