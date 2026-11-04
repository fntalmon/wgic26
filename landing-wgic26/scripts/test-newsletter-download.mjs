import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NewsletterDownloadError, requestSubscriberWorkbook } from '../src/lib/newsletter-download.ts';

const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

test('browser download sends the key only in the header and returns the workbook', async (t) => {
  const controller = new AbortController();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('PK-fixture', {
    headers: { 'content-type': mime, 'content-disposition': 'attachment; filename="wgic26-suscriptores-2026-11-04.xlsx"' },
  }));
  const download = await requestSubscriberWorkbook('test-key', controller.signal);
  assert.equal(download.filename, 'wgic26-suscriptores-2026-11-04.xlsx');
  assert.equal(await download.blob.text(), 'PK-fixture');
  assert.equal(fetchMock.mock.callCount(), 1);
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, '/api/newsletter/subscribers?format=xlsx');
  assert.doesNotMatch(url, /test-key|token=/);
  assert.equal(options.headers.Authorization, 'Bearer test-key');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.credentials, 'omit');
  assert.equal(options.redirect, 'error');
  assert.equal(options.signal, controller.signal);
});

for (const [name, response, reason] of [
  ['wrong key', () => new Response('Unauthorized', { status: 401 }), 'unauthorized'],
  ['unavailable export', () => new Response('Unavailable', { status: 503 }), 'unavailable'],
  ['server error', () => new Response('Error', { status: 500 }), 'failed'],
  ['HTML instead of a workbook', () => new Response('<html>error</html>', { headers: { 'content-type': 'text/html' } }), 'failed'],
  ['empty workbook response', () => new Response('', { headers: { 'content-type': mime } }), 'failed'],
]) {
  test(`browser download rejects ${name}`, async (t) => {
    t.mock.method(globalThis, 'fetch', async () => response());
    await assert.rejects(requestSubscriberWorkbook('test-key'), (error) =>
      error instanceof NewsletterDownloadError && error.reason === reason);
  });
}

test('browser download rejects unsafe filenames from the response', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('PK-fixture', {
    headers: { 'content-type': mime, 'content-disposition': 'attachment; filename="../../unexpected.exe"' },
  }));
  assert.equal((await requestSubscriberWorkbook('test-key')).filename, 'wgic26-suscriptores.xlsx');
});

test('browser download propagates cancellation without retrying or storing the key', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    throw new DOMException('Aborted', 'AbortError');
  });
  await assert.rejects(requestSubscriberWorkbook('test-key'), { name: 'AbortError' });
  assert.equal(fetchMock.mock.callCount(), 1);
});
