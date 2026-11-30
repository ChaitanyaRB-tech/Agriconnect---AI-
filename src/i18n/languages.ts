export interface ScheduledLanguage {
  code: string;
  name: string;
  nativeName: string;
  bcp47: string;
  uiLevel: 'full' | 'partial';
  speechLevel: 'browser-supported' | 'bhashini-hook';
}

// English + all 22 Constitutionally Scheduled Indian Languages (8th Schedule)
export const SCHEDULED_LANGUAGES: ScheduledLanguage[] = [
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-IN', uiLevel: 'full', speechLevel: 'browser-supported' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN', uiLevel: 'full', speechLevel: 'browser-supported' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN', uiLevel: 'full', speechLevel: 'browser-supported' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', bcp47: 'ta-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', bcp47: 'te-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', bcp47: 'ml-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', bcp47: 'mr-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', bcp47: 'gu-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', bcp47: 'bn-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', bcp47: 'pa-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', bcp47: 'or-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', bcp47: 'as-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', bcp47: 'ur-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', bcp47: 'sa-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', bcp47: 'ne-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', bcp47: 'kok-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', bcp47: 'mai-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'sd', name: 'Sindhi', nativeName: 'सिन्धी', bcp47: 'sd-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कॉशुर', bcp47: 'ks-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্', bcp47: 'mni-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', bcp47: 'doi-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', bcp47: 'brx-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
  { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', bcp47: 'sat-IN', uiLevel: 'partial', speechLevel: 'bhashini-hook' },
];

export interface TranslationDictionary {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  exploreMarketplace: string;
  joinFarmer: string;
  joinBuyer: string;
  dashboard: string;
  myListings: string;
  createListing: string;
  liveBidding: string;
  compareBids: string;
  transactions: string;
  analytics: string;
  aiCopilot: string;
  cropDoctor: string;
  smartSelling: string;
  marketFinder: string;
  weatherAdvisor: string;
  qualityAnalysis: string;
  aiReports: string;
  rewards: string;
  equipment: string;
  notifications: string;
  profile: string;
  browseProducts: string;
  myBids: string;
  wonAuctions: string;
  wallet: string;
  walletHistory: string;
  aiBidAssistant: string;
  cropComparison: string;
  negotiationInsights: string;
  logisticsOrders: string;
  acceptBid: string;
  rejectBid: string;
  placeBid: string;
  listenResponse: string;
  speakQuery: string;
  logout: string;
}

const EN: TranslationDictionary = {
  tagline: 'From Farm to Fair Price. Powered by AI.',
  heroTitle: 'Your Harvest. Your Market. Your Price.',
  heroSubtitle:
    'Connect directly with buyers, discover competitive crop prices and make smarter agricultural decisions with AI.',
  exploreMarketplace: 'Explore Marketplace',
  joinFarmer: 'Join as Farmer',
  joinBuyer: 'Join as Buyer',
  dashboard: 'Dashboard',
  myListings: 'My Crop Listings',
  createListing: 'Create Crop Listing',
  liveBidding: 'Live Bidding Room',
  compareBids: 'Compare Buyer Bids',
  transactions: 'My Transactions',
  analytics: 'Earnings & Analytics',
  aiCopilot: 'Agri AI Copilot',
  cropDoctor: 'AI Crop Doctor',
  smartSelling: 'Smart Selling',
  marketFinder: 'Market Finder',
  weatherAdvisor: 'Weather Advisor',
  qualityAnalysis: 'Crop Quality Analysis',
  aiReports: 'My AI Reports',
  rewards: 'Rewards & Points',
  equipment: 'Equipment Marketplace',
  notifications: 'Notifications',
  profile: 'Profile & Settings',
  browseProducts: 'Browse Products',
  myBids: 'My Bids',
  wonAuctions: 'Won Auctions',
  wallet: 'Prepaid Wallet',
  walletHistory: 'Wallet History',
  aiBidAssistant: 'AI Bid Assistant',
  cropComparison: 'Smart Crop Comparison',
  negotiationInsights: 'Negotiation Insights',
  logisticsOrders: 'Logistics & Orders',
  acceptBid: 'Accept Bid',
  rejectBid: 'Reject',
  placeBid: 'Place Live Bid',
  listenResponse: 'Listen',
  speakQuery: 'Voice Input',
  logout: 'Sign Out',
};

const KN: TranslationDictionary = {
  tagline: 'ಹೊಲದಿಂದ ನ್ಯಾಯಯುತ ಬೆಲೆಗೆ. AI ಶಕ್ತಿಯೊಂದಿಗೆ.',
  heroTitle: 'ನಿಮ್ಮ ಬೆಳೆ. ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ. ನಿಮ್ಮ ಬೆಲೆ.',
  heroSubtitle:
    'ಖರೀದಿದಾರರೊಂದಿಗೆ ನೇರವಾಗಿ ಸಂಪರ್ಕ ಸಾಧಿಸಿ, ಸ್ಪರ್ಧಾತ್ಮಕ ಬೆಲೆ ಪಡೆಯಿರಿ ಮತ್ತು AI ಸಹಾಯದಿಂದ ಉತ್ತಮ ಕೃಷಿ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.',
  exploreMarketplace: 'ಮಾರುಕಟ್ಟೆ ನೋಡಿ',
  joinFarmer: 'ರೈತರಾಗಿ ಸೇರಿ (ಉಚಿತ)',
  joinBuyer: 'ಖರೀದಿದಾರರಾಗಿ ಸೇರಿ',
  dashboard: 'ರೈತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
  myListings: 'ನನ್ನ ಬೆಳೆ ಪಟ್ಟಿಗಳು',
  createListing: 'ಹೊಸ ಬೆಳೆ ಸೇರಿಸಿ',
  liveBidding: 'ಲೈವ್ ಬಿಡ್ಡಿಂಗ್ ರೂಮ್',
  compareBids: 'ಬಿಡ್‌ಗಳನ್ನು ಹೋಲಿಸಿ',
  transactions: 'ನನ್ನ ವಹಿವಾಟುಗಳು',
  analytics: 'ಆದಾಯ ಮತ್ತು ವಿಶ್ಲೇಷಣೆ',
  aiCopilot: 'ಅಗ್ರಿ AI ಸಹಾಯಕ',
  cropDoctor: 'AI ಬೆಳೆ ವೈದ್ಯರು',
  smartSelling: 'ಸ್ಮಾರ್ಟ್ ಮಾರಾಟ',
  marketFinder: 'ಮಾರುಕಟ್ಟೆ ಹುಡುಕಿ',
  weatherAdvisor: 'ಹವಾಮಾನ ಸಲಹೆ',
  qualityAnalysis: 'ಬೆಳೆ ಗುಣಮಟ್ಟ ವಿಶ್ಲೇಷಣೆ',
  aiReports: 'ನನ್ನ AI ವರದಿಗಳು',
  rewards: 'ರಿವಾರ್ಡ್ ಪಾಯಿಂಟ್‌ಗಳು',
  equipment: 'ಉಪಕರಣ ಮಾರುಕಟ್ಟೆ',
  notifications: 'ಸೂಚನೆಗಳು',
  profile: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್ಸ್',
  browseProducts: 'ಬೆಳೆಗಳನ್ನು ಹುಡುಕಿ',
  myBids: 'ನನ್ನ ಬಿಡ್‌ಗಳು',
  wonAuctions: 'ಗೆದ್ದ ಹರಾಜುಗಳು',
  wallet: 'ಪ್ರೀಪೇಯ್ಡ್ ವಾಲೆಟ್',
  walletHistory: 'ವಾಲೆಟ್ ಇತಿಹಾಸ',
  aiBidAssistant: 'AI ಬಿಡ್ ಸಹಾಯಕ',
  cropComparison: 'ಬೆಳೆ ಹೋಲಿಕೆ',
  negotiationInsights: 'ಸಂಧಾನ ಒಳನೋಟಗಳು',
  logisticsOrders: 'ಸಾಗಣೆ ಮತ್ತು ಆರ್ಡರ್‌ಗಳು',
  acceptBid: 'ಬಿಡ್ ಸ್ವೀಕರಿಸಿ',
  rejectBid: 'ತಿರಸ್ಕರಿಸಿ',
  placeBid: 'ಬಿಡ್ ಸಲ್ಲಿಸಿ',
  listenResponse: 'ಕೇಳಿ',
  speakQuery: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್',
  logout: 'ಲಾಗ್ ಔಟ್',
};

const HI: TranslationDictionary = {
  tagline: 'खेत से सही दाम तक। AI द्वारा संचालित।',
  heroTitle: 'आपकी फसल। आपका बाजार। आपका दाम।',
  heroSubtitle:
    'बिना किसी बिचौलिए के सीधे खरीदारों से जुड़ें, प्रतिस्पर्धी बोली पाएं और AI के साथ सही कृषि निर्णय लें।',
  exploreMarketplace: 'मार्केटप्लेस देखें',
  joinFarmer: 'किसान के रूप में जुड़ें (निःशुल्क)',
  joinBuyer: 'खरीदार के रूप में जुड़ें',
  dashboard: 'किसान डैशबोर्ड',
  myListings: 'मेरी फसल लिस्टिंग',
  createListing: 'फसल सूचीबद्ध करें',
  liveBidding: 'लाइव बिडिंग रूम',
  compareBids: 'बोलियों की तुलना करें',
  transactions: 'मेरे लेनदेन',
  analytics: 'आय और विश्लेषण',
  aiCopilot: 'एग्री AI कोपायलट',
  cropDoctor: 'AI फसल डॉक्टर',
  smartSelling: 'स्मार्ट बिक्री',
  marketFinder: 'मंडी खोजक',
  weatherAdvisor: 'मौसम सलाहकार',
  qualityAnalysis: 'फसल गुणवत्ता जांच',
  aiReports: 'मेरी AI रिपोर्ट्स',
  rewards: 'रिवॉर्ड पॉइंट्स',
  equipment: 'कृषि उपकरण बाजार',
  notifications: 'सूचनाएं',
  profile: 'प्रोफ़ाइल और सेटिंग्स',
  browseProducts: 'फसलें देखें',
  myBids: 'मेरी बोलियां',
  wonAuctions: 'जीती गई नीलामी',
  wallet: 'प्रीपेड वॉलेट',
  walletHistory: 'वॉलेट इतिहास',
  aiBidAssistant: 'AI बोली सहायक',
  cropComparison: 'फसल तुलना',
  negotiationInsights: 'बातचीत अंतर्दृष्टि',
  logisticsOrders: 'लॉजिस्टिक्स और ऑर्डर',
  acceptBid: 'बोली स्वीकार करें',
  rejectBid: 'अस्वीकार करें',
  placeBid: 'बोली लगाएं',
  listenResponse: 'सुनें',
  speakQuery: 'आवाज़ से लिखें',
  logout: 'लॉग आउट',
};

const DICTIONARIES: Record<string, TranslationDictionary> = {
  en: EN,
  kn: KN,
  hi: HI,
};

export const CUSTOMER_CARE_GREETINGS: Record<string, string> = {
  en: 'Namaste! Welcome to AgriConnect AI Customer Care. How can I assist you with crop listings, mandi prices, live bidding, or PDF invoices today?',
  hi: 'नमस्ते! एग्रीकनेक्ट एआई ग्राहक सेवा में आपका स्वागत है। मैं आपकी फसल लिस्टिंग, मंडी भाव, लाइव बोली या डिजिटल चालान में कैसे मदद कर सकता हूँ?',
  kn: 'ನಮಸ್ಕಾರ! ಅಗ್ರಿಕನೆಕ್ಟ್ ಎಐ ಗ್ರಾಹಕ ಸೇವೆಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ಬೆಳೆ ಪಟ್ಟಿ, ಮಾರುಕಟ್ಟೆ ದರ, ಲೈವ್ ಬಿಡ್ಡಿಂಗ್ ಅಥವಾ ಡಿಜಿಟಲ್ ಇನ್‌ವಾಯ್ಸ್ ಕುರಿತು ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
  ta: 'வணக்கம்! அக்ரிகனெக்ட் ஏஐ வாடிக்கையாளர் சேவைக்கு நல்வரவு. உங்கள் பயிர் விற்பனை, மண்டி விலை, நேரலை ஏலம் அல்லது ரசீது பற்றி எவ்வாறு உதவலாம்?',
  te: 'నమస్కారం! అగ్రికనెక్ట్ ఏఐ కస్టమర్ కేర్‌కు స్వాగతం. మీ పంట జాబితా, మార్కెట్ ధరలు, వేలం లేదా డిజిటల్ ఇన్‌వాయిస్ గురించి నేను ఎలా సహాయపడగలను?',
  ml: 'നമസ്കാരം! അഗ്രികണക്റ്റ് എഐ കസ്റ്റമർ കെയറിലേക്ക് സ്വാഗതം. വിള വിപണനം, മണ്ഡി വില, ലൈവ് ബിഡ്ഡിംഗ്, ഇൻവോയ്സ് എന്നിവയിൽ എനിക്ക് എങ്ങനെ സഹായിക്കാനാകും?',
  mr: 'नमस्कार! ॲग्रीकनेक्ट एआय ग्राहक सेवेत आपले स्वागत आहे. पीक नोंदणी, बाजारभाव, थेट बोली किंवा डिजिटल पावतीबाबत मी कशी मदत करू?',
  gu: 'નમસ્તે! એગ્રીકનેક્ટ એઆઈ ગ્રાહક સેવામાં આપનું સ્વાગત છે. પાક વેચાણ, મંડી ભાવ, લાઇવ બોલી અથવા ડિજિટલ બિલ અંગે હું તમને કેવી રીતે મદદ કરી શકું?',
  bn: 'নমস্কার! এগ্রিকনেক্ট এআই গ্রাহক সেবায় আপনাকে স্বাগতম। ফসলের তালিকা, বাজার দর, লাইভ নিলাম বা ডিজিটাল ইনভয়েস নিয়ে কীভাবে সাহায্য করতে পারি?',
  pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਐਗਰੀਕਨੈਕਟ ਏਆਈ ਗਾਹਕ ਸੇਵਾ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ। ਮੈਂ ਤੁਹਾਡੀ ਫ਼ਸਲ, ਮੰਡੀ ਭਾਅ, ਬੋਲੀ ਜਾਂ ਇਨਵੌਇਸ ਵਿੱਚ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
  or: 'ନମସ୍କାର! ଏଗ୍ରିକନେକ୍ଟ ଏଆଇ ଗ୍ରାହକ ସେବା କୁ ସ୍ୱାଗତ। ଫସଲ ତାଲିକା, ବଜାର ଦର, ଲାଇଭ୍ ବିଡିଂ କିମ୍ବା ଇନଭଏସ୍ ବିଷୟରେ ମୁଁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?',
  as: 'নমস্কাৰ! এগ্ৰিকনেক্ট এআই গ্ৰাহক সেৱালৈ স্বাগতম। শস্যৰ তালিকা, বজাৰ দৰ, নিলাম বা ডিজিটেল বিলৰ ক্ষেত্ৰত মই কেনেকৈ সহায় কৰিব পাৰোঁ?',
  ur: 'آداب! ایگری کنیکٹ اے آئی کسٹمر کیئر میں خوش آمدید۔ فصل کی فہرست، منڈی ریٹ، لائیو بولی یا انوائس کے بارے میں میں آپ کی کیا مدد کر سکتا ہوں؟',
  sa: 'नमस्ते! एग्रीकनेक्ट एआई कृषक-सेवायां स्वागतम्। सस्य-विक्रये, आपण-मूल्ये, स्पर्धा-निविदायां वा कथं साहाय्यं करोमि?',
  ne: 'नमस्ते! एग्रीकनेक्ट एआई ग्राहक सेवामा स्वागत छ। म तपाईंलाई बाली सूचीकरण, बजार भाउ, बोलकबोल वा बिलमा कसरी सहयोग गर्न सक्छु?',
  kok: 'नमस्कार! ॲग्रीकनेक्ट एआय ग्राहक सेवेंत तुमचें स्वागत आसा। पीक विक्री, बाजारभाव वा निविदे विशीं हांव तुमकां कशी मदत करूं?',
  mai: 'प्रणाम! एग्रीकनेक्ट एआई ग्राहक सेवा मे अहाँक स्वागत अछि। फसल सूची, मंडी भाव, बोली आ रसीद मे हम केना मदद क सकैत छी?',
  sd: 'नमस्ते! एग्रीकनेक्ट एआई ग्राहक सेवा में आपका स्वागत आहे। फसल भाव आणि बोली बाबत मां की मदद कर्यां?',
  ks: 'आदाब! एग्रीकनेक्ट एआई ग्राहक सेवा में आपका स्वागत है। फसल बाजार और बोली में हम आपकी कैसे मदद कर सकते हैं?',
  mni: 'খুরুমজরি! এগ্রিকনেক্ট এআই কস্তমর কেয়ারদা তরাম্না ওকচরি। মহৈ-মরোং, কৈথেলগী মমল অমসুং বিলগী মতাংদা করম্না মতেং পাংগনি?',
  doi: 'नमस्ते! एग्रीकनेक्ट एआई ग्राहक सेवा च तुंदा स्वागत ऐ। फसल लिस्टिंग, मंडी भाव ते बोली बारे मैं तुंदी के मदद करी सकदा आं?',
  brx: 'नमस्ते! एग्रीकनेक्ट एआई गार्हक सेबायाव बयखौबो बरायबाय। आबाद, हाथाइ दाम आरो निलामनि बागै मा हेफाजाब होनो हागौ?',
  sat: 'जोहार! एग्रीकनेक्ट एआई ग्राहक सेवा में आपका स्वागत है। फसल बिक्री, मंडी भाव और डिजिटल चालान में मैं कैसे मदद करूँ?',
};

export function getDictionary(langCode: string): TranslationDictionary {
  return DICTIONARIES[langCode] ?? EN;
}

export function getLanguageMeta(langCode: string): ScheduledLanguage {
  return (
    SCHEDULED_LANGUAGES.find((l) => l.code === langCode) ?? SCHEDULED_LANGUAGES[0]
  );
}
