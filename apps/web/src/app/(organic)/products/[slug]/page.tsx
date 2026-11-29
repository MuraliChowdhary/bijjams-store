import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { PdpClient } from '@/components/organic/pdp-client';

export const dynamic = 'force-dynamic';

export default async function OrganicProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const { product } = await api.organic.getProduct(slug);
    return <PdpClient product={product} />;
  } catch {
    notFound();
  }
}
