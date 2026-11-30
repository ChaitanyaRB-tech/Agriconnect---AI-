import { PortalLayout } from '@/components/layout/PortalLayout';
import { EquipmentMarketplaceView } from '@/components/shared/EquipmentMarketplaceView';

export function FarmerEquipmentPage() {
  return (
    <PortalLayout allowedRole="farmer">
      <EquipmentMarketplaceView />
    </PortalLayout>
  );
}
