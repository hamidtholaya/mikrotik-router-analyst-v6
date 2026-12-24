// Shared widget color themes, chart palettes, and layout/spacing presets
// Used by both AddWidgetModal.jsx and WidgetCard.jsx

export const GRAYSCALE_COLORS = [
  { key: 'zinc', label: 'Titanium Zinc', group: 'neutral', border: '#71717a', bg: 'rgba(113, 113, 122, 0.15)', chartLight: '#52525b', chartDark: '#a1a1aa' },
  { key: 'graphite', label: 'Charcoal Graphite', group: 'neutral', border: '#475569', bg: 'rgba(71, 85, 105, 0.15)', chartLight: '#334155', chartDark: '#94a3b8' },
  { key: 'stone', label: 'Warm Stone', group: 'neutral', border: '#78716c', bg: 'rgba(120, 113, 108, 0.15)', chartLight: '#57534e', chartDark: '#a8a29e' },
  { key: 'steel', label: 'Corporate Steel', group: 'neutral', border: '#64748b', bg: 'rgba(100, 116, 139, 0.15)', chartLight: '#475569', chartDark: '#cbd5e1' }
];

export const CALM_COLORS = [
  { key: 'slate', label: 'Slate Gray', group: 'calm', border: '#64748b', bg: 'rgba(100, 116, 139, 0.15)', chartLight: '#475569', chartDark: '#94a3b8' },
  { key: 'sage', label: 'Sage Green', group: 'calm', border: '#059669', bg: 'rgba(16, 185, 129, 0.15)', chartLight: '#059669', chartDark: '#34d399' },
  { key: 'teal', label: 'Ocean Teal', group: 'calm', border: '#0f766e', bg: 'rgba(20, 184, 166, 0.15)', chartLight: '#0d9488', chartDark: '#2dd4bf' },
  { key: 'indigo', label: 'Muted Indigo', group: 'calm', border: '#4f46e5', bg: 'rgba(99, 102, 241, 0.15)', chartLight: '#4f46e5', chartDark: '#818cf8' },
  { key: 'sand', label: 'Warm Sand', group: 'calm', border: '#b45309', bg: 'rgba(217, 119, 6, 0.15)', chartLight: '#d97706', chartDark: '#fbbf24' },
  { key: 'lavender', label: 'Soft Lavender', group: 'calm', border: '#7c3aed', bg: 'rgba(139, 92, 246, 0.15)', chartLight: '#7c3aed', chartDark: '#a78bfa' },
  { key: 'dusty_rose', label: 'Dusty Rose', group: 'calm', border: '#be123c', bg: 'rgba(244, 63, 94, 0.15)', chartLight: '#e11d48', chartDark: '#fb7185' }
];

export const VIBRANT_COLORS = [
  { key: 'cyan', label: 'Cyan', group: 'vibrant', border: '#06b6d4', bg: 'rgba(6, 182, 212, 0.2)', chartLight: '#0284c7', chartDark: '#06b6d4' },
  { key: 'emerald', label: 'Emerald', group: 'vibrant', border: '#10b981', bg: 'rgba(16, 185, 129, 0.2)', chartLight: '#10b981', chartDark: '#10b981' },
  { key: 'purple', label: 'Purple', group: 'vibrant', border: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.2)', chartLight: '#7c3aed', chartDark: '#8b5cf6' },
  { key: 'amber', label: 'Amber', group: 'vibrant', border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.2)', chartLight: '#f59e0b', chartDark: '#f59e0b' },
  { key: 'rose', label: 'Rose', group: 'vibrant', border: '#f43f5e', bg: 'rgba(244, 63, 94, 0.2)', chartLight: '#e11d48', chartDark: '#f43f5e' },
  { key: 'blue', label: 'Blue', group: 'vibrant', border: '#3b82f6', bg: 'rgba(59, 130, 246, 0.2)', chartLight: '#2563eb', chartDark: '#3b82f6' }
];

export const AVAILABLE_COLORS = [...GRAYSCALE_COLORS, ...CALM_COLORS, ...VIBRANT_COLORS];

export const COLOR_THEMES = {
  // Eye-Comfort & Grayscale Monochrome
  zinc: { text: 'var(--color-zinc-text)', bg: 'var(--color-zinc-bg)', border: 'var(--color-zinc-border)' },
  graphite: { text: 'var(--color-graphite-text)', bg: 'var(--color-graphite-bg)', border: 'var(--color-graphite-border)' },
  stone: { text: 'var(--color-stone-text)', bg: 'var(--color-stone-bg)', border: 'var(--color-stone-border)' },
  steel: { text: 'var(--color-steel-text)', bg: 'var(--color-steel-bg)', border: 'var(--color-steel-border)' },

  // Calm & Muted Color Options
  slate: { text: 'var(--color-slate-text)', bg: 'var(--color-slate-bg)', border: 'var(--color-slate-border)' },
  sage: { text: 'var(--color-sage-text)', bg: 'var(--color-sage-bg)', border: 'var(--color-sage-border)' },
  teal: { text: 'var(--color-teal-text)', bg: 'var(--color-teal-bg)', border: 'var(--color-teal-border)' },
  indigo: { text: 'var(--color-indigo-text)', bg: 'var(--color-indigo-bg)', border: 'var(--color-indigo-border)' },
  sand: { text: 'var(--color-sand-text)', bg: 'var(--color-sand-bg)', border: 'var(--color-sand-border)' },
  lavender: { text: 'var(--color-lavender-text)', bg: 'var(--color-lavender-bg)', border: 'var(--color-lavender-border)' },
  dusty_rose: { text: 'var(--color-dusty-rose-text)', bg: 'var(--color-dusty-rose-bg)', border: 'var(--color-dusty-rose-border)' },

  // Vibrant Color Accents
  cyan: { text: 'var(--accent-cyan)', bg: 'var(--accent-cyan-glow)', border: 'var(--border-active)' },
  emerald: { text: 'var(--accent-emerald)', bg: 'var(--accent-emerald-glow)', border: 'rgba(16, 185, 129, 0.3)' },
  purple: { text: 'var(--accent-purple)', bg: 'rgba(139, 92, 246, 0.12)', border: 'rgba(139, 92, 246, 0.3)' },
  amber: { text: 'var(--accent-amber)', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.3)' },
  rose: { text: 'var(--accent-rose)', bg: 'rgba(244, 63, 94, 0.12)', border: 'rgba(244, 63, 94, 0.3)' },
  blue: { text: '#3b82f6', bg: 'rgba(59, 130, 246, 0.12)', border: 'rgba(59, 130, 246, 0.3)' }
};

