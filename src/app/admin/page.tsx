import type { Metadata } from 'next';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Panel | Date Proposal',
  description: 'Manage MongoDB Atlas stored proposals, vibes, pricing, and site content.',
};

export default function AdminPage() {
  return <AdminDashboard />;
}
