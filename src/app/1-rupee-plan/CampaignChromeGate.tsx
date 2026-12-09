'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export default function CampaignChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname?.startsWith('/1-rupee-plan') ? null : children;
}
