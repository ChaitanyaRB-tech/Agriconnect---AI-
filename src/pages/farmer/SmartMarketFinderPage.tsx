import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, TrendingUp } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { formatINR } from '@/lib/utils';

const MARKET_COORDS: Record<string, { lat: number; lon: number }> = {
  'Shivamogga APMC': { lat: 13.9299, lon: 75.5681 },
  'Davangere Mandi': { lat: 14.4644, lon: 75.9218 },
  'Bengaluru Yeshwanthpur': { lat: 13.0285, lon: 77.5405 },
  'Kolar APMC': { lat: 13.1362, lon: 78.1292 },
  'Bengaluru KR Market': { lat: 12.9634, lon: 77.577 },
  'Lasalgaon APMC': { lat: 20.1449, lon: 74.2286 },
  'Pune Gultekdi APMC': { lat: 18.4922, lon: 73.8685 },
  'Sehore Mandi': { lat: 23.2032, lon: 77.0844 },
  'Indore APMC': { lat: 22.6815, lon: 75.8577 },
};

export function SmartMarketFinderPage() {
  const { marketPrices } = useApp();
  const [crop, setCrop] = useState('Paddy (Sona Masoori)');
  const [quantity, setQuantity] = useState('45');
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  const qty = Math.max(1, Number(quantity || 1));

  const comparedMarkets = useMemo(() => {
    const byMarket = new Map<string, (typeof marketPrices)[number]>();
    marketPrices
      .filter((m) => m.cropName === crop)
      .forEach((m) => {
        byMarket.set(m.marketName, m);
      });

    return [...byMarket.values()]
      .map((m) => {
        const dist = m.distanceKm ?? 50;
        const transportCost = Math.round(dist * 38 + qty * 18);
        const gross = m.modalPrice * qty;
        const netRevenue = gross - transportCost;
        const suitability =
          m.arrivalsQuintals >= qty * 10
            ? 'High Liquidity Match'
            : 'Moderate Lot Fit';
        return {
          ...m,
          distanceKm: dist,
          transportCost,
          gross,
          netRevenue,
          suitability,
          coords: MARKET_COORDS[m.marketName] ?? { lat: 14.5, lon: 76.2 },
        };
      })
      .sort((a, b) => b.netRevenue - a.netRevenue);
  }, [crop, marketPrices, qty]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (!leafletMapRef.current) {
      leafletMapRef.current = L.map(mapRef.current).setView([15.4, 76.3], 6);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(leafletMapRef.current);
    }

    const map = leafletMapRef.current;
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    if (comparedMarkets.length > 0) {
      const bounds: Array<[number, number]> = [];
      comparedMarkets.forEach((m, idx) => {
        const pos: [number, number] = [m.coords.lat, m.coords.lon];
        bounds.push(pos);
        L.circleMarker(pos, {
          radius: idx === 0 ? 11 : 8,
          color: idx === 0 ? '#14532D' : '#16A34A',
          fillColor: idx === 0 ? '#F59E0B' : '#16A34A',
          fillOpacity: 0.85,
          weight: 2,
        })
          .bindPopup(
            `<strong>${m.marketName}</strong><br/>Price: ₹${m.modalPrice}/qtl<br/>Est. Net: ₹${m.netRevenue.toLocaleString('en-IN')}`
          )
          .addTo(map);
      });
      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 8 });
      } else {
        map.setView(bounds[0], 8);
      }
    }
  }, [comparedMarkets]);

  useEffect(() => {
    return () => {
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
    };
  }, []);

  const topChoice = comparedMarkets[0];

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="default">Leaflet + OpenStreetMap</Badge>
              <Badge variant="amber">Sample Reference Mandi Estimates</Badge>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
              Smart Market Finder
            </h1>
            <p className="text-xs text-[#55695C]">
              Ranked by Estimated Net Revenue after estimated haulage—never just headline mandi price.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <SelectInput
              aria-label="Crop"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-52 text-xs"
            >
              <option value="Paddy (Sona Masoori)">Paddy (Sona Masoori)</option>
              <option value="Tomato (Hybrid)">Tomato (Hybrid)</option>
              <option value="Red Onion">Red Onion</option>
              <option value="Sharbati Wheat">Sharbati Wheat</option>
            </SelectInput>
            <Input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-28 text-xs"
              aria-label="Quantity quintals"
            />
          </div>
        </div>

        {topChoice && (
          <Card className="border-[#BBF7D0] bg-[#DCFCE7]/35">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-[#14532D] mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-[#14532D]">
                    Best Estimated Net Return: {topChoice.marketName} ({topChoice.district})
                  </p>
                  <p className="text-[#3C5143]">
                    Modal: {formatINR(topChoice.modalPrice)}/qtl • Est. Distance: ~{topChoice.distanceKm} km •
                    Est. Freight: {formatINR(topChoice.transportCost)} • Suitability: {topChoice.suitability}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] text-[#55695C]">Est. Net Revenue</p>
                <p className="font-display text-xl font-extrabold text-[#14532D] tabular-nums">
                  {formatINR(topChoice.netRevenue)}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#16A34A]" />
                Interactive APMC Market Map
              </CardTitle>
              <CardDescription>Click a marker to inspect sample mandi metrics</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div ref={mapRef} className="h-[340px] w-full z-0" />
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Navigation className="h-4 w-4 text-[#16A34A]" />
                Net Return Comparison ({qty} qtl)
              </CardTitle>
              <CardDescription>
                Distances and freight figures are illustrative hackathon estimates.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2EBE4] text-[#55695C]">
                    <th className="py-2 pr-3">Market</th>
                    <th className="py-2 px-2">Price / qtl</th>
                    <th className="py-2 px-2">Est. Distance</th>
                    <th className="py-2 px-2">Est. Freight</th>
                    <th className="py-2 px-2">Suitability</th>
                    <th className="py-2 pl-2 text-right">Est. Net Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF4F0]">
                  {comparedMarkets.map((m, idx) => (
                    <tr key={m.id} className={idx === 0 ? 'bg-[#DCFCE7]/25' : ''}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-[#17231B]">{m.marketName}</p>
                        <p className="text-[11px] text-[#55695C]">{m.state} • {m.dataSource}</p>
                      </td>
                      <td className="py-3 px-2 font-semibold tabular-nums">{formatINR(m.modalPrice)}</td>
                      <td className="py-3 px-2 tabular-nums">~{m.distanceKm} km</td>
                      <td className="py-3 px-2 tabular-nums">{formatINR(m.transportCost)}</td>
                      <td className="py-3 px-2">
                        <Badge variant="outline" className="text-[10px]">{m.suitability}</Badge>
                      </td>
                      <td className="py-3 pl-2 text-right font-bold text-[#14532D] tabular-nums">
                        {formatINR(m.netRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
