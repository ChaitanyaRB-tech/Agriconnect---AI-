import { useEffect, useState } from 'react';
import {
  CloudSun,
  Droplets,
  Thermometer,
  Wind,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SelectInput } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useApp } from '@/store/AppContext';
import {
  DISTRICT_COORDS,
  fetchRealWeather,
  type LiveWeatherSnapshot,
} from '@/services/aiClient';
import { formatDate, formatDateTime } from '@/lib/utils';

export function WeatherAdvisorPage() {
  const { currentUser, weatherAlerts } = useApp();
  const [district, setDistrict] = useState(currentUser?.district || 'Shivamogga');
  const [crop, setCrop] = useState(currentUser?.primaryCrops?.[0] || 'Paddy (Sona Masoori)');
  const [weather, setWeather] = useState<LiveWeatherSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = async (targetDistrict: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRealWeather(targetDistrict);
      setWeather(data);
    } catch (err) {
      setWeather(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Live weather service unreachable. AgriConnect AI will not display fabricated weather.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWeather(district);
  }, [district]);

  const irrigationAdvice = weather
    ? weather.rainProbabilityPercent >= 60
      ? 'High rainfall probability detected — pause scheduled irrigation to prevent waterlogging and nutrient leaching.'
      : weather.temperatureC >= 33
        ? 'Warm daytime temperatures — schedule drip or light furrow irrigation before 8:00 AM to minimize evaporation.'
        : 'Moderate weather window — maintain standard moisture checks at 5 cm root depth before irrigating.'
    : '';

  const cropAdvisory = weather
    ? weather.humidityPercent >= 80
      ? `High humidity (${weather.humidityPercent}%) increases foliar fungal pressure on ${crop}. Ensure morning air circulation and inspect lower leaves.`
      : `Current humidity (${weather.humidityPercent}%) and ${weather.temperatureC}°C support stable field operations and post-harvest sun drying for ${crop}.`
    : '';

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="default">Live Open-Meteo Telemetry</Badge>
            <h1 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
              Weather & Crop Risk Advisor
            </h1>
            <p className="text-xs text-[#55695C]">
              Real-time district meteorology with crop-specific irrigation and harvest advisories.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <SelectInput
              aria-label="District"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-44 text-xs"
            >
              {DISTRICT_COORDS.map((d) => (
                <option key={d.district} value={d.district}>
                  {d.district}, {d.state}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              aria-label="Crop"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-48 text-xs"
            >
              <option value="Paddy (Sona Masoori)">Paddy (Sona Masoori)</option>
              <option value="Tomato (Hybrid)">Tomato (Hybrid)</option>
              <option value="Red Onion">Red Onion</option>
              <option value="Sharbati Wheat">Sharbati Wheat</option>
            </SelectInput>
            <Button size="sm" variant="outline" onClick={() => void loadWeather(district)}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-28" />
            ))}
          </div>
        ) : error ? (
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-6 flex items-start gap-3 text-xs text-amber-950">
              <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0" />
              <div>
                <p className="font-bold">Live Weather Unavailable</p>
                <p className="mt-1">{error}</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          weather && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between text-xs text-[#55695C]">
                      <span>Temperature</span>
                      <Thermometer className="h-4 w-4 text-[#F59E0B]" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-[#17231B] tabular-nums">
                      {weather.temperatureC}°C
                    </p>
                    <p className="text-[11px] text-[#55695C]">{weather.district}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between text-xs text-[#55695C]">
                      <span>Rain Probability</span>
                      <CloudSun className="h-4 w-4 text-[#16A34A]" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-[#14532D] tabular-nums">
                      {weather.rainProbabilityPercent}%
                    </p>
                    <p className="text-[11px] text-[#55695C]">Current hour forecast</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between text-xs text-[#55695C]">
                      <span>Relative Humidity</span>
                      <Droplets className="h-4 w-4 text-sky-600" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-[#17231B] tabular-nums">
                      {weather.humidityPercent}%
                    </p>
                    <p className="text-[11px] text-[#55695C]">Canopy moisture risk</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between text-xs text-[#55695C]">
                      <span>Wind Speed</span>
                      <Wind className="h-4 w-4 text-[#14532D]" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-[#17231B] tabular-nums">
                      {weather.windKmh} km/h
                    </p>
                    <p className="text-[11px] text-[#55695C]">Updated {formatDateTime(weather.fetchedAt)}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-6">
                  <CardHeader>
                    <CardTitle className="text-base">Crop-Specific Advisory & Irrigation</CardTitle>
                    <CardDescription>Source: {weather.source}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/40 p-3.5">
                      <p className="font-bold text-[#14532D]">Crop Risk Note ({crop})</p>
                      <p className="mt-1 text-[#3D5245] leading-relaxed">{cropAdvisory}</p>
                    </div>
                    <div className="rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3.5">
                      <p className="font-bold text-[#17231B]">Irrigation Considerations</p>
                      <p className="mt-1 text-[#3D5245] leading-relaxed">{irrigationAdvice}</p>
                    </div>
                    {weatherAlerts.map((wa) => (
                      <div key={wa.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                        <p className="font-bold text-amber-950">{wa.title}</p>
                        <p className="mt-1 text-amber-900">{wa.advisory}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="lg:col-span-6">
                  <CardHeader>
                    <CardTitle className="text-base">5-Day District Forecast</CardTitle>
                    <CardDescription>
                      Lat {weather.latitude.toFixed(2)}, Lon {weather.longitude.toFixed(2)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {weather.dailyForecast.map((day) => (
                      <div
                        key={day.date}
                        className="flex items-center justify-between rounded-lg border border-[#E6EFE8] px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-[#17231B]">{formatDate(day.date)}</span>
                        <span className="text-[#55695C] tabular-nums">
                          Rain: {day.rainProbMax}% ({day.precipMm} mm)
                        </span>
                        <span className="font-bold text-[#14532D] tabular-nums">
                          {day.tempMin}° / {day.tempMax}°C
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </>
          )
        )}
      </div>
    </PortalLayout>
  );
}
