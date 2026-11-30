import type { CopilotAgentType } from '@/types/domain';

export interface CopilotContextPayload {
  userName?: string;
  role?: string;
  location?: string;
  rewardPoints?: number;
  walletBalance?: number;
  listings?: Array<{
    id: string;
    cropName: string;
    quantityQuintals: number;
    minAcceptablePrice: number;
    highestBid: number;
    bidCount: number;
    status: string;
    qualityGrade: string;
  }>;
  activeBids?: Array<{
    listingCrop: string;
    buyerName: string;
    pricePerQuintal: number;
    totalAmount: number;
    deliveryTerms: string;
    status: string;
  }>;
  transactionsCount?: number;
  equipmentHighlights?: Array<{ name: string; price: number; discountPercent: number }>;
  referencePrices?: Array<{ cropName: string; marketName: string; modalPrice: number; source: string }>;
}

export async function queryAiCopilot(payload: {
  message: string;
  language: string;
  explicitAgent?: CopilotAgentType;
  context: CopilotContextPayload;
}) {
  const res = await fetch('/api/ai/copilot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Failed to reach AI Copilot server endpoint');
  }
  return (await res.json()) as {
    agent: CopilotAgentType;
    agentLabel: string;
    reply: string;
    provider: string;
  };
}

export async function runCropDoctorDiagnosis(payload: {
  cropName: string;
  language: string;
  imageBase64?: string;
  mimeType?: string;
  notes?: string;
}) {
  const res = await fetch('/api/ai/crop-doctor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Failed to reach AI Crop Doctor server endpoint');
  }
  return (await res.json()) as {
    cropName: string;
    possibleIssue: string;
    confidence: string;
    uncertaintyNote: string;
    visibleSymptoms: string[];
    recommendedActions: string[];
    prevention: string[];
    whenToContactExpert: string;
    aiProvider: string;
  };
}

export async function runQualityGrading(payload: {
  cropName: string;
  language: string;
  imageBase64?: string;
  mimeType?: string;
}) {
  const res = await fetch('/api/ai/quality-grade', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Failed to reach AI Quality Grading server endpoint');
  }
  return (await res.json()) as {
    colour: string;
    size: string;
    uniformity: string;
    visibleDamage: string;
    defects: string[];
    provisionalGrade: 'Grade A (Provisional)' | 'Grade B (Provisional)' | 'Grade C (Provisional)';
    explanation: string;
    disclaimer: string;
    aiProvider: string;
  };
}

export interface LiveWeatherSnapshot {
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  temperatureC: number;
  humidityPercent: number;
  rainProbabilityPercent: number;
  windKmh: number;
  dailyForecast: Array<{
    date: string;
    tempMax: number;
    tempMin: number;
    rainProbMax: number;
    precipMm: number;
  }>;
  source: string;
  fetchedAt: string;
}

export const DISTRICT_COORDS: Array<{ district: string; state: string; lat: number; lon: number }> = [
  { district: 'Shivamogga', state: 'Karnataka', lat: 13.9299, lon: 75.5681 },
  { district: 'Davangere', state: 'Karnataka', lat: 14.4644, lon: 75.9218 },
  { district: 'Kolar', state: 'Karnataka', lat: 13.1362, lon: 78.1292 },
  { district: 'Bengaluru Rural', state: 'Karnataka', lat: 13.2846, lon: 77.6078 },
  { district: 'Hubballi-Dharwad', state: 'Karnataka', lat: 15.3647, lon: 75.124 },
  { district: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898 },
  { district: 'Sehore', state: 'Madhya Pradesh', lat: 23.2032, lon: 77.0844 },
  { district: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577 },
];

export async function fetchRealWeather(districtName: string): Promise<LiveWeatherSnapshot> {
  const target =
    DISTRICT_COORDS.find((d) => d.district.toLowerCase() === districtName.toLowerCase()) ??
    DISTRICT_COORDS[0];

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${target.lat}&longitude=${target.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=precipitation_probability&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=Asia%2FKolkata&forecast_days=5`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Unable to fetch live Open-Meteo weather data');
  }
  const data = (await res.json()) as {
    current?: {
      temperature_2m?: number;
      relative_humidity_2m?: number;
      wind_speed_10m?: number;
    };
    hourly?: {
      precipitation_probability?: number[];
    };
    daily?: {
      time?: string[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      precipitation_probability_max?: number[];
      precipitation_sum?: number[];
    };
  };

  const dailyTimes = data.daily?.time ?? [];
  const dailyForecast = dailyTimes.map((date, idx) => ({
    date,
    tempMax: data.daily?.temperature_2m_max?.[idx] ?? 0,
    tempMin: data.daily?.temperature_2m_min?.[idx] ?? 0,
    rainProbMax: data.daily?.precipitation_probability_max?.[idx] ?? 0,
    precipMm: data.daily?.precipitation_sum?.[idx] ?? 0,
  }));

  return {
    district: target.district,
    state: target.state,
    latitude: target.lat,
    longitude: target.lon,
    temperatureC: data.current?.temperature_2m ?? 0,
    humidityPercent: data.current?.relative_humidity_2m ?? 0,
    rainProbabilityPercent:
      data.hourly?.precipitation_probability?.[0] ?? dailyForecast[0]?.rainProbMax ?? 0,
    windKmh: data.current?.wind_speed_10m ?? 0,
    dailyForecast,
    source: 'Open-Meteo Live Weather API (Real-Time Telemetry)',
    fetchedAt: new Date().toISOString(),
  };
}

export async function getBhashiniStatus() {
  try {
    const res = await fetch('/api/ai/bhashini');
    if (!res.ok) return null;
    return (await res.json()) as {
      bhashiniConfigured: boolean;
      mode: string;
      supportedScheduledLanguages: number;
      prioritySpeechLanguages: string[];
    };
  } catch {
    return null;
  }
}
