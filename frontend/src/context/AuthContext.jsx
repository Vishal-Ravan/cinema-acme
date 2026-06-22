import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const B2B_USERS = [
  { id: 'u0', name: 'Admin User', email: 'admin@acme.com', password: 'admin123', role: 'admin' },
  { id: 'u1', name: 'Operations User', email: 'ops@acme.com', password: 'ops123', role: 'operation' },
  { id: 'u2', name: 'Team Lead', email: 'tl@acme.com', password: 'tl123', role: 'tl' }
];

const CLIENT_DATABASE = [
  { id: 'c1', name: 'Nike', brands: ['Nike Air Max', 'Nike Pegasus', 'Nike Run Campaign'], approvedDiscounts: [15, 8] },
  { id: 'c2', name: 'Coca-Cola', brands: ['Coke Classic', 'Coke Zero', 'Fanta Orange'], approvedDiscounts: [12, 5] },
  { id: 'c3', name: 'Samsung', brands: ['Galaxy S26 Ultra', 'Galaxy Z Fold', 'Neo QLED TV'], approvedDiscounts: [10, 4] },
  { id: 'c4', name: 'Netflix', brands: ['Stranger Things Season 5 Promo', 'Squid Game S2 Ads'], approvedDiscounts: [10, 7] },
  { id: 'c5', name: 'Apple', brands: ['iPhone 18 Pro Max', 'Apple Watch Ultra 3'], approvedDiscounts: [18, 5] }
];

const STATES_AND_CITIES = {
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubballi', 'Mangaluru'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane'],
  'Delhi NCR': ['New Delhi', 'Noida', 'Gurugram'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai']
};

const VENDORS = ['PVR Inox', 'Cinepolis', 'UFO Moviez', 'Qube Cinema'];

const INHOUSE_MOVIES = [
  { id: 'm1', title: 'Dune: Part Two', genre: 'Sci-Fi / Adventure', releaseDate: '2026-03-01', description: 'Paul Atreides unites with Chani and the Fremen to seek revenge against the conspirators.', language: 'English', rating: 'PG-13' },
  { id: 'm2', title: 'Interstellar (Re-release)', genre: 'Sci-Fi / Drama', releaseDate: '2026-06-15', description: 'A group of astronauts travel through a wormhole in search of a new home for humanity.', language: 'English', rating: 'PG-13' },
  { id: 'm3', title: 'Pushpa 2: The Rule', genre: 'Action / Drama', releaseDate: '2026-05-15', description: 'The clash continues between Pushpa Raj and SP Bhanwar Singh Shekhawat.', language: 'Hindi / Regional', rating: 'R' },
  { id: 'm4', title: 'Avatar: Fire and Ash', genre: 'Sci-Fi / Adventure', releaseDate: '2026-12-18', description: 'Jake Sully and Neytiri encounter a aggressive volcanic clan of Na\'vi.', language: 'English', rating: 'PG-13' },
  { id: 'm5', title: 'Singham Again', genre: 'Action / Masala', releaseDate: '2026-04-10', description: 'Bajirao Singham returns to battle a dangerous international syndicate.', language: 'Hindi / Regional', rating: 'PG-13' }
];

const RATE_CARDS = {
  acme: { standard: 15, highCapacity: 25, lowerCapacity: 10 },
  vendor: { standard: 18, highCapacity: 28, lowerCapacity: 12 }
};



const normalizeUser = (user) => ({
  ...user,
  id: user._id || user.id,
  role: user.role
});

const normalizeCampaign = (campaign) => ({
  ...campaign,
  id: campaign._id || campaign.id,
  name: campaign.campaignName || campaign.name,
  client: campaign.clientName || campaign.client,
  brand: campaign.brand || '',
  startDate: campaign.startDate || '',
  endDate: campaign.endDate || '',
  creativeDuration: campaign.creativeDuration || 10,
  rateCardType: campaign.rateCardType || 'acme',
  status: campaign.status || 'WIP',
  marketPlans: campaign.marketPlans || [],
  clientApprovalDetails: campaign.clientApprovalDetails,
  poDetails: campaign.poDetails
});

