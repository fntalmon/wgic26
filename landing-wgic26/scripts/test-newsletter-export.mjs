import assert from 'node:assert/strict';
import { test } from 'node:test';
import ExcelJS from 'exceljs';
import { createSubscriberExportHandler } from '../src/lib/newsletter-export.ts';

const secret = 'test-only-key-not-a-production-credential';
const fixtures = [
  {
    email: 'prueba@example.org', firstName: 'María José', lastName: 'Pérez',
    company: 'Jardines & Ciudad', country: 'España', phone: '+34 600 000 000',
    subscribedAt: '2026-10-31T00:15:00.000Z',
  },
  {
    email: 'otra-prueba@example.org', firstName: '=1+1', lastName: 'Ñandú',
    company: '<script>no ejecutar</script>', country: 'Argentina', phone: '001234567',
    subscribedAt: '2026-10-30T21:00:00.000Z',
  },
  {
    email: 'archivo@example.org', firstName: null, lastName: null,
    company: null, country: null, phone: null, subscribedAt: 'fecha original no válida',
  },
].map(Object.freeze);
Object.freeze(fixtures);

function request(format = 'json', authorization = `Bearer ${secret}`, extraQuery = '') {
  return new Request(`https://test.invalid/api/newsletter/subscribers?format=${format}${extraQuery}`, {
    headers: authorization ? { Authorization: authorization } : {},
  });
}

function handler(loadSubscribers, configuredSecret = secret) {
  return createSubscriberExportHandler({
    readSecret: () => configuredSecret,
    loadSubscribers,
  });
}

function assertPrivate(response) {
  assert.match(response.headers.get('cache-control'), /private.*no-store/);
  assert.equal(response.headers.get('vary'), 'Authorization');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
}

test('every format rejects missing/wrong credentials before reading contacts', async () => {
  let reads = 0;
  const get = handler(async () => { reads += 1; throw new Error('must not read contacts'); });
  for (const format of ['xlsx', 'csv', 'html', 'json']) {
    for (const authorization of [undefined, 'Bearer wrong-key', 'Basic wrong-key', 'Bearer']) {
      const response = await get(request(format, authorization ?? ''));
      assert.equal(response.status, 401);
      assertPrivate(response);
      assert.equal((await response.json()).error, 'Unauthorized');
    }
  }
  const queryOnly = await get(request('xlsx', '', `&token=${secret}`));
  assert.equal(queryOnly.status, 401, 'query-string tokens must not grant access');
  assert.equal(reads, 0);
});

test('an unconfigured key fails closed and unsupported formats do not query the database', async () => {
  let reads = 0;
  const load = async () => { reads += 1; throw new Error('must not read contacts'); };
  for (const key of ['', '   ']) {
    const response = await handler(load, key)(request('xlsx'));
    assert.equal(response.status, 503);
    assertPrivate(response);
  }
  const response = await handler(load)(request('pdf'));
  assert.equal(response.status, 400);
  assert.equal(reads, 0);
});

test('authorized XLSX downloads round-trip all fields, accents, dates and literal strings', async () => {
  const get = handler(async () => ({ source: 'redis', subscribers: fixtures }));
  const response = await get(request('xlsx'));
  assert.equal(response.status, 200);
  assertPrivate(response);
  assert.equal(response.headers.get('content-type'),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  assert.match(response.headers.get('content-disposition'), /^attachment; filename="wgic26-suscriptores-\d{4}-\d{2}-\d{2}\.xlsx"$/);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.subarray(0, 2).toString(), 'PK', 'must be a real XLSX/ZIP workbook');
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes);
  assert.equal(workbook.worksheets.length, 1);
  const sheet = workbook.getWorksheet('Suscriptores');
  assert.deepEqual(sheet.getRow(1).values.slice(1), [
    'Correo electrónico', 'Nombre', 'Apellido', 'Empresa', 'País', 'Teléfono', 'Fecha de alta (UTC)',
  ]);
  assert.equal(sheet.rowCount, fixtures.length + 1);
  assert.equal(sheet.getCell('B2').value, 'María José');
  assert.equal(sheet.getCell('C2').value, 'Pérez');
  assert.equal(sheet.getCell('D2').value, 'Jardines & Ciudad');
  assert.equal(sheet.getCell('E2').value, 'España');
  assert.equal(sheet.getCell('F2').value, '+34 600 000 000');
  assert.equal(sheet.getCell('F3').value, '001234567');
  assert.equal(sheet.getCell('F3').numFmt, '@');
  assert.equal(sheet.getCell('B3').value, '=1+1');
  assert.equal(sheet.getCell('B3').type, ExcelJS.ValueType.String);
  assert.equal(sheet.getCell('D3').value, '<script>no ejecutar</script>');
  assert.equal(sheet.getCell('G2').value.toISOString(), fixtures[0].subscribedAt);
  assert.equal(sheet.getCell('G2').numFmt, 'dd/mm/yyyy hh:mm:ss');
  assert.equal(sheet.getCell('G4').value, fixtures[2].subscribedAt);
  assert.equal(sheet.getCell('B4').text, '');
  assert.equal(sheet.views[0].state, 'frozen');
  assert.equal(sheet.views[0].ySplit, 1);
  assert.equal(sheet.autoFilter, 'A1:G4');
});

test('empty configured databases produce a valid header-only workbook', async () => {
  const response = await handler(async () => ({ source: 'redis', subscribers: [] }))(request('xlsx'));
  assert.equal(response.status, 200);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Buffer.from(await response.arrayBuffer()));
  const sheet = workbook.getWorksheet('Suscriptores');
  assert.equal(sheet.rowCount, 1);
  assert.equal(sheet.columnCount, 7);
  assert.equal(sheet.autoFilter, 'A1:G1');
});

test('disabled or unavailable databases return an error instead of a misleading empty export', async () => {
  for (const load of [
    async () => ({ source: 'disabled', subscribers: [] }),
    async () => { throw new Error('sensitive connection details'); },
  ]) {
    const response = await handler(load)(request('xlsx'));
    assert.equal(response.status, 503);
    assertPrivate(response);
    assert.match(response.headers.get('content-type'), /application\/json/);
    assert.doesNotMatch(await response.text(), /sensitive connection details/);
  }
});

test('JSON preserves every available field and CSV keeps its original columns', async () => {
  const get = handler(async () => ({ source: 'redis', subscribers: fixtures }));
  const response = await get(request('json'));
  assert.equal(response.status, 200);
  const json = await response.json();
  assert.equal(json.source, 'redis');
  assert.equal(json.count, fixtures.length);
  assert.deepEqual(json.subscribers, fixtures);
  const csvResponse = await get(request('csv'));
  assertPrivate(csvResponse);
  const csv = await csvResponse.text();
  assert.match(csv, /Email,Phone,Date/);
  assert.match(csv, /"'\+34 600 000 000"/);
  assert.match(csv, /"'001234567"/);
  assert.match(csv, /31\/10\/2026/);
});

test('HTML escapes contact values and does not embed an unauthenticated download link', async () => {
  const record = { ...fixtures[0], phone: '<img src=x onerror="alert(1)">' };
  const response = await handler(async () => ({ source: 'redis', subscribers: [record] }))(request('html'));
  assert.equal(response.status, 200);
  assertPrivate(response);
  const html = await response.text();
  assert.doesNotMatch(html, /<img src=x|href="\?format=/);
  assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
});
