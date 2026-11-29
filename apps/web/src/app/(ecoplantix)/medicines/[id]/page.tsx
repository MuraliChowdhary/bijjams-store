import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { MedicinePdpClient } from '@/components/ecoplantix/medicine-pdp-client';

export const dynamic = 'force-dynamic';

export default async function MedicineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const { medicine } = await api.ecoplantix.getMedicine(id);
    return <MedicinePdpClient medicine={medicine} />;
  } catch {
    notFound();
  }
}
