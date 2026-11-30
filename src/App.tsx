import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/store/AppContext';
import { ToastProvider } from '@/components/ui/toast';
import { GlobalAiVoiceAssistant } from '@/components/shared/GlobalAiVoiceAssistant';

// Public Pages
import { LandingPage } from '@/pages/public/LandingPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { MarketplacePreviewPage } from '@/pages/public/MarketplacePreviewPage';
import { LanguagesPage } from '@/pages/public/LanguagesPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { RegisterPage } from '@/pages/public/RegisterPage';

// Farmer Portal
import { FarmerDashboardPage } from '@/pages/farmer/FarmerDashboardPage';
import { FarmerListingsPage } from '@/pages/farmer/FarmerListingsPage';
import { CreateCropListingPage } from '@/pages/farmer/CreateCropListingPage';
import { FarmerListingDetailsPage } from '@/pages/farmer/FarmerListingDetailsPage';
import { FarmerLiveBiddingPage } from '@/pages/farmer/FarmerLiveBiddingPage';
import { FarmerCompareBidsPage } from '@/pages/farmer/FarmerCompareBidsPage';
import { FarmerTransactionsPage } from '@/pages/farmer/FarmerTransactionsPage';
import { FarmerAnalyticsPage } from '@/pages/farmer/FarmerAnalyticsPage';
import { AgriAiCopilotPage } from '@/pages/farmer/AgriAiCopilotPage';
import { AiCropDoctorPage } from '@/pages/farmer/AiCropDoctorPage';
import { SmartSellingPage } from '@/pages/farmer/SmartSellingPage';
import { SmartMarketFinderPage } from '@/pages/farmer/SmartMarketFinderPage';
import { WeatherAdvisorPage } from '@/pages/farmer/WeatherAdvisorPage';
import { QualityGradingPage } from '@/pages/farmer/QualityGradingPage';
import { MyAiReportsPage } from '@/pages/farmer/MyAiReportsPage';
import { FarmerRewardsPage } from '@/pages/farmer/FarmerRewardsPage';
import { FarmerEquipmentPage } from '@/pages/farmer/FarmerEquipmentPage';
import { FarmerNotificationsPage } from '@/pages/farmer/FarmerNotificationsPage';
import { FarmerProfilePage } from '@/pages/farmer/FarmerProfilePage';
import { FarmerCustomerCarePage } from '@/pages/farmer/FarmerCustomerCarePage';

// Buyer Portal
import { BuyerDashboardPage } from '@/pages/buyer/BuyerDashboardPage';
import { BuyerMarketplacePage } from '@/pages/buyer/BuyerMarketplacePage';
import { BuyerLiveBiddingPage } from '@/pages/buyer/BuyerLiveBiddingPage';
import { BuyerMyBidsPage } from '@/pages/buyer/BuyerMyBidsPage';
import { BuyerWonAuctionsPage } from '@/pages/buyer/BuyerWonAuctionsPage';
import { BuyerTransactionsPage } from '@/pages/buyer/BuyerTransactionsPage';
import { BuyerAiBidAssistantPage } from '@/pages/buyer/BuyerAiBidAssistantPage';
import { BuyerCropComparisonPage } from '@/pages/buyer/BuyerCropComparisonPage';
import { BuyerNegotiationInsightsPage } from '@/pages/buyer/BuyerNegotiationInsightsPage';
import { BuyerLogisticsPage } from '@/pages/buyer/BuyerLogisticsPage';
import { BuyerWalletPage } from '@/pages/buyer/BuyerWalletPage';
import { BuyerWalletHistoryPage } from '@/pages/buyer/BuyerWalletHistoryPage';
import { BuyerEquipmentPage } from '@/pages/buyer/BuyerEquipmentPage';
import { BuyerProfilePage } from '@/pages/buyer/BuyerProfilePage';
import { BuyerCustomerCarePage } from '@/pages/buyer/BuyerCustomerCarePage';

// Admin Portal
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminFarmersPage } from '@/pages/admin/AdminFarmersPage';
import { AdminBuyersPage } from '@/pages/admin/AdminBuyersPage';
import { AdminListingsPage } from '@/pages/admin/AdminListingsPage';
import { AdminBidsPage } from '@/pages/admin/AdminBidsPage';
import { AdminTransactionsPage } from '@/pages/admin/AdminTransactionsPage';
import { AdminEquipmentPage } from '@/pages/admin/AdminEquipmentPage';
import { AdminOffersPage } from '@/pages/admin/AdminOffersPage';
import { AdminAnalyticsPage } from '@/pages/admin/AdminAnalyticsPage';
import { AiCustomerCarePage } from '@/pages/shared/AiCustomerCarePage';

