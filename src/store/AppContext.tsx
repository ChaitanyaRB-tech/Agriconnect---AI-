import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_BIDS,
  SEED_DIAGNOSES,
  SEED_EQUIPMENT,
  SEED_EQUIPMENT_ORDERS,
  SEED_LISTINGS,
  SEED_LOGISTICS,
  SEED_MARKET_PRICES,
  SEED_NOTIFICATIONS,
  SEED_PROFILES,
  SEED_QUALITY_ASSESSMENTS,
  SEED_REVIEWS,
  SEED_REWARDS,
  SEED_TRANSACTIONS,
  SEED_WALLET_TX,
  SEED_WALLETS,
  SEED_WEATHER_ALERTS,
} from '@/data/seedData';
import { getDictionary, type TranslationDictionary } from '@/i18n/languages';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  AiChatMessage,
  AiChatSession,
  Bid,
  CropDiagnosis,
  CropListing,
  EquipmentOrder,
  EquipmentProduct,
  ListingMessage,
  LogisticsRequest,
  MarketPriceRecord,
  NotificationItem,
  Profile,
  QualityAssessment,
  RewardEntry,
  Transaction,
  UserReview,
  UserRole,
  Wallet,
  WalletTransaction,
  WeatherAlert,
} from '@/types/domain';

interface PersistedPlatformState {
  profiles: Profile[];
  listings: CropListing[];
  bids: Bid[];
  transactions: Transaction[];
  wallets: Wallet[];
  walletTransactions: WalletTransaction[];
  rewards: RewardEntry[];
  equipment: EquipmentProduct[];
  equipmentOrders: EquipmentOrder[];
  notifications: NotificationItem[];
  diagnoses: CropDiagnosis[];
  chatSessions: AiChatSession[];
  marketPrices: MarketPriceRecord[];
  weatherAlerts: WeatherAlert[];
  qualityAssessments: QualityAssessment[];
  logisticsRequests: LogisticsRequest[];
  reviews: UserReview[];
  listingMessages: ListingMessage[];
}

const STORAGE_KEY = 'agriconnect_ai_state_v1';
const USER_KEY = 'agriconnect_ai_current_user_id';
const LANG_KEY = 'agriconnect_ai_language';

function buildInitialState(): PersistedPlatformState {
  return {
    profiles: SEED_PROFILES,
    listings: SEED_LISTINGS,
    bids: SEED_BIDS,
    transactions: SEED_TRANSACTIONS,
    wallets: SEED_WALLETS,
    walletTransactions: SEED_WALLET_TX,
    rewards: SEED_REWARDS,
    equipment: SEED_EQUIPMENT,
    equipmentOrders: SEED_EQUIPMENT_ORDERS,
    notifications: SEED_NOTIFICATIONS,
    diagnoses: SEED_DIAGNOSES,
    chatSessions: [],
    marketPrices: SEED_MARKET_PRICES,
    weatherAlerts: SEED_WEATHER_ALERTS,
    qualityAssessments: SEED_QUALITY_ASSESSMENTS,
    logisticsRequests: SEED_LOGISTICS,
    reviews: SEED_REVIEWS,
    listingMessages: [
      {
        id: 'lmsg-1',
        listingId: 'listing-1',
        senderId: 'buyer-1',
        senderName: 'Vikram Deshmukh',
        senderRole: 'buyer',
        body: 'Namaste Ramesh ji, can your lot be loaded onto a 6-ton truck directly from the Bhadravathi farm gate?',
        createdAt: '2026-11-30T10:12:00Z',
      },
      {
        id: 'lmsg-2',
        listingId: 'listing-1',
        senderId: 'farmer-1',
        senderName: 'Ramesh Gowda',
        senderRole: 'farmer',
        body: 'Yes sir, paved road access is available right up to our drying yard.',
        createdAt: '2026-11-30T10:20:00Z',
      },
    ],
  };
}

function loadPersistedState(): PersistedPlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedPlatformState>;
    const base = buildInitialState();
    return { ...base, ...parsed };
  } catch {
    return buildInitialState();
  }
}

interface ActionResult {
  ok: boolean;
  message: string;
  data?: unknown;
}

