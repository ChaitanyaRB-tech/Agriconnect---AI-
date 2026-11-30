import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Tag,
  Award,
  PackageCheck,
  Plus,
  Minus,
  Trash2,
  Sprout,
  Wrench,
  FlaskConical,
  Tractor,
  Leaf,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDateTime, formatINR } from '@/lib/utils';
import type { EquipmentProduct } from '@/types/domain';

export function EquipmentMarketplaceView() {
  const { currentUser, equipment, equipmentOrders, orderEquipment } = useApp();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('ALL');
  const [sponsoredOnly, setSponsoredOnly] = useState(false);
  const [cart, setCart] = useState<Array<{ product: EquipmentProduct; qty: number }>>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [pointsToApply, setPointsToApply] = useState(0);
  const [address, setAddress] = useState(currentUser?.location || '');
  const [detailProduct, setDetailProduct] = useState<EquipmentProduct | null>(null);

  const filtered = useMemo(() => {
    return equipment.filter((e) => {
      if (!e.isActive) return false;
      const matchQ =
        !query ||
        e.name.toLowerCase().includes(query.toLowerCase()) ||
        e.brand.toLowerCase().includes(query.toLowerCase());
      const matchCat = cat === 'ALL' || e.category === cat;
      const matchSpon = !sponsoredOnly || e.isSponsoredOffer;
      return matchQ && matchCat && matchSpon;
    });
  }, [equipment, query, cat, sponsoredOnly]);

  const myOrders = equipmentOrders.filter((o) => o.userId === currentUser?.id);

  const addToCart = (product: EquipmentProduct) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { product, qty: 1 }];
    });
    toast({ title: 'Added to Cart', description: product.name, variant: 'success' });
  };

  const cartSummary = useMemo(() => {
    let gross = 0;
    let sponsoredDisc = 0;
    let maxRedeemable = 0;
    cart.forEach(({ product, qty }) => {
      const sub = product.price * qty;
      gross += sub;
      sponsoredDisc += Math.round((sub * product.discountPercent) / 100);
      maxRedeemable += product.maxPointsRedeemable * qty;
    });
    const userPoints = currentUser?.role === 'farmer' ? currentUser.rewardPoints : 0;
    const allowedPoints = Math.min(userPoints, maxRedeemable, Math.max(0, gross - sponsoredDisc));
    const applied = Math.min(pointsToApply, allowedPoints);
    const total = Math.max(0, gross - sponsoredDisc - applied);
    return { gross, sponsoredDisc, allowedPoints, applied, total };
  }, [cart, currentUser, pointsToApply]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    let remainingPoints = cartSummary.applied;
    for (const item of cart) {
      const itemMax = item.product.maxPointsRedeemable * item.qty;
      const itemPts = Math.min(remainingPoints, itemMax);
      remainingPoints -= itemPts;
      orderEquipment({
        productId: item.product.id,
        quantity: item.qty,
        pointsToUse: itemPts,
        shippingAddress: address,
      });
    }
    setCart([]);
    setPointsToApply(0);
    setCartOpen(false);
    toast({
      title: 'Demo Equipment Order Confirmed!',
      description: 'Track your shipment in the Order History section below.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="amber">Company-Sponsored Farmer Offers • Demo Catalog</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
            Agricultural Tools & Equipment Marketplace
          </h1>
          <p className="text-xs text-[#55695C]">
            Seeds, fertilizers, drip irrigation, and field tools with exclusive loyalty point discounts.
          </p>
        </div>

        <Button onClick={() => setCartOpen(true)} variant="forest">
          <ShoppingCart className="h-4 w-4" />
          Cart ({cart.reduce((s, i) => s + i.qty, 0)})
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 grid gap-3 sm:grid-cols-4 items-center">
          <div className="sm:col-span-2 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#6B7F72]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sprayers, seeds, fertilizers, tools..."
              className="pl-9"
            />
          </div>
          <SelectInput value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="ALL">All Categories</option>
            <option value="equipment">Farming Equipment</option>
            <option value="seeds">Seeds</option>
            <option value="fertilizers">Fertilizers</option>
            <option value="tools">Tools & Meters</option>
          </SelectInput>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sponsoredOnly}
              onChange={(e) => setSponsoredOnly(e.target.checked)}
              className="h-4 w-4 accent-[#16A34A]"
            />
            Company-Sponsored Deals Only
          </label>
        </CardContent>
      </Card>

      {/* Product Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => {
          const discounted = Math.round(p.price * (1 - p.discountPercent / 100));
          // Category icon + gradient map (no photos)
          const catMeta: Record<string, { Icon: React.ElementType; bg: string; iconColor: string; emoji: string }> = {
            equipment: { Icon: Tractor, bg: 'bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9]', iconColor: 'text-[#2E7D32]', emoji: '🚜' },
            seeds:     { Icon: Sprout, bg: 'bg-gradient-to-br from-[#F9FBE7] to-[#DCEDC8]', iconColor: 'text-[#558B2F]', emoji: '🌱' },
            fertilizers: { Icon: FlaskConical, bg: 'bg-gradient-to-br from-[#E3F2FD] to-[#BBDEFB]', iconColor: 'text-[#1565C0]', emoji: '🧪' },
            tools:     { Icon: Wrench, bg: 'bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2]', iconColor: 'text-[#E65100]', emoji: '🔧' },
          };
          const meta = catMeta[p.category] ?? { Icon: Leaf, bg: 'bg-gradient-to-br from-[#EEF4EF] to-[#DCFCE7]', iconColor: 'text-[#16A34A]', emoji: '🌿' };
          const { Icon, bg, iconColor, emoji } = meta;
          return (
            <Card key={p.id} className="overflow-hidden flex flex-col border border-[#E2EBE4] hover:shadow-md transition-shadow">
              {/* Icon placeholder — no photo */}
              <div className={`relative h-36 ${bg} flex flex-col items-center justify-center gap-2`}>
                <span className="text-4xl select-none">{emoji}</span>
                <Icon className={`h-8 w-8 ${iconColor} opacity-60`} />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <Badge variant="forest" className="capitalize text-[10px] px-2 py-0.5">{p.category}</Badge>
                  {p.isSponsoredOffer && (
                    <Badge variant="amber" className="text-[10px] px-2 py-0.5">
                      <Tag className="h-3 w-3 mr-0.5" />{p.discountPercent}% Off
                    </Badge>
                  )}
                </div>
              </div>
              <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#16A34A]">{p.brand}</p>
                  <h3 className="font-display font-bold text-sm text-[#17231B]">{p.name}</h3>
                  <p className="mt-1 text-xs text-[#55695C] line-clamp-2">{p.description}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-lg font-extrabold text-[#14532D] tabular-nums">
                      {formatINR(discounted)}
                    </span>
                    {p.discountPercent > 0 && (
                      <span className="text-xs text-[#7A8D80] line-through tabular-nums">
                        {formatINR(p.price)}
                      </span>
                    )}
                  </div>
                  {currentUser?.role === 'farmer' && (
                    <p className="text-[11px] font-medium text-[#16A34A] flex items-center gap-1">
                      <Award className="h-3.5 w-3.5" />
                      Redeem up to {p.maxPointsRedeemable} loyalty pts (-{formatINR(p.maxPointsRedeemable)})
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1" onClick={() => addToCart(p)}>
                    Add to Cart
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setDetailProduct(p)}>
                    Specs
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Order History & Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <PackageCheck className="h-4 w-4 text-[#16A34A]" />
            Equipment Order History & Tracking (Demo Orders)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {myOrders.length === 0 ? (
            <p className="text-xs text-[#55695C]">No equipment orders placed yet.</p>
          ) : (
            myOrders.map((o) => (
              <div
                key={o.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-[#E6EFE8] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#17231B]">
                    {o.productName} × {o.quantity}
                  </p>
                  <p className="text-[11px] text-[#55695C]">
                    Tracking: <strong>{o.trackingCode}</strong> • {formatDateTime(o.createdAt)} •{' '}
                    {o.pointsUsed > 0 ? `${o.pointsUsed} pts redeemed` : 'Standard checkout'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#14532D] tabular-nums">{formatINR(o.finalAmount)}</span>
                  <Badge variant="default">{o.status.toUpperCase()}</Badge>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Product Detail Modal */}
      <Dialog open={Boolean(detailProduct)} onOpenChange={(o) => !o && setDetailProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detailProduct?.name}</DialogTitle>
          </DialogHeader>
          {detailProduct && (
            <div className="space-y-3 text-xs">
              <p className="text-[#55695C]">{detailProduct.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {detailProduct.specs.map((s) => (
                  <Badge key={s} variant="outline">{s}</Badge>
                ))}
              </div>
              <p className="font-semibold text-[#14532D]">
                {detailProduct.sponsorTag} • Stock available: {detailProduct.stock} units
              </p>
              <Button className="w-full" onClick={() => { addToCart(detailProduct); setDetailProduct(null); }}>
                Add to Cart
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cart & Checkout Modal */}
      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Equipment Cart & Loyalty Checkout</DialogTitle>
          </DialogHeader>
          {cart.length === 0 ? (
            <p className="text-xs text-[#55695C] py-6 text-center">Your cart is empty.</p>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {cart.map(({ product, qty }) => (
                  <div key={product.id} className="flex items-center justify-between rounded-lg border border-[#E2EBE4] p-2.5">
                    <div>
                      <p className="font-semibold text-[#17231B]">{product.name}</p>
                      <p className="text-[11px] text-[#55695C]">{formatINR(product.price)} each</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) =>
                            prev
                              .map((i) => (i.product.id === product.id ? { ...i, qty: i.qty - 1 } : i))
                              .filter((i) => i.qty > 0)
                          )
                        }
                        className="rounded border p-1"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="rounded border p-1"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCart((prev) => prev.filter((i) => i.product.id !== product.id))}
                        className="ml-1 text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {currentUser?.role === 'farmer' && (
                <div className="rounded-lg border border-[#BBF7D0] bg-[#DCFCE7]/40 p-3 space-y-1.5">
                  <div className="flex justify-between font-semibold text-[#14532D]">
                    <span>Redeem Loyalty Points (Available: {currentUser.rewardPoints} pts)</span>
                    <span>Max for cart: {cartSummary.allowedPoints} pts</span>
                  </div>
                  <Input
                    type="number"
                    min="0"
                    max={cartSummary.allowedPoints}
                    value={pointsToApply}
                    onChange={(e) => setPointsToApply(Math.max(0, Number(e.target.value || 0)))}
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold">Delivery Address</label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>

              <div className="rounded-lg bg-[#F8FAF7] border border-[#E2EBE4] p-3 space-y-1">
                <div className="flex justify-between"><span>MRP Total</span><span>{formatINR(cartSummary.gross)}</span></div>
                <div className="flex justify-between text-[#16A34A]"><span>Sponsored Discount</span><span>-{formatINR(cartSummary.sponsoredDisc)}</span></div>
                <div className="flex justify-between text-[#16A34A]"><span>Loyalty Points Credit</span><span>-{formatINR(cartSummary.applied)}</span></div>
                <div className="flex justify-between border-t border-[#DCE6DF] pt-1.5 text-sm font-bold text-[#14532D]">
                  <span>Demo Order Payable</span>
                  <span>{formatINR(cartSummary.total)}</span>
                </div>
              </div>

              <Button className="w-full" onClick={handleCheckout}>
                Confirm Demo Equipment Order
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
