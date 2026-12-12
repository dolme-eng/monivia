// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import middleware from './middleware';

function req(pathname: string) {
  return new NextRequest(new URL(pathname, 'https://www.monivia.it'));
}

describe('middleware', () => {
  it('rewrites an unknown loan slug to the 404 route with a 404 status', async () => {
    const res = await middleware(req('/prestiti/inesistente'));
    expect(res.status).toBe(404);
    expect(res.headers.get('x-middleware-rewrite')).toContain('/404');
  });

  it('rewrites an unknown article slug to the 404 route with a 404 status', async () => {
    const res = await middleware(req('/blog/inexistant'));
    expect(res.status).toBe(404);
    expect(res.headers.get('x-middleware-rewrite')).toContain('/404');
  });

  it('rewrites an unknown category to the 404 route with a 404 status', async () => {
    const res = await middleware(req('/blog/categoria/prestiti'));
    expect(res.status).toBe(404);
    expect(res.headers.get('x-middleware-rewrite')).toContain('/404');
  });

  it('lets a known loan slug through', async () => {
    const res = await middleware(req('/prestiti/personale'));
    expect(res.headers.get('x-middleware-rewrite')).toBeNull();
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('lets a known article slug through', async () => {
    const res = await middleware(req('/blog/tan-taeg-cosa-sono'));
    expect(res.headers.get('x-middleware-rewrite')).toBeNull();
  });

  it('lets a known category through', async () => {
    const res = await middleware(req('/blog/categoria/guida'));
    expect(res.headers.get('x-middleware-rewrite')).toBeNull();
  });

  it('keeps the CSP header on the 404 rewrite', async () => {
    const res = await middleware(req('/prestiti/inesistente'));
    expect(res.headers.get('content-security-policy')).toContain('script-src');
  });

  it('keeps the CSP header on a normal page', async () => {
    const res = await middleware(req('/chi-siamo'));
    expect(res.headers.get('content-security-policy')).toContain('script-src');
  });

  it('propagates the nonce to the request headers', async () => {
    const res = await middleware(req('/prestiti/personale'));
    expect(res.headers.get('x-middleware-request-x-nonce')).toBeTruthy();
  });
});
