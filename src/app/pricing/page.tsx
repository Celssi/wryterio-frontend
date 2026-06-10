import type { Metadata } from 'next';

import { ClientPricingPage } from './ClientPricingPage';

export const metadata: Metadata = {
  title: 'Pricing | Wryterio',
  description: 'Choose the Wryterio plan that fits your writing workflow.',
};

export default function PricingPage() {
  return <ClientPricingPage />;
}
