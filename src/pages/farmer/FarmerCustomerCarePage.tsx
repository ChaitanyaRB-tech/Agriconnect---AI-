import { PortalLayout } from '@/components/layout/PortalLayout';
import { AiCustomerCareView } from '@/components/shared/AiCustomerCareView';

export function FarmerCustomerCarePage() {
  return (
    <PortalLayout allowedRole="farmer">
      <AiCustomerCareView />
    </PortalLayout>
  );
}
