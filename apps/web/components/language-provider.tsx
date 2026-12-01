'use client';

import {
  createContext,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  applyDocumentLanguage,
  isStoredLanguage,
  readLanguagePreference,
  setLanguagePreference,
  subscribeToLanguagePreference,
} from '@/lib/mindpulse/local-store';
import type { LanguageCode } from '@/lib/mindpulse/tools';

export type LanguagePreferenceValue = readonly [
  LanguageCode,
  (language: LanguageCode) => void,
];

export const LanguagePreferenceContext =
  createContext<LanguagePreferenceValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en');

  useEffect(() => {
    // A localized guide hands its language to the app once, even in a new tab.
    const { hash, pathname, search } = window.location;
    const guideLanguage = hash.startsWith('#lang=') && hash.slice(6);
    if (isStoredLanguage(guideLanguage)) {
      setLanguagePreference(guideLanguage);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Apply the incoming guide language after the server markup hydrates.
      setLanguageState(guideLanguage);
      window.history.replaceState(window.history.state, '', pathname + search);
    } else {
      setLanguageState((current) => readLanguagePreference(current));
    }
    return subscribeToLanguagePreference(setLanguageState);
  }, []);

  const setLanguage = useCallback((next: LanguageCode) => {
    setLanguageState(next);
    setLanguagePreference(next);
  }, []);

  const value = useMemo(
    () => [language, setLanguage] as const,
    [language, setLanguage],
  );

  // The provider owns the whole visible application subtree. Its single state
  // update commits localized copy, metadata, and the skip link before this
  // parent layout effect changes the document's declared language.
  useLayoutEffect(() => {
    applyDocumentLanguage(language);
  }, [language]);

  return (
    <LanguagePreferenceContext.Provider value={value}>
      {children}
    </LanguagePreferenceContext.Provider>
  );
}
