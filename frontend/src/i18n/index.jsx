import React, { createContext, useContext, useEffect, useState } from 'react';
import fr from './fr.json';
import en from './en.json';
import es from './es.json';

const translations = { fr, en, es };
const SUPPORTED = ['fr', 'en', 'es'];
const STORAGE_KEY = 'tp-locale-v2';

// La langue par défaut est le français. La détection automatique de la langue
// du navigateur a été supprimée : un testeur français avec un navigateur en
// anglais voit désormais l'interface en français. Le choix explicite via le
// sélecteur est mémorisé sous tp-locale-v2 (les anciennes valeurs auto-
// détectées sous tp-locale sont ignorées).
const I18nContext = createContext();

export const useI18n = () => useContext(I18nContext);

export const I18nProvider = ({ children }) => {
  const [locale, setLocale] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED.includes(stored)) return stored;
    return 'fr';
  });

  // Renseigne <html lang> au démarrage (avant le premier rendu complet).
  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
  }, [locale]);

  // Synchronisation depuis le sélecteur de langue (event tp-locale-change).
  useEffect(() => {
    const handler = (e) => {
      const newLoc = e.detail?.locale;
      if (newLoc && SUPPORTED.includes(newLoc)) {
        setLocale(newLoc);
      }
    };
    window.addEventListener('tp-locale-change', handler);
    return () => window.removeEventListener('tp-locale-change', handler);
  }, []);

  const t = (key, fallback) => {
    const keys = key.split('.');
    let value = translations[locale] || translations.fr;
    for (const k of keys) {
      value = value?.[k];
    }
    return value || fallback || key;
  };

  const changeLocale = (newLocale) => {
    if (!SUPPORTED.includes(newLocale)) return;
    setLocale(newLocale);
    localStorage.setItem(STORAGE_KEY, newLocale);
    document.documentElement.setAttribute('lang', newLocale);
  };

  return (
    <I18nContext.Provider
      value={{
        locale,
        lang: locale,
        t,
        changeLocale,
        setLang: changeLocale,
        locales: SUPPORTED,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};
