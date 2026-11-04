import { createSubscriberExportHandler } from '@/lib/newsletter-export';
import { getAllSubscribers } from '@/lib/newsletter-metrics';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = createSubscriberExportHandler({
  readSecret: () => process.env.NEWSLETTER_EXPORT_SECRET,
  loadSubscribers: getAllSubscribers,
});
