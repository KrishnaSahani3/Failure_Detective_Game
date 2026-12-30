/**
 * Lightweight i18n helper (zero dependencies).
 * Falls back to English automatically if a Hindi key is missing.
 */
import { EN } from './i18n/en.js';
import { HI } from './i18n/hi.js';

const DICTS = { en: EN, hi: HI };
let activeLang = 'en';

export function getLang() {
  return activeLang;
}

export function setLang(lang) {
  activeLang = lang === 'hi' ? 'hi' : 'en';
  document.documentElement.lang = activeLang;
  return activeLang;
}

export function t(key, vars = null, fallback = null) {
  const dict = DICTS[activeLang] || EN;
  let str = dict[key];
  if (str === undefined) str = EN[key];
  if (str === undefined) str = fallback !== null ? fallback : key;
  if (vars && typeof str === 'string') {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}
