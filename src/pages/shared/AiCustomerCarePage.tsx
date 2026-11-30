import { PublicLayout } from '@/components/layout/PublicLayout';
import { AiCustomerCareView } from '@/components/shared/AiCustomerCareView';

export function AiCustomerCarePage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <AiCustomerCareView />
      </div>
    </PublicLayout>
  );
}
