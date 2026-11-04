import { createHash, timingSafeEqual } from 'node:crypto';
import type { Subscriber } from './newsletter-metrics';

type SubscriberExportDependencies = {
  readSecret: () => string | undefined;
  loadSubscribers: () => Promise<{
    source: 'redis' | 'disabled';
    subscribers: Subscriber[];
  }>;
};

const privateHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Vary': 'Authorization',
  'X-Content-Type-Options': 'nosniff',
};

function jsonResponse(value: unknown, status = 200, headers = {}) {
  return Response.json(value, { status, headers: { ...privateHeaders, ...headers } });
}

function matchesSecret(provided: string, expected: string): boolean {
  // Fixed-length digests avoid exposing the key length or a matching prefix.
  return timingSafeEqual(
    createHash('sha256').update(provided).digest(),
    createHash('sha256').update(expected).digest(),
  );
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!);
}

function escapeCsv(value: string | null): string {
  const text = value ?? '';
  const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function toCsv(subscribers: Subscriber[]): string {
  const rows = subscribers.map((subscriber) => {
    const date = new Date(subscriber.subscribedAt);
    return [
      subscriber.email,
      subscriber.phone ? `'${subscriber.phone}` : '',
      Number.isNaN(date.getTime()) ? subscriber.subscribedAt : date.toLocaleDateString('es-ES', { timeZone: 'UTC' }),
    ].map(escapeCsv).join(',');
  });
  // Preserve the existing CSV columns; XLSX contains all seven fields.
  return '\uFEFF' + ['Email,Phone,Date', ...rows].join('\r\n');
}

function toHtml(subscribers: Subscriber[]): string {
  const rows = subscribers.map((subscriber) => '<tr>' + [
    subscriber.email, subscriber.phone ?? '', subscriber.subscribedAt,
  ].map((value) => `<td>${escapeHtml(value)}</td>`).join('') + '</tr>').join('');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Suscriptores WGIC26</title>
    <style>body{font:16px system-ui;margin:2rem}table{border-collapse:collapse}th,td{border:1px solid #ddd;padding:.6rem;text-align:left}th{background:#205c40;color:white}</style>
    </head><body><h1>Suscriptores WGIC26</h1><p>${subscribers.length} registros</p>
    <table><thead><tr><th>Correo</th><th>Teléfono</th><th>Fecha de alta (UTC)</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
}

export async function createSubscriberWorkbook(subscribers: Subscriber[]): Promise<Uint8Array<ArrayBuffer>> {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'WGIC26';
  const sheet = workbook.addWorksheet('Suscriptores', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  sheet.columns = [
    { header: 'Correo electrónico', key: 'email', width: 38 },
    { header: 'Nombre', key: 'firstName', width: 24 },
    { header: 'Apellido', key: 'lastName', width: 24 },
    { header: 'Empresa', key: 'company', width: 38 },
    { header: 'País', key: 'country', width: 24 },
    { header: 'Teléfono', key: 'phone', width: 26 },
    { header: 'Fecha de alta (UTC)', key: 'subscribedAt', width: 26 },
  ];

  for (const subscriber of subscribers) {
    const date = new Date(subscriber.subscribedAt);
    // Explicit strings keep international phone numbers and formula-like input as text.
    sheet.addRow({
      email: subscriber.email,
      firstName: subscriber.firstName ?? '',
      lastName: subscriber.lastName ?? '',
      company: subscriber.company ?? '',
      country: subscriber.country ?? '',
      phone: subscriber.phone ?? '',
      subscribedAt: Number.isNaN(date.getTime()) ? subscriber.subscribedAt : date,
    });
  }

  sheet.columns.slice(0, 6).forEach((column) => { column.numFmt = '@'; });
  sheet.getColumn('subscribedAt').numFmt = 'dd/mm/yyyy hh:mm:ss';
  sheet.eachRow((row) => {
    row.font = { name: 'Calibri', size: 11 };
    row.alignment = { vertical: 'top', wrapText: true };
  });
  const header = sheet.getRow(1);
  header.height = 32;
  header.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  header.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF205C40' } };
  });
  sheet.autoFilter = { from: 'A1', to: `G${Math.max(1, sheet.rowCount)}` };

  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export function createSubscriberExportHandler(dependencies: SubscriberExportDependencies) {
  return async function GET(request: Request): Promise<Response> {
    const secret = dependencies.readSecret()?.trim();
    if (!secret) {
      return jsonResponse({ ok: false, error: 'Newsletter export access is not configured.' }, 503);
    }
    const provided = request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
    if (!provided || !matchesSecret(provided, secret)) {
      return jsonResponse({ ok: false, error: 'Unauthorized' }, 401, {
        'WWW-Authenticate': 'Bearer realm="newsletter-export"',
      });
    }

    const format = new URL(request.url).searchParams.get('format') ?? 'json';
    if (!['json', 'csv', 'html', 'xlsx'].includes(format)) {
      return jsonResponse({ ok: false, error: 'Supported formats: json, csv, html, xlsx.' }, 400);
    }

    try {
      const { source, subscribers } = await dependencies.loadSubscribers();
      if (source === 'disabled') {
        return jsonResponse({ ok: false, error: 'The subscriber database is not configured.' }, 503);
      }
      const generatedAt = new Date().toISOString();
      const filename = `wgic26-suscriptores-${generatedAt.slice(0, 10)}`;

      if (format === 'xlsx') {
        return new Response(await createSubscriberWorkbook(subscribers), {
          headers: {
            ...privateHeaders,
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="${filename}.xlsx"`,
          },
        });
      }
      if (format === 'csv') {
        return new Response(toCsv(subscribers), {
          headers: {
            ...privateHeaders,
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${filename}.csv"`,
          },
        });
      }
      if (format === 'html') {
        return new Response(toHtml(subscribers), {
          headers: { ...privateHeaders, 'Content-Type': 'text/html; charset=utf-8' },
        });
      }
      return jsonResponse({ ok: true, source, count: subscribers.length, subscribers, generatedAt });
    } catch {
      // Keep database connection details, credentials and contact data out of errors.
      return jsonResponse({ ok: false, error: 'Unable to generate the subscriber export.' }, 503);
    }
  };
}
