import { PortalLayout } from '@/components/layout/PortalLayout';
import { AiCustomerCareView } from '@/components/shared/AiCustomerCareView';

export function BuyerCustomerCarePage() {
  return (
    <PortalLayout allowedRole="buyer">
      <AiCustomerCareView />
    </PortalLayout>
  );
}
