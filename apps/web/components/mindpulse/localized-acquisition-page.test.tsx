// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SUPPORTED_MARKETING_LOCALES } from '@/lib/seo';
import { LocalizedAcquisitionPage } from './localized-acquisition-page';
import { LanguageProvider } from '../language-provider';
import { LocalizedSkipLink } from '../localized-skip-link';
import {
  readLanguagePreference,
  setLanguagePreference,
} from '@/lib/mindpulse/local-store';

afterEach(cleanup);

it('keeps the guide language in memory when storage is unavailable', () => {
  localStorage.clear();
  window.history.replaceState(null, '', '/planner#lang=kk');
  const setItem = vi
    .spyOn(Storage.prototype, 'setItem')
    .mockImplementation(() => {
      throw new DOMException('Storage unavailable', 'SecurityError');
    });
  try {
    render(
      <StrictMode>
        <LanguageProvider>
          <LocalizedSkipLink />
        </LanguageProvider>
      </StrictMode>,
    );
    expect(document.documentElement.lang).toBe('kk');
    expect(window.location.hash).toBe('');
    act(() => setLanguagePreference('es'));
    expect(document.documentElement.lang).toBe('es');
  } finally {
    setItem.mockRestore();
  }
});

describe.each(SUPPORTED_MARKETING_LOCALES)('%s guide navigation', (locale) => {
  it.each([
    ['catch-up-on-schoolwork', '/recovery'],
    ['ai-study-planner', '/planner'],
  ] as const)('links to the worked example and tool on %s', (page, tool) => {
    const { container } = render(
      <LocalizedAcquisitionPage locale={locale} page={page} />,
    );
    const nav = container.querySelector('article > header nav')!;
    for (const link of nav.querySelectorAll('a[href^="#"]')) {
      expect(
        container
          .querySelector(link.getAttribute('href')!)
          ?.getAttribute('tabindex'),
      ).toBe('-1');
    }
    expect(nav.querySelector('a[href="#example"]')).toBeTruthy();
    const href = nav.querySelector(`a[href^="${tool}#"]`)?.getAttribute('href');
    expect(href).toBe(`${tool}#lang=${locale}`);
    expect(container.querySelector('article > section > h2')?.id).toBe(
      'example',
    );
    expect(Boolean(nav.querySelector('a[href="#teacher-message"]'))).toBe(
      page === 'catch-up-on-schoolwork',
    );
    cleanup();
    localStorage.clear();
    window.history.replaceState(null, '', href!);
    const app = render(
      <LanguageProvider>
        <LocalizedSkipLink />
      </LanguageProvider>,
    );
    expect(app.container.querySelector('a')?.lang).toBe(locale);
    expect(readLanguagePreference()).toBe(locale);
    expect(window.location.hash).toBe('');
    const nextLocale = locale === 'ru' ? 'en' : 'ru';
    act(() => setLanguagePreference(nextLocale));
    expect(app.container.querySelector('a')?.lang).toBe(nextLocale);
    app.unmount();
    render(
      <LanguageProvider>
        <LocalizedSkipLink />
      </LanguageProvider>,
    );
    expect(document.documentElement.lang).toBe(nextLocale);
  });
});