export const CHART_PALETTES = {
  vibrant: {
    key: 'vibrant',
    label: 'Vibrant Classic',
    colors: ['#0284c7', '#10b981', '#8b5cf6', '#f59e0b', '#f43f5e', '#3b82f6']
  },
  calm: {
    key: 'calm',
    label: 'Calm Executive',
    colors: ['#0d9488', '#4f46e5', '#059669', '#d97706', '#7c3aed', '#be123c', '#64748b']
  },
  ocean: {
    key: 'ocean',
    label: 'Ocean Cool',
    colors: ['#0284c7', '#06b6d4', '#0d9488', '#2563eb', '#4f46e5', '#10b981']
  },
  sunset: {
    key: 'sunset',
    label: 'Warm Sunset',
    colors: ['#f59e0b', '#ea580c', '#f43f5e', '#db2777', '#8b5cf6', '#d97706']
  },
  monochrome: {
    key: 'monochrome',
    label: 'Neutral Slate',
    colors: ['#334155', '#475569', '#64748b', '#78716c', '#71717a', '#94a3b8']
  }
};

export const CHART_PALETTE_LIST = Object.values(CHART_PALETTES);

export function hexToRgba(hex, alpha = 0.78) {
  if (!hex || typeof hex !== 'string') return `rgba(6, 182, 212, ${alpha})`;
  const cleaned = hex.replace('#', '').trim();
  const full = cleaned.length === 3
    ? cleaned.split('').map(c => c + c).join('')
    : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(6, 182, 212, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getThemeChartHex(colorKey, isLightMode = false, customHex = '') {
  if (colorKey === 'custom' && customHex) {
    return customHex;
  }
  const found = AVAILABLE_COLORS.find(c => c.key === colorKey);
  if (found) {
    return isLightMode ? found.chartLight : found.chartDark;
  }
  return isLightMode ? '#0284c7' : '#06b6d4';
}

// Layout & Spacing Presets
export const ALIGNMENT_OPTIONS = [
  { key: 'left', label: 'Left' },
  { key: 'center', label: 'Center' },
  { key: 'right', label: 'Right' }
];

export const PADDING_PRESETS = [
  { key: 'none', label: 'Minimal', card: '8px 10px', stat: '8px 10px', section: '6px 10px' },
  { key: 'compact', label: 'Compact', card: '12px 14px', stat: '10px 12px', section: '10px 14px' },
  { key: 'normal', label: 'Normal', card: '18px', stat: '14px 16px', section: '14px 18px' },
  { key: 'spacious', label: 'Spacious', card: '24px', stat: '20px 22px', section: '18px 22px' }
];

export const MARGIN_PRESETS = [
  { key: 'tight', label: 'Tight', value: '-8px' },
  { key: 'none', label: 'Default', value: '0px' },
  { key: 'small', label: 'Small', value: '8px' },
  { key: 'medium', label: 'Medium', value: '16px' },
  { key: 'large', label: 'Large', value: '26px' }
];

export const HEIGHT_PRESETS = [
  { key: 'compact', label: 'Compact', chart: '180px', table: '200px' },
  { key: 'standard', label: 'Standard', chart: '230px', table: '280px' },
  { key: 'tall', label: 'Tall', chart: '320px', table: '400px' }
];

export const MOBILE_WIDTH_OPTIONS = [
  { key: 'full', label: 'Full (1/row)' },
  { key: 'half', label: 'Half (2/row)' }
];

export const CARD_STYLE_OPTIONS = [
  { key: 'default', label: 'Default' },
  { key: 'accent', label: 'Accent Border' },
  { key: 'tinted', label: 'Soft Tint' },
  { key: 'flat', label: 'Flat Minimal' }
];

export const RADIUS_PRESETS = [
  { key: 'sm', label: 'Sharp', value: '8px' },
  { key: 'md', label: 'Standard', value: 'var(--radius-lg)' },
  { key: 'lg', label: 'Rounded', value: 'var(--radius-xl)' }
];

export function resolvePadding(presetKey, widgetType) {
  const found = PADDING_PRESETS.find(p => p.key === presetKey) || PADDING_PRESETS[2];
  if (widgetType === 'section_divider') return found.section;
  if (widgetType === 'stat_card') return found.stat;
  return found.card;
}

export function resolveMargin(presetKey, fallback = '0px') {
  if (!presetKey) return fallback;
  const found = MARGIN_PRESETS.find(m => m.key === presetKey);
  return found ? found.value : fallback;
}

export function resolveHeight(presetKey, widgetType) {
  const found = HEIGHT_PRESETS.find(h => h.key === presetKey) || HEIGHT_PRESETS[1];
  return widgetType === 'table' ? found.table : found.chart;
}

export function resolveRadius(presetKey) {
  const found = RADIUS_PRESETS.find(r => r.key === presetKey) || RADIUS_PRESETS[1];
  return found.value;
}
