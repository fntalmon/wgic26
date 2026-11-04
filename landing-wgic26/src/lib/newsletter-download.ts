export type NewsletterDownloadFailure = 'unauthorized' | 'unavailable' | 'failed';

export class NewsletterDownloadError extends Error {
  readonly reason: NewsletterDownloadFailure;

  constructor(reason: NewsletterDownloadFailure) {
    super(reason);
    this.name = 'NewsletterDownloadError';
    this.reason = reason;
  }
}

export async function requestSubscriberWorkbook(key: string, signal?: AbortSignal) {
  const response = await fetch('/api/newsletter/subscribers?format=xlsx', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    signal,
  });

  if (response.status === 401) throw new NewsletterDownloadError('unauthorized');
  if (response.status === 503) throw new NewsletterDownloadError('unavailable');
  if (!response.ok || response.headers.get('content-type')?.split(';')[0].trim() !==
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
    throw new NewsletterDownloadError('failed');
  }
  const blob = await response.blob();
  if (!blob.size) throw new NewsletterDownloadError('failed');

  const suppliedFilename = response.headers.get('content-disposition')?.match(/filename="([^"]+)"/)?.[1];
  const filename = suppliedFilename && /^wgic26-suscriptores-\d{4}-\d{2}-\d{2}\.xlsx$/.test(suppliedFilename)
    ? suppliedFilename : 'wgic26-suscriptores.xlsx';
  return { blob, filename };
}
