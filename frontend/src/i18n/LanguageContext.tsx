import React, { createContext, useContext, useState } from 'react';
import type { LanguageCode } from '../types';
import {
  t as translateKey,
  tCrop as translateCrop,
  tCropCategory as translateCropCategory,
  tSeason as translateSeason,
  tInsightCategory as translateInsightCategory,
} from './translations';

const STORAGE_KEY = 'krishidrishti_lang';
const VALID_LANGS: LanguageCode[] = ['en', 'hi', 'kn', 'te', 'ta', 'mr'];

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved && VALID_LANGS.includes(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  tCrop: (cropName: string) => string;
  tCropCategory: (category: string) => string;
  tSeason: (season: string) => string;
  tInsightCategory: (category: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(getInitialLanguage);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  };

  const value: LanguageContextValue = {
    language,
    setLanguage,
    t: (key: string, vars?: Record<string, string | number>) => {
      let str = translateKey(language, key);
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        });
      }
      return str;
    },
    tCrop: (cropName: string) => translateCrop(language, cropName),
    tCropCategory: (category: string) => translateCropCategory(language, category),
    tSeason: (season: string) => translateSeason(language, season),
    tInsightCategory: (cat: string) => translateInsightCategory(language, cat),
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
