export const locales = ['en', 'es', 'ca', 'pt', 'fr'];
export function detectLocale(request) {
  const cookies = Object.fromEntries((request.headers.get('cookie') || '').split(';').map((value) => {
    const index = value.indexOf('='); return index < 0 ? ['', ''] : [value.slice(0, index).trim(), value.slice(index + 1).trim()];
  }));
  if (cookies.NEXT_LOCALE_MANUAL && locales.includes(cookies.NEXT_LOCALE)) return cookies.NEXT_LOCALE;
  const languages = (request.headers.get('accept-language') || '').split(',').map((part) => {
    const [tag, q] = part.trim().split(';q='); return { locale: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 };
  }).filter(({ q }) => q > 0).sort((a, b) => b.q - a.q);
  for (const { locale } of languages) if (['es', 'ca', 'pt', 'fr'].includes(locale)) return locale;
  const country = request.cf?.country || request.headers.get('cf-ipcountry') || '';
  if (['ES','MX','AR','CO','PE','CL','VE','EC','BO','PY','UY','CR','PA','GT','HN','SV','NI','DO','CU','PR'].includes(country)) return 'es';
  if (['PT','BR','AO','MZ','CV','GW','ST','TL'].includes(country)) return 'pt';
  if (['FR','BE','CH','CA','MC','LU','CD','CI','SN','ML','BF','NE','TG','BJ','GA','CM','MG','MA','DZ','TN','HT','RE','GP','MQ','GF','PF','NC','WF','PM'].includes(country)) return 'fr';
  return 'en';
}