export function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/marketplace" element={<MarketplacePreviewPage />} />
            <Route path="/languages" element={<LanguagesPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Farmer Portal */}
            <Route path="/farmer" element={<FarmerDashboardPage />} />
            <Route path="/farmer/listings" element={<FarmerListingsPage />} />
            <Route path="/farmer/listings/new" element={<CreateCropListingPage />} />
            <Route path="/farmer/listings/:listingId" element={<FarmerListingDetailsPage />} />
            <Route path="/farmer/bidding" element={<FarmerLiveBiddingPage />} />
            <Route path="/farmer/bidding/:listingId" element={<FarmerLiveBiddingPage />} />
            <Route path="/farmer/compare-bids" element={<FarmerCompareBidsPage />} />
            <Route path="/farmer/transactions" element={<FarmerTransactionsPage />} />
            <Route path="/farmer/analytics" element={<FarmerAnalyticsPage />} />
            <Route path="/farmer/ai-assistant" element={<AgriAiCopilotPage />} />
            <Route path="/farmer/crop-doctor" element={<AiCropDoctorPage />} />
            <Route path="/farmer/smart-selling" element={<SmartSellingPage />} />
            <Route path="/farmer/market-finder" element={<SmartMarketFinderPage />} />
            <Route path="/farmer/weather" element={<WeatherAdvisorPage />} />
            <Route path="/farmer/quality-grading" element={<QualityGradingPage />} />
            <Route path="/farmer/ai-reports" element={<MyAiReportsPage />} />
            <Route path="/farmer/rewards" element={<FarmerRewardsPage />} />
            <Route path="/farmer/equipment" element={<FarmerEquipmentPage />} />
            <Route path="/farmer/notifications" element={<FarmerNotificationsPage />} />
            <Route path="/farmer/profile" element={<FarmerProfilePage />} />
            <Route path="/farmer/customer-care" element={<FarmerCustomerCarePage />} />

            {/* Buyer Portal */}
            <Route path="/buyer" element={<BuyerDashboardPage />} />
            <Route path="/buyer/marketplace" element={<BuyerMarketplacePage />} />
            <Route path="/buyer/bidding" element={<BuyerLiveBiddingPage />} />
            <Route path="/buyer/bidding/:listingId" element={<BuyerLiveBiddingPage />} />
            <Route path="/buyer/my-bids" element={<BuyerMyBidsPage />} />
            <Route path="/buyer/won-auctions" element={<BuyerWonAuctionsPage />} />
            <Route path="/buyer/transactions" element={<BuyerTransactionsPage />} />
            <Route path="/buyer/ai-bid-assistant" element={<BuyerAiBidAssistantPage />} />
            <Route path="/buyer/crop-comparison" element={<BuyerCropComparisonPage />} />
            <Route path="/buyer/negotiation-insights" element={<BuyerNegotiationInsightsPage />} />
            <Route path="/buyer/logistics" element={<BuyerLogisticsPage />} />
            <Route path="/buyer/wallet" element={<BuyerWalletPage />} />
            <Route path="/buyer/wallet-history" element={<BuyerWalletHistoryPage />} />
            <Route path="/buyer/equipment" element={<BuyerEquipmentPage />} />
            <Route path="/buyer/profile" element={<BuyerProfilePage />} />
            <Route path="/buyer/customer-care" element={<BuyerCustomerCarePage />} />

            {/* Admin Portal */}
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/farmers" element={<AdminFarmersPage />} />
            <Route path="/admin/buyers" element={<AdminBuyersPage />} />
            <Route path="/admin/listings" element={<AdminListingsPage />} />
            <Route path="/admin/bids" element={<AdminBidsPage />} />
            <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
            <Route path="/admin/equipment" element={<AdminEquipmentPage />} />
            <Route path="/admin/offers" element={<AdminOffersPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/customer-care" element={<AiCustomerCarePage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          {/* Global AI Voice Assistant — available on every page */}
          <GlobalAiVoiceAssistant />
        </BrowserRouter>
      </ToastProvider>
    </AppProvider>
  );
}

export default App;
