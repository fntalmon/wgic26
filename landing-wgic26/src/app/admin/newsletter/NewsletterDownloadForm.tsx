'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Download, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NewsletterDownloadError, requestSubscriberWorkbook } from '@/lib/newsletter-download';

export default function NewsletterDownloadForm() {
  const t = useTranslations('newsletterAdmin');
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<'success' | 'required' | 'unauthorized' | 'unavailable' | 'failed' | null>(null);
  const hasError = feedback !== null && feedback !== 'success';
  const keyInput = useRef<HTMLInputElement>(null);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => () => activeRequest.current?.abort(), []);
  useEffect(() => {
    if (!pending && hasError) keyInput.current?.focus();
  }, [pending, hasError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeRequest.current) return;

    const key = keyInput.current?.value.trim() ?? '';
    if (!key) {
      setFeedback('required');
      keyInput.current?.focus();
      return;
    }
    // Keep the key out of React state, browser storage and URL parameters.
    event.currentTarget.reset();
    const controller = new AbortController();
    activeRequest.current = controller;
    setPending(true);
    setFeedback(null);

    try {
      const { blob, filename } = await requestSubscriberWorkbook(key, controller.signal);
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(blob);
      try {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setFeedback('success');
    } catch (error) {
      if (controller.signal.aborted) return;
      const reason = error instanceof NewsletterDownloadError ? error.reason : 'failed';
      setFeedback(reason);
    } finally {
      activeRequest.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit} autoComplete="off" aria-busy={pending}>
      <div>
        <label htmlFor="newsletter-export-key" className="block text-sm font-medium">
          {t('keyLabel')}
        </label>
        <input
          ref={keyInput}
          id="newsletter-export-key"
          name="exportKey"
          type="password"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={pending}
          aria-describedby="newsletter-key-help newsletter-download-feedback"
          aria-invalid={hasError || undefined}
          className="mt-2 w-full rounded-lg border border-white/30 bg-monstera px-4 py-3 text-white outline-none focus:border-potus focus:ring-2 focus:ring-potus/40 disabled:opacity-60"
        />
        <p id="newsletter-key-help" className="mt-2 text-xs leading-relaxed text-white/60">
          {t('keyHelp')}
        </p>
      </div>

      <div className="self-start pb-2">
        <Button type="submit" size="lg" disabled={pending} className="disabled:cursor-wait disabled:opacity-60">
          {pending ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}
          {pending ? t('downloading') : t('download')}
        </Button>
      </div>

      <p
        id="newsletter-download-feedback"
        role={hasError ? 'alert' : 'status'}
        aria-live={hasError ? 'assertive' : 'polite'}
        aria-atomic="true"
        className={`min-h-10 text-sm leading-relaxed ${hasError ? 'text-red-200' : 'text-potus'}`}
      >
        {feedback ? (feedback === 'success' ? t('success') : t(`errors.${feedback}`)) : null}
      </p>
    </form>
  );
}
