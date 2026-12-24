'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { 
  X, 
  Edit3,
  RefreshCw, 
  Table as TableIcon, 
  BarChart3, 
  PieChart, 
  Activity, 
  AlertCircle, 
  Loader2,
  Database,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  ArrowRightLeft,
  Trash2,
  Copy,
  Bookmark,
  Users,
  Wifi,
  Download,
  Upload,
  DollarSign,
  CreditCard,
  ShieldCheck,
  HardDrive,
  Cpu,
  Clock,
  Radio,
  Layers,
  Zap
} from 'lucide-react';
import { apiFetch } from '../../lib/apiClient';
import { runDashboardQuery } from '../../lib/query-queue';
import { getResolvedCanvasFontFamily, subscribeUiPreferences } from '../../lib/ui-preferences';
import {
  COLOR_THEMES,
  CHART_PALETTES,
  hexToRgba,
  getThemeChartHex,
  resolvePadding,
  resolveMargin,
  resolveHeight,
  resolveRadius
} from '../../lib/widget-styles';

const ICON_MAP = {
  Activity,
  Users,
  Wifi,
  Download,
  Upload,
  DollarSign,
  CreditCard,
  ShieldCheck,
  HardDrive,
  Cpu,
  Clock,
  Radio,
  Layers,
  Zap,
  BarChart3,
  Database,
  Bookmark
};
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

// Register Chart.js modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const FONT_SIZE_MAP = {
  compact: '1.5rem',
  standard: '2.2rem',
  large: '2.75rem',
  hero: '3.3rem'
};

