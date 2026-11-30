export type UserRole = 'farmer' | 'buyer' | 'admin';

export interface Profile {
  id: string;
  role: UserRole;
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
  verifiedContact: boolean;
  platformVerified: boolean;
  profileCompleteness: number;
  rewardPoints: number;
  isActive: boolean;
  createdAt: string;
}

export interface CropListing {
  id: string;
  farmerId: string;
  farmerName: string;
  cropName: string;
  variety: string;
  category: 'Grains' | 'Vegetables' | 'Pulses' | 'Spices' | 'Oilseeds' | 'Cash Crops';
  quantityQuintals: number;
  minAcceptablePrice: number;
  qualityGrade: 'A' | 'B' | 'C';
  harvestDate: string;
  location: string;
  district: string;
  state: string;
  description: string;
  imageUrls: string[];
  status: 'open' | 'closed' | 'sold' | 'cancelled';
  highestBid: number;
  bidCount: number;
  endsAt: string;
  createdAt: string;
}

export interface Bid {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  buyerBusiness?: string;
  pricePerQuintal: number;
  quantityQuintals: number;
  totalAmount: number;
  deliveryTerms: string;
  notes: string;
  status: 'active' | 'outbid' | 'accepted' | 'rejected' | 'withdrawn';
  createdAt: string;
}

export interface Transaction {
  id: string;
  listingId: string;
  bidId: string;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  cropName: string;
  quantityQuintals: number;
  pricePerQuintal: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  settlementMethod: 'buyer_prepaid_wallet' | 'escrow_pending';
  receiptNumber: string;
  createdAt: string;
}

export interface Wallet {
  buyerId: string;
  balance: number;
  lowBalanceThreshold: number;
  updatedAt: string;
}

export interface WalletTransaction {
  id: string;
  buyerId: string;
  type: 'topup' | 'payment' | 'refund' | 'hold';
  amount: number;
  paymentMethod: string;
  referenceId: string;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}

export interface RewardEntry {
  id: string;
  farmerId: string;
  points: number;
  actionType:
    | 'registration'
    | 'profile_completion'
    | 'listing_created'
    | 'transaction_completed'
    | 'accuracy_bonus'
    | 'redemption';
  description: string;
  createdAt: string;
}

export interface EquipmentProduct {
  id: string;
  name: string;
  category: 'tools' | 'seeds' | 'fertilizers' | 'equipment';
  brand: string;
  price: number;
  discountPercent: number;
  isSponsoredOffer: boolean;
  sponsorTag: string;
  maxPointsRedeemable: number;
  pointsValueInr: number;
  stock: number;
  description: string;
  specs: string[];
  imageUrl: string;
  isActive: boolean;
}

export interface EquipmentOrder {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  pointsUsed: number;
  discountAmount: number;
  finalAmount: number;
  status: 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  shippingAddress: string;
  trackingCode: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'bid' | 'transaction' | 'wallet' | 'reward' | 'weather' | 'system';
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface CropDiagnosis {
  id: string;
  userId: string;
  cropName: string;
  language: string;
  imageUrl?: string;
  possibleIssue: string;
  confidence: string;
  uncertaintyNote: string;
  visibleSymptoms: string[];
  recommendedActions: string[];
  prevention: string[];
  whenToContactExpert: string;
  aiProvider: string;
  createdAt: string;
}

export type CopilotAgentType =
  | 'crop_doctor'
  | 'market_intelligence'
  | 'selling_strategy'
  | 'weather_advisory'
  | 'buyer_negotiation'
  | 'logistics'
  | 'marketplace_support'
  | 'language_assistant';

export interface ListingMessage {
  id: string;
  listingId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface AiChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  agentUsed?: CopilotAgentType;
  agentLabel?: string;
  provider?: string;
  content: string;
  createdAt: string;
}

export interface AiChatSession {
  id: string;
  userId: string;
  title: string;
  language: string;
  messages: AiChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface MarketPriceRecord {
  id: string;
  cropName: string;
  marketName: string;
  district: string;
  state: string;
  minPrice: number;
  modalPrice: number;
  maxPrice: number;
  arrivalsQuintals: number;
  distanceKm?: number;
  dataSource: 'Actual Platform Trade' | 'Sample Agmarknet Reference';
  recordedDate: string;
}

export interface WeatherAlert {
  id: string;
  district: string;
  state: string;
  cropName: string;
  severity: 'low' | 'moderate' | 'high';
  title: string;
  advisory: string;
  irrigationTip: string;
  source: string;
  createdAt: string;
}

export interface QualityAssessment {
  id: string;
  userId: string;
  listingId?: string;
  cropName: string;
  imageUrl?: string;
  colour: string;
  size: string;
  uniformity: string;
  visibleDamage: string;
  defects: string[];
  provisionalGrade: 'Grade A (Provisional)' | 'Grade B (Provisional)' | 'Grade C (Provisional)';
  explanation: string;
  disclaimer: string;
  aiProvider: string;
  createdAt: string;
}

export interface LogisticsRequest {
  id: string;
  transactionId: string;
  farmerId: string;
  buyerId: string;
  providerName: string;
  vehicleType: string;
  distanceKm: number;
  estimatedCost: number;
  estimatedDeliveryHours: number;
  status: 'quote' | 'scheduled' | 'in_transit' | 'delivered';
  trackingCode: string;
  netFarmerProceeds: number;
  createdAt: string;
}

export interface UserReview {
  id: string;
  transactionId: string;
  reviewerId: string;
  reviewerName: string;
  revieweeId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface TrustMetrics {
  profileCompleteness: number;
  verifiedContact: boolean;
  platformVerified: boolean;
  completedTransactions: number;
  cancelledCount: number;
  paymentCompletionRate: number;
  averageRating: number;
  reviewCount: number;
}
