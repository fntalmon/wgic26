import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LockKeyhole } from 'lucide-react';
import NewsletterDownloadForm from './NewsletterDownloadForm';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('newsletterAdmin');
  return {
    title: `${t('title')} | WGIC26`,
    robots: { index: false, follow: false, noarchive: true, nosnippet: true },
    referrer: 'no-referrer',
  };
}

export default async function NewsletterAdminPage() {
  const t = await getTranslations('newsletterAdmin');
  return (
    <section className="w-full px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-xl rounded-2xl border border-white/15 bg-cactus p-6 sm:p-10">
        <div className="mb-6 flex items-center gap-3 text-potus">
          <LockKeyhole size={24} aria-hidden="true" />
          <p className="text-xs uppercase tracking-wider">{t('privateAccess')}</p>
        </div>
        <h1 className="text-2xl font-normal uppercase sm:text-3xl">{t('title')}</h1>
        <p className="mt-4 text-sm leading-relaxed text-white/75">{t('description')}</p>
        <NewsletterDownloadForm />
      </div>
    </section>
  );
}