interface AppContextValue extends PersistedPlatformState {
  currentUser: Profile | null;
  language: string;
  t: TranslationDictionary;
  backendMode: 'supabase-live' | 'hackathon-demo-sync';
  setLanguage: (code: string) => void;
  loginWithRoleDemo: (role: UserRole) => Profile;
  loginWithCredentials: (identifier: string, role?: UserRole) => ActionResult;
  registerAccount: (input: {
    role: 'farmer' | 'buyer';
    fullName: string;
    phone: string;
    email: string;
    location: string;
    district: string;
    state: string;
    preferredLanguage: string;
    primaryCrops: string[];
    farmSizeAcres?: number;
    businessName?: string;
    gstNumber?: string;
  }) => ActionResult;
  logout: () => void;
  updateProfile: (updates: Partial<Profile>) => void;
  createListing: (input: {
    cropName: string;
    variety: string;
    category: CropListing['category'];
    quantityQuintals: number;
    minAcceptablePrice: number;
    qualityGrade: 'A' | 'B' | 'C';
    harvestDate: string;
    location: string;
    district: string;
    state: string;
    description: string;
    imageUrls?: string[];
  }) => ActionResult;
  updateListingStatus: (listingId: string, status: CropListing['status']) => void;
  placeBid: (input: {
    listingId: string;
    pricePerQuintal: number;
    quantityQuintals: number;
    deliveryTerms: string;
    notes: string;
  }) => ActionResult;
  acceptBid: (bidId: string) => ActionResult;
  rejectBid: (bidId: string) => ActionResult;
  topupWallet: (amount: number, method: string) => ActionResult;
  payTransactionWithWallet: (transactionId: string) => ActionResult;
  refundTransaction: (transactionId: string) => ActionResult;
  orderEquipment: (input: {
    productId: string;
    quantity: number;
    pointsToUse: number;
    shippingAddress: string;
  }) => ActionResult;
  upsertEquipmentProduct: (product: Omit<EquipmentProduct, 'id'> & { id?: string }) => void;
  toggleUserVerified: (userId: string) => void;
  toggleUserActive: (userId: string) => void;
  saveDiagnosis: (diag: Omit<CropDiagnosis, 'id' | 'createdAt' | 'userId'>) => CropDiagnosis;
  saveQualityAssessment: (qa: Omit<QualityAssessment, 'id' | 'createdAt' | 'userId'>) => QualityAssessment;
  createChatSession: (title?: string) => AiChatSession;
  appendChatMessage: (sessionId: string, msg: Omit<AiChatMessage, 'id' | 'createdAt' | 'sessionId'>) => void;
  bookLogistics: (input: {
    transactionId: string;
    providerName: string;
    vehicleType: string;
    distanceKm: number;
    estimatedCost: number;
    estimatedDeliveryHours: number;
  }) => ActionResult;
  advanceLogisticsStatus: (logisticsId: string, status: LogisticsRequest['status']) => void;
  submitReview: (input: {
    transactionId: string;
    revieweeId: string;
    rating: number;
    comment: string;
  }) => ActionResult;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  sendListingMessage: (listingId: string, body: string) => ActionResult;
  resetDemoPlatform: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedPlatformState>(() => loadPersistedState());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    localStorage.getItem(USER_KEY)
  );
  const [language, setLanguageState] = useState<string>(
    () => localStorage.getItem(LANG_KEY) || 'en'
  );

  const persistAndBroadcast = useCallback((next: PersistedPlatformState) => {
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      const bc = new BroadcastChannel('agriconnect-live-sync');
      bc.postMessage({ type: 'STATE_SYNC', payload: next });
      bc.close();
    } catch {
      // Ignore storage quota or BroadcastChannel errors
    }
  }, []);

  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('agriconnect-live-sync');
      bc.onmessage = (event) => {
        if (event.data?.type === 'STATE_SYNC' && event.data.payload) {
          setState(event.data.payload as PersistedPlatformState);
        }
      };
    } catch {
      // BroadcastChannel unsupported
    }
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as PersistedPlatformState);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      bc?.close();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Optional Supabase Realtime subscription when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel('agriconnect-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bids' }, () => {
        // Hook ready for live DB hydration
      })
      .subscribe();
    return () => {
      void supabase?.removeChannel(channel);
    };
  }, []);

  const currentUser = useMemo(
    () => state.profiles.find((p) => p.id === currentUserId) ?? null,
    [state.profiles, currentUserId]
  );

  const setLanguage = useCallback(
    (code: string) => {
      setLanguageState(code);
      localStorage.setItem(LANG_KEY, code);
      if (currentUserId) {
        setState((prev) => {
          const next = {
            ...prev,
            profiles: prev.profiles.map((p) =>
              p.id === currentUserId ? { ...p, preferredLanguage: code } : p
            ),
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          return next;
        });
      }
    },
    [currentUserId]
  );

  const loginWithRoleDemo = useCallback(
    (role: UserRole): Profile => {
      const found =
        state.profiles.find((p) => p.role === role && p.isActive) ?? state.profiles[0];
      setCurrentUserId(found.id);
      localStorage.setItem(USER_KEY, found.id);
      return found;
    },
    [state.profiles]
  );

  const loginWithCredentials = useCallback(
    (identifier: string, role?: UserRole): ActionResult => {
      const clean = identifier.trim().toLowerCase();
      if (!clean) {
        return { ok: false, message: 'Please enter your mobile number or email.' };
      }
      const match = state.profiles.find(
        (p) =>
          (p.email.toLowerCase() === clean ||
            p.phone.replace(/\s+/g, '').includes(clean.replace(/\s+/g, ''))) &&
          (!role || p.role === role)
      );
      if (!match) {
        return {
          ok: false,
          message: 'Account not found. Try Quick Demo Login or register a new free account.',
        };
      }
      if (!match.isActive) {
        return { ok: false, message: 'This account is suspended by platform admin.' };
      }
      setCurrentUserId(match.id);
      localStorage.setItem(USER_KEY, match.id);
      return { ok: true, message: `Welcome back, ${match.fullName}`, data: match };
    },
    [state.profiles]
  );

  const registerAccount: AppContextValue['registerAccount'] = useCallback(
    (input) => {
      if (!input.fullName.trim() || !input.phone.trim()) {
        return { ok: false, message: 'Full name and mobile number are required.' };
      }
      const id = `${input.role}-${Date.now()}`;
      const newProfile: Profile = {
        id,
        role: input.role,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim() || `${input.role}.${Date.now()}@agriconnect.in`,
        location: input.location.trim(),
        district: input.district.trim(),
        state: input.state.trim() || 'Karnataka',
        preferredLanguage: input.preferredLanguage || language,
        primaryCrops: input.primaryCrops,
        farmSizeAcres: input.farmSizeAcres ?? 0,
        businessName: input.businessName,
        gstNumber: input.gstNumber,
        verifiedContact: true,
        platformVerified: false,
        profileCompleteness: input.location && input.primaryCrops.length > 0 ? 85 : 65,
        rewardPoints: input.role === 'farmer' ? 250 : 0,
        isActive: true,
        createdAt: new Date().toISOString(),
      };

      const nextWallets =
        input.role === 'buyer'
          ? [
              ...state.wallets,
              {
                buyerId: id,
                balance: 0,
                lowBalanceThreshold: 25000,
                updatedAt: new Date().toISOString(),
              },
            ]
          : state.wallets;

      const nextRewards: RewardEntry[] =
        input.role === 'farmer'
          ? [
              {
                id: `rew-${Date.now()}`,
                farmerId: id,
                points: 250,
                actionType: 'registration',
                description: 'Free Farmer Registration Welcome Loyalty Points',
                createdAt: new Date().toISOString(),
              },
              ...state.rewards,
            ]
          : state.rewards;

      const welcomeNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        userId: id,
        title:
          input.role === 'farmer'
            ? 'Free Farmer Account Activated (+250 pts)'
            : 'Buyer Account Ready',
        message:
          input.role === 'farmer'
            ? 'Zero registration fee! List your first crop to receive live buyer bids.'
            : 'Browse crops and place bids immediately. Fund your prepaid wallet when settling orders.',
        type: input.role === 'farmer' ? 'reward' : 'system',
        link: input.role === 'farmer' ? '/farmer/listings/new' : '/buyer/marketplace',
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      const next: PersistedPlatformState = {
        ...state,
        profiles: [...state.profiles, newProfile],
        wallets: nextWallets,
        rewards: nextRewards,
        notifications: [welcomeNotif, ...state.notifications],
      };

      persistAndBroadcast(next);
      setCurrentUserId(id);
      localStorage.setItem(USER_KEY, id);
      setLanguageState(newProfile.preferredLanguage);
      localStorage.setItem(LANG_KEY, newProfile.preferredLanguage);

      return { ok: true, message: 'Registration complete!', data: newProfile };
    },
    [language, persistAndBroadcast, state]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    localStorage.removeItem(USER_KEY);
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<Profile>) => {
      if (!currentUserId) return;
      const next: PersistedPlatformState = {
        ...state,
        profiles: state.profiles.map((p) =>
          p.id === currentUserId
            ? {
                ...p,
                ...updates,
                profileCompleteness: Math.min(100, Math.max(p.profileCompleteness, 95)),
              }
            : p
        ),
      };
      persistAndBroadcast(next);
    },
    [currentUserId, persistAndBroadcast, state]
  );

  const createListing: AppContextValue['createListing'] = useCallback(
    (input) => {
      if (!currentUser || currentUser.role !== 'farmer') {
        return { ok: false, message: 'Only registered farmers can create crop listings.' };
      }
      if (input.quantityQuintals <= 0 || input.minAcceptablePrice <= 0) {
        return { ok: false, message: 'Quantity and minimum acceptable price must be positive.' };
      }

      const id = `listing-${Date.now()}`;
      const newListing: CropListing = {
        id,
        farmerId: currentUser.id,
        farmerName: currentUser.fullName,
        cropName: input.cropName.trim(),
        variety: input.variety.trim() || 'Standard Local Variety',
        category: input.category,
        quantityQuintals: Number(input.quantityQuintals),
        minAcceptablePrice: Number(input.minAcceptablePrice),
        qualityGrade: input.qualityGrade,
        harvestDate: input.harvestDate,
        location: input.location.trim(),
        district: input.district.trim() || currentUser.district,
        state: input.state.trim() || currentUser.state,
        description: input.description.trim(),
        imageUrls:
          input.imageUrls && input.imageUrls.length > 0
            ? input.imageUrls
            : [input.category === 'Vegetables' ? '/images/crop-vegetables.jpg' : '/images/crop-grain.jpg'],
        status: 'open',
        highestBid: 0,
        bidCount: 0,
        endsAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };

      const rewardPts = 150;
      const rewardEntry: RewardEntry = {
        id: `rew-${Date.now()}`,
        farmerId: currentUser.id,
        points: rewardPts,
        actionType: 'listing_created',
        description: `Listed ${newListing.quantityQuintals} qtl of ${newListing.cropName}`,
        createdAt: new Date().toISOString(),
      };

      const next: PersistedPlatformState = {
        ...state,
        listings: [newListing, ...state.listings],
        rewards: [rewardEntry, ...state.rewards],
        profiles: state.profiles.map((p) =>
          p.id === currentUser.id ? { ...p, rewardPoints: p.rewardPoints + rewardPts } : p
        ),
      };
      persistAndBroadcast(next);
      return { ok: true, message: 'Crop listing published (+150 reward points)!', data: newListing };
    },
    [currentUser, persistAndBroadcast, state]
  );

  const updateListingStatus = useCallback(
    (listingId: string, status: CropListing['status']) => {
      const next: PersistedPlatformState = {
        ...state,
        listings: state.listings.map((l) => (l.id === listingId ? { ...l, status } : l)),
      };
      persistAndBroadcast(next);
    },
    [persistAndBroadcast, state]
  );

  const placeBid: AppContextValue['placeBid'] = useCallback(
    (input) => {
      if (!currentUser || currentUser.role !== 'buyer') {
        return { ok: false, message: 'Please sign in as a buyer to place bids.' };
      }
      const listing = state.listings.find((l) => l.id === input.listingId);
      if (!listing || listing.status !== 'open') {
        return { ok: false, message: 'This crop listing is no longer open for bidding.' };
      }
      if (listing.farmerId === currentUser.id) {
        return { ok: false, message: 'You cannot place a bid on your own crop listing.' };
      }
      if (input.pricePerQuintal < listing.minAcceptablePrice) {
        return {
          ok: false,
          message: `Bid must meet or exceed farmer minimum price of ₹${listing.minAcceptablePrice}/qtl.`,
        };
      }
      if (input.pricePerQuintal <= listing.highestBid) {
        return {
          ok: false,
          message: `Bid must beat current highest bid of ₹${listing.highestBid}/qtl.`,
        };
      }

      const newBid: Bid = {
        id: `bid-${Date.now()}`,
        listingId: listing.id,
        buyerId: currentUser.id,
        buyerName: currentUser.fullName,
        buyerBusiness: currentUser.businessName || currentUser.fullName,
        pricePerQuintal: Number(input.pricePerQuintal),
        quantityQuintals: Number(input.quantityQuintals || listing.quantityQuintals),
        totalAmount: Number(input.pricePerQuintal) * Number(input.quantityQuintals || listing.quantityQuintals),
        deliveryTerms: input.deliveryTerms.trim() || 'Farm-gate pickup within 48 hours',
        notes: input.notes.trim(),
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      const prevTopBuyers = state.bids
        .filter((b) => b.listingId === listing.id && b.status === 'active' && b.buyerId !== currentUser.id)
        .map((b) => b.buyerId);

      const updatedBids = state.bids.map((b) =>
        b.listingId === listing.id && b.status === 'active' ? { ...b, status: 'outbid' as const } : b
      );

      const farmerNotif: NotificationItem = {
        id: `notif-${Date.now()}-f`,
        userId: listing.farmerId,
        title: `New Highest Bid on ${listing.cropName}: ₹${newBid.pricePerQuintal}/qtl`,
        message: `${newBid.buyerBusiness} bid ₹${newBid.totalAmount.toLocaleString('en-IN')} total.`,
        type: 'bid',
        link: `/farmer/bidding/${listing.id}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      const outbidNotifs: NotificationItem[] = [...new Set(prevTopBuyers)].map((bId, idx) => ({
        id: `notif-${Date.now()}-ob-${idx}`,
        userId: bId,
        title: `Outbid on ${listing.cropName}`,
        message: `New highest bid is ₹${newBid.pricePerQuintal}/qtl. Raise your bid in the live terminal.`,
        type: 'bid',
        link: `/buyer/bidding/${listing.id}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      }));

      const next: PersistedPlatformState = {
        ...state,
        bids: [newBid, ...updatedBids],
        listings: state.listings.map((l) =>
          l.id === listing.id
            ? { ...l, highestBid: newBid.pricePerQuintal, bidCount: l.bidCount + 1 }
            : l
        ),
        notifications: [farmerNotif, ...outbidNotifs, ...state.notifications],
      };

      persistAndBroadcast(next);
      return { ok: true, message: 'Live bid placed successfully!', data: newBid };
    },
    [currentUser, persistAndBroadcast, state]
  );

  const acceptBid: AppContextValue['acceptBid'] = useCallback(
    (bidId) => {
      const bid = state.bids.find((b) => b.id === bidId);
      if (!bid) return { ok: false, message: 'Bid not found.' };
      const listing = state.listings.find((l) => l.id === bid.listingId);
      if (!listing || listing.status !== 'open') {
        return { ok: false, message: 'Listing is already closed or sold.' };
      }

      const buyerWallet = state.wallets.find((w) => w.buyerId === bid.buyerId);
      const canAutoSettle = buyerWallet && buyerWallet.balance >= bid.totalAmount;
      const receiptNumber = `AGC-RCPT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const tx: Transaction = {
        id: `tx-${Date.now()}`,
        listingId: listing.id,
        bidId: bid.id,
        farmerId: listing.farmerId,
        farmerName: listing.farmerName,
        buyerId: bid.buyerId,
        buyerName: bid.buyerName,
        cropName: listing.cropName,
        quantityQuintals: bid.quantityQuintals,
        pricePerQuintal: bid.pricePerQuintal,
        totalAmount: bid.totalAmount,
        paymentStatus: canAutoSettle ? 'paid' : 'pending',
        settlementMethod: canAutoSettle ? 'buyer_prepaid_wallet' : 'escrow_pending',
        receiptNumber,
        createdAt: new Date().toISOString(),
      };

      const txBonusPoints = 350;
      const rewardEntry: RewardEntry = {
        id: `rew-${Date.now()}`,
        farmerId: listing.farmerId,
        points: txBonusPoints,
        actionType: 'transaction_completed',
        description: `Accepted competitive bid for ${listing.cropName} (${receiptNumber})`,
        createdAt: new Date().toISOString(),
      };

      let nextWallets = state.wallets;
      let nextWalletTx = state.walletTransactions;
      const extraNotifs: NotificationItem[] = [];

      if (canAutoSettle && buyerWallet) {
        const newBal = buyerWallet.balance - bid.totalAmount;
        nextWallets = state.wallets.map((w) =>
          w.buyerId === bid.buyerId
            ? { ...w, balance: newBal, updatedAt: new Date().toISOString() }
            : w
        );
        nextWalletTx = [
          {
            id: `wtx-${Date.now()}`,
            buyerId: bid.buyerId,
            type: 'payment',
            amount: bid.totalAmount,
            paymentMethod: 'Prepaid Wallet Instant Settlement',
            referenceId: receiptNumber,
            description: `Paid ${listing.farmerName} for ${bid.quantityQuintals} qtl ${listing.cropName}`,
            status: 'completed',
            createdAt: new Date().toISOString(),
          },
          ...state.walletTransactions,
        ];
        if (newBal < buyerWallet.lowBalanceThreshold) {
          extraNotifs.push({
            id: `notif-low-${Date.now()}`,
            userId: bid.buyerId,
            title: 'Low Wallet Balance Alert',
            message: `Wallet balance dropped to ₹${newBal.toLocaleString('en-IN')}. Top up before your next auction.`,
            type: 'wallet',
            link: '/buyer/wallet',
            isRead: false,
            createdAt: new Date().toISOString(),
          });
        }
      }

      const defaultLogistics: LogisticsRequest = {
        id: `log-${Date.now()}`,
        transactionId: tx.id,
        farmerId: listing.farmerId,
        buyerId: bid.buyerId,
        providerName: 'KisanHaul Agro Freight (Demo Partner)',
        vehicleType: bid.quantityQuintals > 40 ? '10-Ton Eicher Farm Truck' : '4-Ton Tata Ace Pickup',
        distanceKm: 64,
        estimatedCost: Math.round(bid.quantityQuintals * 55),
        estimatedDeliveryHours: 10,
        status: 'quote',
        trackingCode: `KH-${Math.floor(100000 + Math.random() * 899999)}`,
        netFarmerProceeds: bid.totalAmount - Math.round(bid.quantityQuintals * 55),
        createdAt: new Date().toISOString(),
      };

      const buyerWonNotif: NotificationItem = {
        id: `notif-win-${Date.now()}`,
        userId: bid.buyerId,
        title: `Bid Accepted! ${listing.cropName}`,
        message: canAutoSettle
          ? `Settled via Prepaid Wallet (${receiptNumber}). Digital invoice auto-generated in Transactions.`
          : `Farmer accepted your bid! Complete payment from your Prepaid Wallet in Won Auctions (Invoice ${receiptNumber}).`,
        type: 'transaction',
        link: '/buyer/won-auctions',
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      const farmerRewardNotif: NotificationItem = {
        id: `notif-rew-${Date.now()}`,
        userId: listing.farmerId,
        title: `Trade Confirmed +${txBonusPoints} Points`,
        message: `Sold ${listing.cropName} at ₹${bid.pricePerQuintal}/qtl. Digital invoice ${receiptNumber} auto-generated.`,
        type: 'reward',
        link: '/farmer/transactions',
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      const next: PersistedPlatformState = {
        ...state,
        listings: state.listings.map((l) =>
          l.id === listing.id ? { ...l, status: 'sold', highestBid: bid.pricePerQuintal } : l
        ),
        bids: state.bids.map((b) => {
          if (b.id === bid.id) return { ...b, status: 'accepted' };
          if (b.listingId === listing.id) return { ...b, status: 'rejected' };
          return b;
        }),
        transactions: [tx, ...state.transactions],
        rewards: [rewardEntry, ...state.rewards],
        profiles: state.profiles.map((p) =>
          p.id === listing.farmerId ? { ...p, rewardPoints: p.rewardPoints + txBonusPoints } : p
        ),
        wallets: nextWallets,
        walletTransactions: nextWalletTx,
        logisticsRequests: [defaultLogistics, ...state.logisticsRequests],
        notifications: [farmerRewardNotif, buyerWonNotif, ...extraNotifs, ...state.notifications],
      };

      persistAndBroadcast(next);
      return {
        ok: true,
        message: canAutoSettle
          ? `Bid accepted & settled via Buyer Wallet (${receiptNumber}). +${txBonusPoints} reward points awarded!`
          : `Bid accepted! Awaiting buyer wallet settlement (${receiptNumber}). +${txBonusPoints} reward points awarded!`,
        data: tx,
      };
    },
    [persistAndBroadcast, state]
  );

  const rejectBid: AppContextValue['rejectBid'] = useCallback(
    (bidId) => {
      const bid = state.bids.find((b) => b.id === bidId);
      if (!bid) return { ok: false, message: 'Bid not found.' };
      const next: PersistedPlatformState = {
        ...state,
        bids: state.bids.map((b) => (b.id === bidId ? { ...b, status: 'rejected' } : b)),
      };
      persistAndBroadcast(next);
      return { ok: true, message: 'Bid rejected.' };
    },
    [persistAndBroadcast, state]
  );

  const topupWallet: AppContextValue['topupWallet'] = useCallback(
    (amount, method) => {
      if (!currentUser || currentUser.role !== 'buyer') {
        return { ok: false, message: 'Only buyers have prepaid wallets.' };
      }
      if (!amount || amount < 500) {
        return { ok: false, message: 'Minimum wallet top-up is ₹500.' };
      }

      const existing = state.wallets.find((w) => w.buyerId === currentUser.id);
      const refId = `PAY-SBX-${Math.floor(10000 + Math.random() * 89999)}`;
      const updatedWallets = existing
        ? state.wallets.map((w) =>
            w.buyerId === currentUser.id
              ? { ...w, balance: w.balance + amount, updatedAt: new Date().toISOString() }
              : w
          )
        : [
            ...state.wallets,
            {
              buyerId: currentUser.id,
              balance: amount,
              lowBalanceThreshold: 25000,
              updatedAt: new Date().toISOString(),
            },
          ];

      const wtx: WalletTransaction = {
        id: `wtx-${Date.now()}`,
        buyerId: currentUser.id,
        type: 'topup',
        amount,
        paymentMethod: method,
        referenceId: refId,
        description: `Prepaid Wallet Top-up via ${method}`,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };

      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        userId: currentUser.id,
        title: `Wallet Credited: ₹${amount.toLocaleString('en-IN')}`,
        message: `Sandbox payment verified (${refId}). Funds ready for live bidding.`,
        type: 'wallet',
        link: '/buyer/wallet',
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      persistAndBroadcast({
        ...state,
        wallets: updatedWallets,
        walletTransactions: [wtx, ...state.walletTransactions],
        notifications: [notif, ...state.notifications],
      });
      return { ok: true, message: `Added ₹${amount.toLocaleString('en-IN')} (${refId})` };
    },
    [currentUser, persistAndBroadcast, state]
  );

  const payTransactionWithWallet: AppContextValue['payTransactionWithWallet'] = useCallback(
    (transactionId) => {
      const tx = state.transactions.find((t) => t.id === transactionId);
      if (!tx) return { ok: false, message: 'Transaction not found.' };
      if (tx.paymentStatus === 'paid') return { ok: false, message: 'Already paid.' };
      const wallet = state.wallets.find((w) => w.buyerId === tx.buyerId);
      if (!wallet || wallet.balance < tx.totalAmount) {
        return {
          ok: false,
          message: 'Insufficient Prepaid Wallet balance. Please add funds first.',
        };
      }
      const newBal = wallet.balance - tx.totalAmount;
      const wtx: WalletTransaction = {
        id: `wtx-${Date.now()}`,
        buyerId: tx.buyerId,
        type: 'payment',
        amount: tx.totalAmount,
        paymentMethod: 'Prepaid Wallet Settlement',
        referenceId: tx.receiptNumber,
        description: `Paid ${tx.farmerName} for ${tx.cropName}`,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      const updatedTx: Transaction = {
        ...tx,
        paymentStatus: 'paid',
        settlementMethod: 'buyer_prepaid_wallet',
      };
      persistAndBroadcast({
        ...state,
        wallets: state.wallets.map((w) =>
          w.buyerId === tx.buyerId
            ? { ...w, balance: newBal, updatedAt: new Date().toISOString() }
            : w
        ),
        walletTransactions: [wtx, ...state.walletTransactions],
        transactions: state.transactions.map((t) => (t.id === tx.id ? updatedTx : t)),
      });
      return {
        ok: true,
        message: `Payment verified! Digital Invoice ${tx.receiptNumber} updated to PAID.`,
        data: updatedTx,
      };
    },
    [persistAndBroadcast, state]
  );

  const refundTransaction: AppContextValue['refundTransaction'] = useCallback(
    (transactionId) => {
      const tx = state.transactions.find((t) => t.id === transactionId);
      if (!tx || tx.paymentStatus !== 'paid') {
        return { ok: false, message: 'Only paid transactions are eligible for refund.' };
      }
      const wtx: WalletTransaction = {
        id: `wtx-${Date.now()}`,
        buyerId: tx.buyerId,
        type: 'refund',
        amount: tx.totalAmount,
        paymentMethod: 'Prepaid Wallet Refund',
        referenceId: `RFND-${tx.receiptNumber}`,
        description: `Refund for cancelled trade ${tx.receiptNumber}`,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      persistAndBroadcast({
        ...state,
        wallets: state.wallets.map((w) =>
          w.buyerId === tx.buyerId
            ? { ...w, balance: w.balance + tx.totalAmount, updatedAt: new Date().toISOString() }
            : w
        ),
        walletTransactions: [wtx, ...state.walletTransactions],
        transactions: state.transactions.map((t) =>
          t.id === tx.id ? { ...t, paymentStatus: 'refunded' } : t
        ),
      });
      return { ok: true, message: 'Refund credited to buyer prepaid wallet.' };
    },
    [persistAndBroadcast, state]
  );

  const orderEquipment: AppContextValue['orderEquipment'] = useCallback(
    (input) => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      const product = state.equipment.find((e) => e.id === input.productId);
      if (!product || product.stock < input.quantity) {
        return { ok: false, message: 'Product out of stock.' };
      }
      const maxUsablePoints = Math.min(
        currentUser.rewardPoints,
        product.maxPointsRedeemable * input.quantity
      );
      const pointsUsed = Math.max(0, Math.min(input.pointsToUse, maxUsablePoints));
      const baseTotal = product.price * input.quantity;
      const offerDiscount = Math.round((baseTotal * product.discountPercent) / 100);
      const pointsDiscount = Math.min(baseTotal - offerDiscount, pointsUsed * product.pointsValueInr);
      const finalAmount = Math.max(0, baseTotal - offerDiscount - pointsDiscount);

      const order: EquipmentOrder = {
        id: `eqo-${Date.now()}`,
        userId: currentUser.id,
        productId: product.id,
        productName: product.name,
        quantity: input.quantity,
        unitPrice: product.price,
        pointsUsed,
        discountAmount: offerDiscount + pointsDiscount,
        finalAmount,
        status: 'confirmed',
        shippingAddress: input.shippingAddress || `${currentUser.location}, ${currentUser.state}`,
        trackingCode: `AGRI-TRK-${Math.floor(1000 + Math.random() * 8999)}`,
        createdAt: new Date().toISOString(),
      };

      const nextRewards =
        pointsUsed > 0
          ? [
              {
                id: `rew-${Date.now()}`,
                farmerId: currentUser.id,
                points: -pointsUsed,
                actionType: 'redemption' as const,
                description: `Redeemed ${pointsUsed} pts on ${product.name}`,
                createdAt: new Date().toISOString(),
              },
              ...state.rewards,
            ]
          : state.rewards;

      persistAndBroadcast({
        ...state,
        equipmentOrders: [order, ...state.equipmentOrders],
        equipment: state.equipment.map((e) =>
          e.id === product.id ? { ...e, stock: e.stock - input.quantity } : e
        ),
        profiles: state.profiles.map((p) =>
          p.id === currentUser.id ? { ...p, rewardPoints: p.rewardPoints - pointsUsed } : p
        ),
        rewards: nextRewards,
      });

      return { ok: true, message: `Order confirmed (${order.trackingCode})!`, data: order };
    },
    [currentUser, persistAndBroadcast, state]
  );

  const upsertEquipmentProduct: AppContextValue['upsertEquipmentProduct'] = useCallback(
    (product) => {
      if (product.id) {
        persistAndBroadcast({
          ...state,
          equipment: state.equipment.map((e) =>
            e.id === product.id ? ({ ...e, ...product } as EquipmentProduct) : e
          ),
        });
      } else {
        const created: EquipmentProduct = {
          ...product,
          id: `eq-${Date.now()}`,
        };
        persistAndBroadcast({ ...state, equipment: [created, ...state.equipment] });
      }
    },
    [persistAndBroadcast, state]
  );

  const toggleUserVerified = useCallback(
    (userId: string) => {
      persistAndBroadcast({
        ...state,
        profiles: state.profiles.map((p) =>
          p.id === userId ? { ...p, platformVerified: !p.platformVerified } : p
        ),
      });
    },
    [persistAndBroadcast, state]
  );

  const toggleUserActive = useCallback(
    (userId: string) => {
      persistAndBroadcast({
        ...state,
        profiles: state.profiles.map((p) =>
          p.id === userId ? { ...p, isActive: !p.isActive } : p
        ),
      });
    },
    [persistAndBroadcast, state]
  );

  const saveDiagnosis: AppContextValue['saveDiagnosis'] = useCallback(
    (diag) => {
      const saved: CropDiagnosis = {
        ...diag,
        id: `diag-${Date.now()}`,
        userId: currentUser?.id ?? 'guest',
        createdAt: new Date().toISOString(),
      };
      persistAndBroadcast({ ...state, diagnoses: [saved, ...state.diagnoses] });
      return saved;
    },
    [currentUser, persistAndBroadcast, state]
  );

  const saveQualityAssessment: AppContextValue['saveQualityAssessment'] = useCallback(
    (qa) => {
      const saved: QualityAssessment = {
        ...qa,
        id: `qa-${Date.now()}`,
        userId: currentUser?.id ?? 'guest',
        createdAt: new Date().toISOString(),
      };
      persistAndBroadcast({
        ...state,
        qualityAssessments: [saved, ...state.qualityAssessments],
      });
      return saved;
    },
    [currentUser, persistAndBroadcast, state]
  );

  const createChatSession: AppContextValue['createChatSession'] = useCallback(
    (title = 'Agri AI Copilot Session') => {
      const session: AiChatSession = {
        id: `chat-${Date.now()}`,
        userId: currentUser?.id ?? 'guest',
        title,
        language,
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      persistAndBroadcast({ ...state, chatSessions: [session, ...state.chatSessions] });
      return session;
    },
    [currentUser, language, persistAndBroadcast, state]
  );

  const appendChatMessage: AppContextValue['appendChatMessage'] = useCallback(
    (sessionId, msg) => {
      const fullMsg: AiChatMessage = {
        ...msg,
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sessionId,
        createdAt: new Date().toISOString(),
      };
      persistAndBroadcast({
        ...state,
        chatSessions: state.chatSessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                messages: [...s.messages, fullMsg],
                updatedAt: new Date().toISOString(),
              }
            : s
        ),
      });
    },
    [persistAndBroadcast, state]
  );

  const bookLogistics: AppContextValue['bookLogistics'] = useCallback(
    (input) => {
      const tx = state.transactions.find((t) => t.id === input.transactionId);
      if (!tx) return { ok: false, message: 'Transaction not found.' };
      const existing = state.logisticsRequests.find((l) => l.transactionId === tx.id);
      const netProceeds = Math.max(0, tx.totalAmount - input.estimatedCost);

      if (existing) {
        persistAndBroadcast({
          ...state,
          logisticsRequests: state.logisticsRequests.map((l) =>
            l.id === existing.id
              ? {
                  ...l,
                  providerName: input.providerName,
                  vehicleType: input.vehicleType,
                  distanceKm: input.distanceKm,
                  estimatedCost: input.estimatedCost,
                  estimatedDeliveryHours: input.estimatedDeliveryHours,
                  netFarmerProceeds: netProceeds,
                  status: 'scheduled',
                }
              : l
          ),
        });
      } else {
        const created: LogisticsRequest = {
          id: `log-${Date.now()}`,
          transactionId: tx.id,
          farmerId: tx.farmerId,
          buyerId: tx.buyerId,
          providerName: input.providerName,
          vehicleType: input.vehicleType,
          distanceKm: input.distanceKm,
          estimatedCost: input.estimatedCost,
          estimatedDeliveryHours: input.estimatedDeliveryHours,
          status: 'scheduled',
          trackingCode: `KH-${Math.floor(100000 + Math.random() * 899999)}`,
          netFarmerProceeds: netProceeds,
          createdAt: new Date().toISOString(),
        };
        persistAndBroadcast({
          ...state,
          logisticsRequests: [created, ...state.logisticsRequests],
        });
      }
      return { ok: true, message: 'Transport scheduled! Tracking updated.' };
    },
    [persistAndBroadcast, state]
  );

  const advanceLogisticsStatus = useCallback(
    (logisticsId: string, status: LogisticsRequest['status']) => {
      persistAndBroadcast({
        ...state,
        logisticsRequests: state.logisticsRequests.map((l) =>
          l.id === logisticsId ? { ...l, status } : l
        ),
      });
    },
    [persistAndBroadcast, state]
  );

  const submitReview: AppContextValue['submitReview'] = useCallback(
    (input) => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      const duplicate = state.reviews.find(
        (r) => r.transactionId === input.transactionId && r.reviewerId === currentUser.id
      );
      if (duplicate) return { ok: false, message: 'You have already reviewed this trade.' };
      const rev: UserReview = {
        id: `rev-${Date.now()}`,
        transactionId: input.transactionId,
        reviewerId: currentUser.id,
        reviewerName: currentUser.fullName,
        revieweeId: input.revieweeId,
        rating: input.rating,
        comment: input.comment.trim(),
        createdAt: new Date().toISOString(),
      };
      persistAndBroadcast({ ...state, reviews: [rev, ...state.reviews] });
      return { ok: true, message: 'Feedback submitted!' };
    },
    [currentUser, persistAndBroadcast, state]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      persistAndBroadcast({
        ...state,
        notifications: state.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      });
    },
    [persistAndBroadcast, state]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    persistAndBroadcast({
      ...state,
      notifications: state.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      ),
    });
  }, [currentUser, persistAndBroadcast, state]);

  const sendListingMessage: AppContextValue['sendListingMessage'] = useCallback(
    (listingId, body) => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      const clean = body.trim();
      if (!clean) return { ok: false, message: 'Message cannot be empty.' };
      const msg: ListingMessage = {
        id: `lmsg-${Date.now()}`,
        listingId,
        senderId: currentUser.id,
        senderName: currentUser.fullName,
        senderRole: currentUser.role,
        body: clean,
        createdAt: new Date().toISOString(),
      };
      persistAndBroadcast({
        ...state,
        listingMessages: [...state.listingMessages, msg],
      });
      return { ok: true, message: 'Message sent.' };
    },
    [currentUser, persistAndBroadcast, state]
  );

  const resetDemoPlatform = useCallback(() => {
    const fresh = buildInitialState();
    persistAndBroadcast(fresh);
  }, [persistAndBroadcast]);

  const t = useMemo(() => getDictionary(language), [language]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentUser,
        language,
        t,
        backendMode: isSupabaseConfigured ? 'supabase-live' : 'hackathon-demo-sync',
        setLanguage,
        loginWithRoleDemo,
        loginWithCredentials,
        registerAccount,
        logout,
        updateProfile,
        createListing,
        updateListingStatus,
        placeBid,
        acceptBid,
        rejectBid,
        topupWallet,
        payTransactionWithWallet,
        refundTransaction,
        orderEquipment,
        upsertEquipmentProduct,
        toggleUserVerified,
        toggleUserActive,
        saveDiagnosis,
        saveQualityAssessment,
        createChatSession,
        appendChatMessage,
        bookLogistics,
        advanceLogisticsStatus,
        submitReview,
        markNotificationRead,
        markAllNotificationsRead,
        sendListingMessage,
        resetDemoPlatform,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