export default function WidgetCard({ 
  item, 
  isFirst, 
  isLast, 
  onMoveLeft, 
  onMoveRight, 
  onEditClick, 
  onDeleteClick,
  onDuplicateClick,
  dashboards = [],
  onMoveClick
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(item.type !== 'section_divider');
  const [error, setError] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [canvasFont, setCanvasFont] = useState('Cairo, Outfit, sans-serif');
  const menuButtonRef = useRef(null);

  const handleToggleMenu = (e) => {
    e.stopPropagation();
    if (!showMenu && menuButtonRef.current) {
      const rect = menuButtonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      // If less than 240px below and enough space above, open upwards
      setOpenUpwards(spaceBelow < 240 && rect.top > 200);
    }
    setShowMenu(prev => !prev);
  };

  useEffect(() => {
    const updateTheme = () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      setIsLightMode(currentTheme === 'light');
    };
    const updateFont = () => {
      setCanvasFont(getResolvedCanvasFontFamily());
    };
    updateTheme();
    updateFont();

    const observer = new MutationObserver(() => {
      updateTheme();
      updateFont();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-font'] });
    const unsub = subscribeUiPreferences(() => updateFont());
    return () => {
      observer.disconnect();
      unsub();
    };
  }, []);

  useEffect(() => {
    if (item.type === 'section_divider') {
      setLoading(false);
      return;
    }
    fetchQueryResult(false);
  }, [item.sql, item.dbPath, item.type]);

  const fetchQueryResult = async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await runDashboardQuery(
        item.sql,
        item.dbPath || 'data/userman_active.db',
        { forceRefresh }
      );

      if (result && result.success) {
        setData(result);
      } else {
        setError(result?.error || 'Failed to execute query');
      }
    } catch (err) {
      setError('Failed to reach backend query server.');
    } finally {
      setLoading(false);
    }
  };

  // Memoized Chart.js multi-series dataset
  const memoChartData = useMemo(() => {
    if (item.type !== 'chart' || !data || !data.rows || data.rows.length === 0 || !data.columns || data.columns.length === 0) {
      return { labels: [], datasets: [] };
    }

    const rows = data.rows;
    const columns = data.columns;
    const chartType = item.chartType || 'bar';

    // Determine X-axis label column
    const labelKey = (item.xAxisCol && columns.includes(item.xAxisCol))
      ? item.xAxisCol
      : columns[0];

    const labels = rows.map(r => String(r[labelKey] ?? ''));

    // Determine Y-axis data series columns
    let seriesCols = [];
    if (Array.isArray(item.yAxisCols) && item.yAxisCols.length > 0) {
      seriesCols = item.yAxisCols.filter(c => columns.includes(c) && c !== labelKey);
    }
    if (seriesCols.length === 0) {
      seriesCols = columns.filter(c => c !== labelKey);
    }
    if (seriesCols.length === 0) {
      seriesCols = [columns[0]];
    }

    const paletteKey = item.chartPalette || 'vibrant';
    const paletteHexes = (CHART_PALETTES[paletteKey] || CHART_PALETTES.vibrant).colors;
    const hasCustomPrimary = !!(item.chartColor && (item.chartColor !== 'cyan' || item.customColor));
    const primaryHex = getThemeChartHex(item.chartColor || 'cyan', isLightMode, item.customColor);

    const effectivePalette = hasCustomPrimary
      ? [primaryHex, ...paletteHexes.filter(c => c.toLowerCase() !== primaryHex.toLowerCase())]
      : paletteHexes.map((hex, i) => (i === 0 && paletteKey === 'vibrant' ? (isLightMode ? '#0284c7' : '#06b6d4') : hex));

    const fillAlpha = isLightMode ? 0.8 : 0.76;

    const datasets = seriesCols.map((colName, idx) => {
      const values = rows.map(r => Number(r[colName]) || 0);
      const isLine = chartType === 'line';
      const isCircular = chartType === 'pie' || chartType === 'doughnut';
      const isMultiColorBars = (!chartType || chartType === 'bar') && seriesCols.length === 1 && item.barColorMode === 'multi';
      const seriesHex = effectivePalette[idx % effectivePalette.length];

      let backgroundColor;
      let borderColor;

      if (isCircular || isMultiColorBars) {
        const barColors = rows.map((_, rIdx) => paletteHexes[rIdx % paletteHexes.length]);
        backgroundColor = barColors.map(c => hexToRgba(c, fillAlpha));
        borderColor = barColors;
      } else if (isLine) {
        backgroundColor = hexToRgba(seriesHex, 0.14);
        borderColor = seriesHex;
      } else {
        backgroundColor = hexToRgba(seriesHex, fillAlpha);
        borderColor = seriesHex;
      }

      const dataset = {
        label: colName,
        data: values,
        backgroundColor,
        borderColor,
        borderWidth: isLine ? 2.5 : 2,
        borderRadius: isLine || isCircular ? 0 : 6,
        fill: isLine,
        tension: isLine ? 0.35 : 0, // Smooth curves instead of sharp angles
        pointRadius: isLine ? 0 : 3, // Sleek Sparkline: no fat/wide dots crowding the mobile line!
        pointHoverRadius: 6,
        pointHitRadius: isLine ? 25 : 10,
        pointBackgroundColor: seriesHex,
        pointBorderColor: isLightMode ? '#ffffff' : '#0f172a',
        pointBorderWidth: 2
      };

      if (item.dualAxis && seriesCols.length > 1) {
        dataset.yAxisID = idx === 0 ? 'y' : 'y1';
      }

      return dataset;
    });

    return { labels, datasets };
  }, [
    data,
    item.type,
    item.chartType,
    item.xAxisCol,
    item.yAxisCols,
    item.chartPalette,
    item.chartColor,
    item.customColor,
    item.barColorMode,
    item.dualAxis,
    isLightMode
  ]);

  const isStacked = item.chartMode === 'stacked';
  const hasDualAxis = item.dualAxis && item.type === 'chart';

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { 
          color: isLightMode ? '#334155' : '#cbd5e1', 
          font: { family: canvasFont, size: 11, weight: '600' },
          boxWidth: 10,
          padding: 8
        }
      },
      tooltip: {
        backgroundColor: isLightMode ? 'rgba(255, 255, 255, 0.98)' : 'rgba(15, 23, 42, 0.95)',
        titleColor: isLightMode ? '#0f172a' : '#f8fafc',
        bodyColor: isLightMode ? '#334155' : '#cbd5e1',
        borderColor: isLightMode ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        padding: 8,
        cornerRadius: 8,
        displayColors: true,
        titleFont: { family: canvasFont, weight: '700' },
        bodyFont: { family: canvasFont }
      }
    },
    scales: item.chartType === 'pie' || item.chartType === 'doughnut' ? {} : {
      x: { 
        stacked: isStacked,
        ticks: { 
          color: isLightMode ? '#475569' : '#94a3b8',
          autoSkip: true,
          maxTicksLimit: 5,
          maxRotation: 0,
          font: { family: canvasFont, size: 10 }
        }, 
        grid: { color: isLightMode ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.05)', drawBorder: false } 
      },
      y: { 
        type: 'linear',
        display: true,
        position: 'left',
        stacked: isStacked,
        ticks: { 
          color: isLightMode ? '#475569' : '#94a3b8',
          maxTicksLimit: 5,
          font: { family: canvasFont, size: 10 }
        }, 
        grid: { color: isLightMode ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.05)', drawBorder: false } 
      },
      ...(hasDualAxis ? {
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          ticks: { 
            color: isLightMode ? '#7c3aed' : '#a78bfa',
            maxTicksLimit: 5,
            font: { family: canvasFont, size: 10 }
          },
          grid: { drawOnChartArea: false }
        }
      } : {})
    }
  }), [isLightMode, canvasFont, item.chartType, isStacked, hasDualAxis]);

  const CardIcon = (item.icon && ICON_MAP[item.icon]) ? ICON_MAP[item.icon] : Activity;
  const theme = COLOR_THEMES[item.color] || COLOR_THEMES.cyan;
  const chartAccentHex = getThemeChartHex(item.chartColor || 'cyan', isLightMode, item.customColor);
  const align = item.align || 'left';
  const alignJustify = align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start';
  const resolvedPadding = resolvePadding(item.padding || 'normal', item.type);
  const resolvedRadius = resolveRadius(item.borderRadius || 'md');
  const showHeader = item.showHeader !== false;
  const cardStyleMode = item.cardStyle || 'default';

  const renderActionDropdown = (typeLabel = 'Widget') => (
    <div style={{ position: 'relative', zIndex: showMenu ? 110 : 'auto' }}>
      <button
        ref={menuButtonRef}
        onClick={handleToggleMenu}
        style={{
          background: showMenu ? 'var(--bg-secondary)' : 'rgba(125,125,125,0.08)',
          border: '1px solid',
          borderColor: showMenu ? 'var(--border-active)' : 'transparent',
          color: showMenu ? 'var(--text-main)' : 'var(--text-dim)',
          cursor: 'pointer',
          padding: '5px 7px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.15s ease'
        }}
        title={`${typeLabel} actions`}
      >
        <MoreVertical style={{ width: '15px', height: '15px' }} />
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          <div 
            style={{ position: 'fixed', inset: 0, zIndex: 999 }} 
            onClick={() => setShowMenu(false)} 
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              ...(openUpwards ? { bottom: 'calc(100% + 6px)' } : { top: 'calc(100% + 6px)' }),
              zIndex: 1000,
              minWidth: '190px',
              maxWidth: '90vw',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-active)',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 16px 45px rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              padding: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              maxHeight: 'min(320px, 80vh)',
              overflowY: 'auto'
            }}
          >
            {/* Edit Widget */}
            <button
              onClick={() => {
                setShowMenu(false);
                if (onEditClick) onEditClick(item);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 10px',
                width: '100%',
                border: 'none',
                background: 'transparent',
                color: 'var(--text-main)',
                fontSize: '0.84rem',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <Edit3 style={{ width: '14px', height: '14px', color: 'var(--accent-purple)' }} />
              Edit {typeLabel}
            </button>

            {/* Duplicate Widget */}
            <button
              onClick={() => {
                setShowMenu(false);
                if (onDuplicateClick) onDuplicateClick(item);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 10px',
                width: '100%',
                border: 'none',
                background: 'transparent',
                color: 'var(--text-main)',
                fontSize: '0.84rem',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <Copy style={{ width: '14px', height: '14px', color: 'var(--accent-emerald)' }} />
              Duplicate {typeLabel}
            </button>

            {/* Move to Dashboard (Only if more than 1 dashboard) */}
            {dashboards && dashboards.length > 1 && (
              <button
                onClick={() => {
                  setShowMenu(false);
                  if (onMoveClick) onMoveClick(item);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 10px',
                  width: '100%',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--text-main)',
                  fontSize: '0.84rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <ArrowRightLeft style={{ width: '14px', height: '14px', color: 'var(--accent-cyan)' }} />
                Move to Dashboard
              </button>
            )}

            <div style={{ height: '1px', background: 'var(--border-color)', margin: '2px 0' }} />

            {/* Delete Widget */}
            <button
              onClick={() => {
                setShowMenu(false);
                if (onDeleteClick) onDeleteClick(item);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 10px',
                width: '100%',
                border: 'none',
                background: 'rgba(244, 63, 94, 0.08)',
                color: 'var(--accent-rose)',
                fontSize: '0.84rem',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left',
                fontWeight: '600'
              }}
            >
              <Trash2 style={{ width: '14px', height: '14px', color: 'var(--accent-rose)' }} />
              Delete {typeLabel}
            </button>
          </div>
        </>
      )}
    </div>
  );

  // SECTION DIVIDER VIEW
  if (item.type === 'section_divider') {
    const sectionStyle = item.sectionStyle || 'line';
    const secMarginTop = resolveMargin(item.marginTop, '14px');
    const secMarginBottom = resolveMargin(item.marginBottom, '6px');

    return (
      <div 
        className="widget-slot widget-divider"
        style={{
          marginTop: secMarginTop,
          marginBottom: secMarginBottom,
          position: 'relative',
          width: '100%',
          zIndex: showMenu ? 100 : 1
        }}
      >
        {sectionStyle === 'banner' && (
          <div 
            className="glass-panel" 
            style={{
              padding: resolvedPadding,
              borderRadius: resolvedRadius,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: cardStyleMode === 'flat' ? 'transparent' : theme.bg,
              border: cardStyleMode === 'flat' ? '1px solid transparent' : `1px solid ${theme.border}`,
              boxShadow: cardStyleMode === 'flat' ? 'none' : undefined,
              gap: '12px'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: alignJustify,
              gap: '12px',
              minWidth: 0,
              flex: 1,
              textAlign: align
            }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: `1px solid ${theme.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: theme.text,
                flexShrink: 0
              }}>
                <CardIcon style={{ width: '18px', height: '18px' }} />
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: '1.08rem', fontWeight: '800', color: theme.text, letterSpacing: '-0.02em', margin: 0 }}>
                  {item.name}
                </h3>
                {item.subtitle && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                    {item.subtitle}
                  </p>
                )}
              </div>
            </div>
            {renderActionDropdown('Section')}
          </div>
        )}

        {sectionStyle === 'minimal' && (
          <div 
            style={{
              padding: resolvedPadding,
              borderLeft: align === 'left' ? `4px solid ${theme.text}` : 'none',
              borderRight: align === 'right' ? `4px solid ${theme.text}` : 'none',
              borderBottom: align === 'center' ? `2px solid ${theme.border}` : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              background: 'transparent'
            }}
          >
            <div style={{ minWidth: 0, flex: 1, textAlign: align }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: alignJustify, gap: '8px' }}>
                <CardIcon style={{ width: '18px', height: '18px', color: theme.text, flexShrink: 0 }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
                  {item.name}
                </h3>
              </div>
              {item.subtitle && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                  {item.subtitle}
                </p>
              )}
            </div>
            {renderActionDropdown('Section')}
          </div>
        )}

        {(sectionStyle === 'line' || (sectionStyle !== 'banner' && sectionStyle !== 'minimal')) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
            {(align === 'center' || align === 'right') && (
              <div style={{ flex: 1, height: '1px', background: 'var(--border-color)', opacity: 0.8 }} />
            )}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '24px',
              background: theme.bg,
              border: `1px solid ${theme.border}`,
              flexShrink: 0,
              maxWidth: 'calc(100% - 60px)'
            }}>
              <CardIcon style={{ width: '16px', height: '16px', color: theme.text, flexShrink: 0 }} />
              <span style={{ fontWeight: '700', fontSize: '0.94rem', color: theme.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.name}
              </span>
              {item.subtitle && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: '400', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  • {item.subtitle}
                </span>
              )}
            </div>
            {(align === 'left' || align === 'center') && (
              <div style={{ flex: 1, height: '1px', background: 'var(--border-color)', opacity: 0.8 }} />
            )}
            {renderActionDropdown('Section')}
          </div>
        )}
      </div>
    );
  }

  // Resolve card style accent colors (charts use chartAccentHex, stat cards use theme)
  const accentBorder = item.type === 'chart'
    ? hexToRgba(chartAccentHex, 0.45)
    : theme.border;
  const accentBg = item.type === 'chart'
    ? hexToRgba(chartAccentHex, isLightMode ? 0.06 : 0.09)
    : theme.bg;

  const extraCardStyle = cardStyleMode === 'accent'
    ? { border: `1.5px solid ${accentBorder}` }
    : cardStyleMode === 'tinted'
      ? { background: accentBg, border: `1px solid ${accentBorder}` }
      : cardStyleMode === 'flat'
        ? { background: 'var(--bg-card)', border: '1px solid transparent', boxShadow: 'none' }
        : {};

  const widgetMarginTop = resolveMargin(item.marginTop, '0px');
  const widgetMarginBottom = resolveMargin(item.marginBottom, '0px');

  const sizeClass = item.size === 'full' ? 'widget-size-full' : item.size === 'third' ? 'widget-size-third' : 'widget-size-half';

  return (
    <div 
      className={`glass-panel widget-slot ${sizeClass} ${item.type === 'stat_card' ? 'stat-card-widget' : ''} ${item.mobileSize === 'half' ? 'widget-mobile-half' : ''}`} 
      style={{
        ...extraCardStyle,
        borderRadius: resolvedRadius,
        padding: resolvedPadding,
        marginTop: widgetMarginTop,
        marginBottom: widgetMarginBottom,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        position: 'relative',
        minWidth: 0,
        maxWidth: '100%',
        zIndex: showMenu ? 100 : 1
      }}
    >
      
      {/* Widget Header (or floating quick menu when header is hidden) */}
      {showHeader ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: alignJustify, gap: '7px', minWidth: 0, flex: 1 }}>
            {item.type === 'stat_card' && <CardIcon style={{ width: '17px', height: '17px', color: theme.text, flexShrink: 0 }} />}
            {item.type === 'table' && <TableIcon style={{ width: '17px', height: '17px', color: 'var(--accent-purple)', flexShrink: 0 }} />}
            {item.type === 'chart' && <BarChart3 style={{ width: '17px', height: '17px', color: chartAccentHex, flexShrink: 0 }} />}
            
            <div style={{ minWidth: 0, overflow: 'hidden', textAlign: align }}>
              <h3 style={{ fontSize: '0.94rem', fontWeight: '700', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</h3>
              {item.dbPath && item.dbPath !== 'data/userman_active.db' && (
                <div style={{ fontSize: '0.68rem', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', justifyContent: alignJustify, gap: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  <Database style={{ width: '10px', height: '10px', flexShrink: 0 }} />
                  {item.dbPath.split('\\').pop().split('/').pop()}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
            {/* Refresh Button (bypasses cache) */}
            <button 
              onClick={() => fetchQueryResult(true)} 
              style={{ 
                background: 'transparent', 
                border: 'none', 
                color: 'var(--text-dim)', 
                cursor: 'pointer', 
                padding: '5px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Refresh query data"
            >
              <RefreshCw style={{ width: '14px', height: '14px', animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            </button>

            {renderActionDropdown('Widget')}
          </div>
        </div>
      ) : (
        <div style={{ position: 'absolute', top: '8px', right: '8px', zIndex: showMenu ? 110 : 10, display: 'flex', alignItems: 'center', gap: '2px' }}>
          {renderActionDropdown('Widget')}
        </div>
      )}

      {/* Widget Content Body */}
      {loading && (
        <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
          <Loader2 style={{ width: '20px', height: '20px', animation: 'spin 1s linear infinite', margin: '0 auto 8px auto', color: 'var(--accent-cyan)' }} />
          Executing query...
        </div>
      )}

      {!loading && error && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.1)',
          border: '1px solid rgba(244, 63, 94, 0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '14px',
          color: 'var(--accent-rose)',
          fontSize: '0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <div>{error}</div>
          </div>
          {error.includes('does not exist') && (
            <button
              onClick={async () => {
                setLoading(true);
                try {
                  const res = await apiFetch('/api/userman/sync', { method: 'POST' });
                  const d = await res.json();
                  if (d.success) {
                    fetchQueryResult();
                  } else {
                    setError(d.error || 'Failed to download sqldb from router.');
                  }
                } catch (e) {
                  setError('Network sync error: ' + (e.message || e.toString()));
                } finally {
                  setLoading(false);
                }
              }}
              className="btn btn-primary"
              style={{
                alignSelf: 'flex-start',
                fontSize: '0.78rem',
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <RefreshCw style={{ width: '13px', height: '13px' }} />
              Download & Sync Database Now
            </button>
          )}
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* STAT CARD VIEW */}
          {item.type === 'stat_card' && (() => {
            const rawVal = data.rows && data.rows.length > 0 
              ? (Object.values(data.rows[0])[0] ?? '0') 
              : '0';

            return (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                position: 'relative',
                textAlign: align,
                paddingRight: !showHeader ? '28px' : undefined
              }}>
                <div style={{
                  fontSize: FONT_SIZE_MAP[item.fontSize] || '2.2rem',
                  fontWeight: '800',
                  color: theme.text,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.15,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {item.prefix || ''}{rawVal}{item.suffix ? ` ${item.suffix}` : ''}
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'space-between',
                  flexWrap: 'wrap',
                  gap: '6px'
                }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.subtitle || `Result from ${data.rowCount} ${data.rowCount === 1 ? 'row' : 'rows'}`}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    <Database style={{ width: '10px', height: '10px', color: 'var(--accent-cyan)' }} />
                    {data.rowCount} r
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TABLE VIEW */}
          {item.type === 'table' && (
            <div style={{ overflowX: 'auto', maxHeight: resolveHeight(item.chartHeight, 'table') }}>
              {data.rows && data.rows.length > 0 ? (
                <table className="data-table" style={{ textAlign: align }}>
                  <thead>
                    <tr>
                      {data.columns.map((col, i) => (
                        <th key={i} style={{ textAlign: align }}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {data.columns.map((col, cIdx) => (
                          <td key={cIdx} style={{ textAlign: align }}>
                            {String(row[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ padding: '16px', color: 'var(--text-dim)', textAlign: 'center', fontSize: '0.85rem' }}>
                  No rows returned by query.
                </div>
              )}
            </div>
          )}

          {/* CHART VIEW */}
          {item.type === 'chart' && (
            <div style={{ height: resolveHeight(item.chartHeight, 'chart'), position: 'relative' }}>
              {item.chartType === 'line' && <Line data={memoChartData} options={chartOptions} />}
              {item.chartType === 'pie' && <Pie data={memoChartData} options={chartOptions} />}
              {item.chartType === 'doughnut' && <Doughnut data={memoChartData} options={chartOptions} />}
              {(!item.chartType || item.chartType === 'bar') && <Bar data={memoChartData} options={chartOptions} />}
            </div>
          )}
        </>
      )}

    </div>
  );
}
