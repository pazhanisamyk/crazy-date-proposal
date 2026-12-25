import React from 'react';
import ProposalFlow from '@/components/dating/ProposalFlow';
import { getSiteConfig } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const initialConfig = await getSiteConfig();
  return <ProposalFlow initialConfig={initialConfig} />;
}
