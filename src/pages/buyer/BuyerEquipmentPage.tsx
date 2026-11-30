import { PortalLayout } from '@/components/layout/PortalLayout';
import { EquipmentMarketplaceView } from '@/components/shared/EquipmentMarketplaceView';

export function BuyerEquipmentPage() {
  return (
    <PortalLayout allowedRole="buyer">
      <EquipmentMarketplaceView />
    </PortalLayout>
  );
}