const toCampaignPayload = (campaign) => {
  const {
    id,
    _id,
    __v,
    createdAt,
    updatedAt,
    createdBy,
    ...payload
  } = campaign;

  return {
    ...payload,
    campaignName: campaign.name || campaign.campaignName,
    clientName: campaign.client || campaign.clientName
  };
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('acme_b2b_current_user');
    return saved ? normalizeUser(JSON.parse(saved)) : null;
  });

  const [campaigns, setCampaigns] = useState([]);
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(false);
  const [apiError, setApiError] = useState('');
  const [meta, setMeta] = useState({
    clients: CLIENT_DATABASE,
    statesAndCities: STATES_AND_CITIES,
    vendors: VENDORS,
    movies: INHOUSE_MOVIES,
    rates: RATE_CARDS,
    roles: ['admin', 'tl', 'operation']
  });

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const data = await api.getMeta();
        setMeta(data);
      } catch (error) {
        setApiError(error.message);
      }
    };

    loadMeta();
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('acme_b2b_current_user', JSON.stringify(currentUser));
      if (currentUser.token) {
        localStorage.setItem('acme_b2b_token', currentUser.token);
      }
    } else {
      localStorage.removeItem('acme_b2b_current_user');
      localStorage.removeItem('acme_b2b_token');
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser?.token) {
      setCampaigns([]);
      return;
    }

    loadCampaigns();
  }, [currentUser?.token]);

  const loadCampaigns = async () => {
    setIsLoadingCampaigns(true);
    setApiError('');

    try {
      const data = await api.getCampaigns();
      setCampaigns(data.map(normalizeCampaign));
    } catch (error) {
      setApiError(error.message);
      setCampaigns([]);
    } finally {
      setIsLoadingCampaigns(false);
    }
  };

  const login = async (email, password) => {
    try {
      const user = normalizeUser(await api.login({ email, password }));
      setCurrentUser(user);
      return { success: true, user };
    } catch (error) {
      const demoUser = B2B_USERS.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (demoUser && error.message.toLowerCase().includes('not found')) {
        try {
          const user = normalizeUser(await api.register({
            name: demoUser.name,
            email: demoUser.email,
            password: demoUser.password,
            role: demoUser.role
          }));
          setCurrentUser(user);
          return { success: true, user };
        } catch (registerError) {
          return { success: false, message: registerError.message };
        }
      }

      return { success: false, message: error.message };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setCampaigns([]);
  };

  const addCampaign = async (campData) => {
    const savedCampaign = await api.createCampaign(toCampaignPayload({
      status: 'WIP',
      marketPlans: [],
      ...campData
    }));
    const newCamp = normalizeCampaign(savedCampaign);
    setCampaigns(prev => [newCamp, ...prev]);
    return newCamp;
  };

  const saveCampaign = async (campId, patch) => {
    const savedCampaign = await api.updateCampaign(campId, toCampaignPayload(patch));
    const normalized = normalizeCampaign(savedCampaign);
    setCampaigns(prev => prev.map(c => c.id === campId ? normalized : c));
    return normalized;
  };

  const updateCampaignPlans = async (campId, plans) => {
    const existing = campaigns.find(c => c.id === campId);
    setCampaigns(prev => prev.map(c => c.id === campId ? { ...c, marketPlans: plans } : c));
    return saveCampaign(campId, { ...existing, marketPlans: plans });
  };

  const submitCampaignForApproval = async (campId) => {
    const existing = campaigns.find(c => c.id === campId);
    return saveCampaign(campId, { ...existing, status: 'Pending TL Approval' });
  };

  const approveCampaignByTL = async (campId) => {
    const existing = campaigns.find(c => c.id === campId);
    return saveCampaign(campId, { ...existing, status: 'Approved by TL' });
  };

  const rejectCampaignByTL = async (campId) => {
    const existing = campaigns.find(c => c.id === campId);
    return saveCampaign(campId, { ...existing, status: 'WIP' });
  };

  const recordClientApproval = async (campId, clientName, approvedVia) => {
    const existing = campaigns.find(c => c.id === campId);
    const poNumber = `PO-${clientName.substr(0, 4).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const totalBudget = existing.marketPlans.reduce((sum, mp) => sum + mp.finalCost, 0);

    return saveCampaign(campId, {
      ...existing,
      status: 'Client Approved',
      clientApprovalDetails: {
        clientName,
        approvedVia,
        timeOfApproval: new Date().toISOString()
      },
      poDetails: {
        poNumber,
        dateGenerated: new Date().toISOString(),
        totalBudget: Number(totalBudget.toFixed(2))
      }
    });
  };

  const deleteCampaign = async (campId) => {
    await api.deleteCampaign(campId);
    setCampaigns(prev => prev.filter(c => c.id !== campId));
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      campaigns,
      isLoadingCampaigns,
      apiError,
      clients: meta.clients,
      statesAndCities: meta.statesAndCities,
      vendors: meta.vendors,
      movies: meta.movies,
      rates: meta.rates,
      roles: meta.roles,
      login,
      logout,
      loadCampaigns,
      addCampaign,
      saveCampaign,
      updateCampaignPlans,
      submitCampaignForApproval,
      approveCampaignByTL,
      rejectCampaignByTL,
      recordClientApproval,
      deleteCampaign
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
export { B2B_USERS };
