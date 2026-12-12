import { describe, expect, it } from 'vitest';
import { isUnknownContentPath } from './content-paths';

describe('isUnknownContentPath', () => {
  it('accepts a known loan slug', () => {
    expect(isUnknownContentPath('/prestiti/personale')).toBe(false);
  });

  it('rejects an unknown loan slug', () => {
    expect(isUnknownContentPath('/prestiti/inesistente')).toBe(true);
  });

  it('rejects an inherited object key as loan slug', () => {
    expect(isUnknownContentPath('/prestiti/toString')).toBe(true);
    expect(isUnknownContentPath('/prestiti/constructor')).toBe(true);
  });

  it('ignores the loan listing path (no slug)', () => {
    expect(isUnknownContentPath('/prestiti')).toBe(false);
  });

  it('ignores deeper loan paths', () => {
    expect(isUnknownContentPath('/prestiti/personale/extra')).toBe(false);
  });

  it('accepts a known article slug', () => {
    expect(isUnknownContentPath('/blog/tan-taeg-cosa-sono')).toBe(false);
  });

  it('rejects an unknown article slug', () => {
    expect(isUnknownContentPath('/blog/inexistant')).toBe(true);
  });

  it('accepts a known category', () => {
    expect(isUnknownContentPath('/blog/categoria/guida')).toBe(false);
  });

  it('accepts a known category regardless of case', () => {
    expect(isUnknownContentPath('/blog/categoria/GUIDA')).toBe(false);
  });

  it('rejects an unknown category', () => {
    expect(isUnknownContentPath('/blog/categoria/prestiti')).toBe(true);
  });

  it('rejects the category path without a category', () => {
    expect(isUnknownContentPath('/blog/categoria')).toBe(true);
  });

  it('ignores static routes', () => {
    expect(isUnknownContentPath('/')).toBe(false);
    expect(isUnknownContentPath('/chi-siamo')).toBe(false);
    expect(isUnknownContentPath('/confronto')).toBe(false);
    expect(isUnknownContentPath('/blog')).toBe(false);
  });

  it('ignores the api namespace', () => {
    expect(isUnknownContentPath('/api/admin/login')).toBe(false);
  });

  it('handles url-encoded segments', () => {
    expect(isUnknownContentPath('/blog/tan%2Dtaeg-cosa-sono')).toBe(false);
    expect(isUnknownContentPath('/blog/%E2%9C%93')).toBe(true);
  });

  it('does not crash on a malformed percent-encoding', () => {
    expect(isUnknownContentPath('/blog/%E0%A4%A')).toBe(true);
  });
});
