import type { Metadata } from 'next';
import CampaignLanding from './CampaignLanding';

export const metadata: Metadata = {
  title: 'Clearby Services — Your Next 30 Days of Social Media Planned for ₹1',
  robots: {
    index: false,
    follow: false
  }
};

export default function OneRupeePlanPage() {
  return <CampaignLanding />;
}
