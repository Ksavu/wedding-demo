import { Gallery } from '@/components/Gallery';
import { Shell } from '@/components/ui';
import { one } from '@/lib/db';

export const dynamic = 'force-dynamic';
export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ couple?: string }> }) {
  const { slug } = await params;
  const w = await one('weddings', { slug });
  return <Shell><Gallery slug={slug} couple={(await searchParams).couple === '1'} name={w?.name ?? ''} /></Shell>;
}
