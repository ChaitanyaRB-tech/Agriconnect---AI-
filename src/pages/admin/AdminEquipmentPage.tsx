import { useState } from 'react';
import { PlusCircle, Wrench, Edit3 } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, SelectInput, Textarea } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatINR } from '@/lib/utils';
import type { EquipmentProduct } from '@/types/domain';

export function AdminEquipmentPage() {
  const { equipment, upsertEquipmentProduct } = useApp();
  const { toast } = useToast();

  const [editing, setEditing] = useState<Partial<EquipmentProduct> | null>(null);

  const openCreate = () => {
    setEditing({
      name: '',
      category: 'tools',
      brand: 'KisanTech India',
      price: 1800,
      discountPercent: 15,
      isSponsoredOffer: true,
      sponsorTag: 'Sponsored Agri Deal',
      maxPointsRedeemable: 300,
      pointsValueInr: 150,
      stock: 40,
      description: '',
      specs: ['1-Year Warranty', 'Farmer Loyalty Eligible'],
      imageUrl: '/images/crop-grain.jpg',
      isActive: true,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name) return;
    upsertEquipmentProduct({
      id: editing.id,
      name: editing.name,
      category: (editing.category || 'tools') as EquipmentProduct['category'],
      brand: editing.brand || 'AgriPartner',
      price: Number(editing.price || 500),
      discountPercent: Number(editing.discountPercent || 0),
      isSponsoredOffer: Boolean(editing.isSponsoredOffer),
      sponsorTag: editing.sponsorTag || '',
      maxPointsRedeemable: Number(editing.maxPointsRedeemable || 200),
      pointsValueInr: Number(editing.pointsValueInr || 100),
      stock: Number(editing.stock || 25),
      description: editing.description || 'Quality agricultural input.',
      specs: editing.specs || ['Verified Quality'],
      imageUrl: editing.imageUrl || '/images/crop-grain.jpg',
      isActive: editing.isActive ?? true,
    });
    toast({
      title: editing.id ? 'Product Updated' : 'Product Added to Catalog',
      description: editing.name,
      variant: 'success',
    });
    setEditing(null);
  };

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">
              Equipment & Input Catalog Manager
            </h1>
            <p className="text-sm text-[#55695C]">
              Manage seeds, fertilizers, farming tools, stock levels, and farmer reward redemption limits.
            </p>
          </div>
          <Button onClick={openCreate}>
            <PlusCircle className="h-4 w-4" />
            Add Equipment Product
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {equipment.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Wrench className="h-4 w-4 text-[#16A34A]" />
                      {item.name}
                    </CardTitle>
                    <p className="text-xs text-[#55695C]">
                      {item.brand} • {item.category.toUpperCase()} • Stock: {item.stock}
                    </p>
                  </div>
                  <Badge variant={item.isActive ? 'default' : 'muted'}>
                    {item.isActive ? 'ACTIVE' : 'HIDDEN'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-xs text-[#4C6053]">{item.description}</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-base font-bold text-[#14532D]">
                      {formatINR(item.price)}
                    </span>{' '}
                    <Badge variant="amber">{item.discountPercent}% OFF</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing(item)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant={item.isActive ? 'destructive' : 'secondary'}
                      onClick={() =>
                        upsertEquipmentProduct({ ...item, isActive: !item.isActive })
                      }
                    >
                      {item.isActive ? 'Disable' : 'Enable'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {editing.id ? 'Edit Equipment Product' : 'Add Equipment Product'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold">Product Name</label>
                  <Input
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold">Category</label>
                    <SelectInput
                      value={editing.category || 'tools'}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          category: e.target.value as EquipmentProduct['category'],
                        })
                      }
                    >
                      <option value="tools">Tools</option>
                      <option value="seeds">Seeds</option>
                      <option value="fertilizers">Fertilizers</option>
                      <option value="equipment">Equipment</option>
                    </SelectInput>
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Brand</label>
                    <Input
                      value={editing.brand || ''}
                      onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold">MRP (₹)</label>
                    <Input
                      type="number"
                      min={1}
                      value={editing.price ?? 1000}
                      onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Discount %</label>
                    <Input
                      type="number"
                      min={0}
                      max={80}
                      value={editing.discountPercent ?? 0}
                      onChange={(e) =>
                        setEditing({ ...editing, discountPercent: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Stock</label>
                    <Input
                      type="number"
                      min={0}
                      value={editing.stock ?? 10}
                      onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold">Description</label>
                  <Textarea
                    value={editing.description || ''}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  />
                </div>
                <Button type="submit" className="w-full">
                  Save Product
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PortalLayout>
  );
}
