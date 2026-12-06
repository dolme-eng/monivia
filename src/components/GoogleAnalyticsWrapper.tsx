'use client';

import { useSyncExternalStore } from 'react';
import { GoogleAnalytics } from '@next/third-parties/google';

function subscribeToConsent(onStoreChange: () => void) {
  window.addEventListener('monivia:cookie-consent', onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    window.removeEventListener('monivia:cookie-consent', onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function getConsentSnapshot() {
  return localStorage.getItem('monivia_cookie_consent') === 'accepted';
}

export default function GoogleAnalyticsWrapper({ gaId, nonce }: { gaId: string; nonce?: string }) {
  const hasConsent = useSyncExternalStore(subscribeToConsent, getConsentSnapshot, () => false);

  if (!hasConsent || !gaId) return null;

  return <GoogleAnalytics gaId={gaId} nonce={nonce} />;
}
