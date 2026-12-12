import { describe, expect, it } from 'vitest';
import { checkOrigin } from './origin';

function fakeRequest(headers: Record<string, string>) {
  return { headers: { get: (name: string) => headers[name.toLowerCase()] ?? null } };
}

describe('checkOrigin', () => {
  it('accepts the production vitrine origin', () => {
    expect(checkOrigin(fakeRequest({ origin: 'https://www.monivia.it', host: 'www.monivia.it' }))).toBe(true);
  });

  it('accepts the apex domain', () => {
    expect(checkOrigin(fakeRequest({ origin: 'https://monivia.it', host: 'monivia.it' }))).toBe(true);
  });

  it('accepts a same-host origin even when not allow-listed', () => {
    expect(checkOrigin(fakeRequest({ origin: 'https://preview.monivia.it', host: 'preview.monivia.it' }))).toBe(true);
  });

  it('rejects a foreign origin', () => {
    expect(checkOrigin(fakeRequest({ origin: 'https://evil.example', host: 'www.monivia.it' }))).toBe(false);
  });

  it('rejects a missing origin header', () => {
    expect(checkOrigin(fakeRequest({ host: 'www.monivia.it' }))).toBe(false);
  });

  it('rejects a malformed origin header', () => {
    expect(checkOrigin(fakeRequest({ origin: 'not-a-url', host: 'www.monivia.it' }))).toBe(false);
  });

  it('does not accept an http origin on the production host', () => {
    expect(checkOrigin(fakeRequest({ origin: 'http://www.monivia.it', host: 'www.monivia.it' }))).toBe(false);
  });

  it('accepts http on the local dev server', () => {
    expect(checkOrigin(fakeRequest({ origin: 'http://localhost:3000', host: 'localhost:3000' }))).toBe(true);
  });
});
