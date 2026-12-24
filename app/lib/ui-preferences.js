// Global UI Appearance & Interface Preferences
// Stored in localStorage and applied to document.documentElement via data-* attributes & CSS vars

export const UI_PREFS_STORAGE_KEY = 'mikrotik_ui_preferences_v1';
export const UI_PREFS_EVENT = 'mikrotik:ui-prefs-changed';

export const DEFAULT_UI_PREFS = {
  fontFamily: 'cairo',            // 'cairo' | 'ibm' | 'tajawal' | 'outfit'
  density: 'compact',             // 'compact' | 'standard' | 'comfortable'
  fontScale: '100',               // '90' | '100' | '110'
  appDir: 'ltr',                  // 'ltr' | 'rtl'
  bottomNavStyle: 'compact',      // 'compact' | 'standard' | 'icons_only'
  dashboardHeaderMode: 'compact'  // 'compact' | 'full'
};

export const FONT_OPTIONS = [
  { key: 'cairo', label: 'Cairo (Arabic)', sample: 'التقرير اليومي • 15,500' },
  { key: 'ibm', label: 'IBM Plex Arabic', sample: 'التقرير اليومي • 15,500' },
  { key: 'tajawal', label: 'Tajawal', sample: 'التقرير اليومي • 15,500' },
  { key: 'outfit', label: 'Outfit (Latin)', sample: 'Router Stats • 15,500' }
];

export const DENSITY_OPTIONS = [
  { key: 'compact', label: 'Compact', desc: 'More data on screen' },
  { key: 'standard', label: 'Standard', desc: 'Balanced spacing' },
  { key: 'comfortable', label: 'Comfortable', desc: 'Airy & spacious' }
];

export const SCALE_OPTIONS = [
  { key: '90', label: '90% Small' },
  { key: '100', label: '100% Default' },
  { key: '110', label: '110% Large' }
];

export const DIRECTION_OPTIONS = [
  { key: 'ltr', label: 'LTR (English)' },
  { key: 'rtl', label: 'RTL (العربية)' }
];

export const BOTTOM_NAV_OPTIONS = [
  { key: 'compact', label: 'Compact Bar' },
  { key: 'standard', label: 'Standard Bar' },
  { key: 'icons_only', label: 'Icons Only' }
];

export const HEADER_MODE_OPTIONS = [
  { key: 'compact', label: 'Compact Toolbar' },
  { key: 'full', label: 'Full Info Card' }
];

export function loadUiPreferences() {
  if (typeof window === 'undefined') return { ...DEFAULT_UI_PREFS };
  try {
    const raw = localStorage.getItem(UI_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_UI_PREFS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_UI_PREFS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch (e) {
    return { ...DEFAULT_UI_PREFS };
  }
}

export function applyUiPreferences(prefsInput) {
  if (typeof document === 'undefined') return;
  const prefs = { ...DEFAULT_UI_PREFS, ...(prefsInput || {}) };
  const root = document.documentElement;

  root.setAttribute('data-font', prefs.fontFamily || 'cairo');
  root.setAttribute('data-density', prefs.density || 'compact');
  root.setAttribute('data-nav-style', prefs.bottomNavStyle || 'compact');
  root.setAttribute('dir', prefs.appDir === 'rtl' ? 'rtl' : 'ltr');

  const scalePct = prefs.fontScale === '90' ? '92%' : prefs.fontScale === '110' ? '108%' : '100%';
  root.style.fontSize = scalePct;
}

export function saveUiPreferences(partialPrefs) {
  const next = { ...loadUiPreferences(), ...(partialPrefs || {}) };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
    applyUiPreferences(next);
    window.dispatchEvent(new CustomEvent(UI_PREFS_EVENT, { detail: next }));
  }
  return next;
}

export function subscribeUiPreferences(callback) {
  if (typeof window === 'undefined') return () => {};
  const handler = (e) => callback(e.detail || loadUiPreferences());
  window.addEventListener(UI_PREFS_EVENT, handler);
  return () => window.removeEventListener(UI_PREFS_EVENT, handler);
}

export function getResolvedCanvasFontFamily() {
  if (typeof window === 'undefined') return 'Cairo, Outfit, sans-serif';
  const computed = getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim();
  return computed || 'Cairo, Outfit, sans-serif';
}
