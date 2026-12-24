'use client';

import { useState, useEffect } from 'react';
import { 
  X, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  BarChart3, 
  Activity, 
  Plus, 
  Edit3, 
  Database,
  Layers,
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
  Zap,
  Sparkles,
  Bookmark,
  ChevronDown,
  Palette,
  Sliders,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Code2,
  Eye,
  EyeOff
} from 'lucide-react';
import { apiFetch } from '../../lib/apiClient';
import {
  GRAYSCALE_COLORS,
  CALM_COLORS,
  VIBRANT_COLORS,
  AVAILABLE_COLORS,
  CHART_PALETTES,
  CHART_PALETTE_LIST,
  ALIGNMENT_OPTIONS,
  PADDING_PRESETS,
  MARGIN_PRESETS,
  HEIGHT_PRESETS,
  MOBILE_WIDTH_OPTIONS,
  CARD_STYLE_OPTIONS,
  RADIUS_PRESETS,
  getThemeChartHex
} from '../../lib/widget-styles';

const AVAILABLE_ICONS = [
  { name: 'Activity', icon: Activity },
  { name: 'Users', icon: Users },
  { name: 'Wifi', icon: Wifi },
  { name: 'Download', icon: Download },
  { name: 'Upload', icon: Upload },
  { name: 'DollarSign', icon: DollarSign },
  { name: 'CreditCard', icon: CreditCard },
  { name: 'ShieldCheck', icon: ShieldCheck },
  { name: 'HardDrive', icon: HardDrive },
  { name: 'Cpu', icon: Cpu },
  { name: 'Clock', icon: Clock },
  { name: 'Radio', icon: Radio },
  { name: 'Layers', icon: Layers },
  { name: 'Zap', icon: Zap },
  { name: 'Database', icon: Database },
  { name: 'Bookmark', icon: Bookmark }
];

const QUICK_TEMPLATES = [
  {
    name: 'Total Users',
    type: 'stat_card',
    icon: 'Users',
    color: 'zinc',
    fontSize: 'standard',
    suffix: 'Users',
    subtitle: 'Total registered user accounts',
    sql: 'SELECT COUNT(*) AS total_users FROM user;'
  },
  {
    name: 'Active Hotspot Users',
    type: 'stat_card',
    icon: 'Wifi',
    color: 'sage',
    fontSize: 'standard',
    suffix: 'Active',
    subtitle: 'Accounts currently enabled',
    sql: 'SELECT COUNT(*) AS active_users FROM user WHERE disabled = 0;'
  },
  {
    name: 'Total Sessions Count',
    type: 'stat_card',
    icon: 'Radio',
    color: 'graphite',
    fontSize: 'standard',
    suffix: 'Sessions',
    subtitle: 'Historical session connections',
    sql: 'SELECT COUNT(*) AS total_sessions FROM usermgr_sessions;'
  },
  {
    name: 'Network & Hotspot Activity',
    type: 'section_divider',
    icon: 'Wifi',
    color: 'zinc',
    sectionStyle: 'line',
    subtitle: 'Real-time client connections and hotspot statistics'
  },
  {
    name: 'Top 5 Users by Download',
    type: 'table',
    sql: 'SELECT CAST(userName AS TEXT) AS User, downloadUsed FROM user ORDER BY downloadUsed DESC LIMIT 5;'
  },
  {
    name: 'Database Tables Summary',
    type: 'table',
    sql: "SELECT name FROM sqlite_master WHERE type='table';"
  }
];

const DEFAULT_FORM = {
  name: '',
  type: 'table',
  chartType: 'bar',
  icon: 'Activity',
  color: 'cyan',
  fontSize: 'standard',
  sectionStyle: 'line',
  prefix: '',
  suffix: '',
  subtitle: '',
  xAxisCol: '',
  yAxisCols: [],
  dualAxis: false,
  chartMode: 'grouped',
  size: 'half',
  dbPath: 'data/userman_active.db',
  sql: 'SELECT * FROM user LIMIT 10;',
  // Layout & spacing presets
  align: 'left',
  padding: 'normal',
  marginTop: '',
  marginBottom: '',
  chartHeight: 'standard',
  mobileSize: 'full',
  cardStyle: 'default',
  borderRadius: 'md',
  showHeader: true,
  // Chart color configs
  barColorMode: 'single',
  chartColor: 'cyan',
  customColor: '#0284c7',
  chartPalette: 'vibrant'
};

function getColorGroup(colorKey) {
  if (GRAYSCALE_COLORS.some(c => c.key === colorKey)) return 'neutral';
  if (CALM_COLORS.some(c => c.key === colorKey)) return 'calm';
  return 'vibrant';
}

function getColorMeta(colorKey, customHex = '') {
  if (colorKey === 'custom') {
    return { label: customHex || 'Custom', border: customHex || '#0284c7' };
  }
  const found = AVAILABLE_COLORS.find(c => c.key === colorKey);
  return found || { label: 'Cyan', border: '#06b6d4' };
}

function AccordionSection({ title, icon: Icon, summary, isOpen, onToggle, accentColor = 'var(--accent-cyan)', children }) {
  return (
    <div className={`accordion-section ${isOpen ? 'is-open' : ''}`}>
      <button
        type="button"
        className="accordion-trigger"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
          <Icon style={{ width: '16px', height: '16px', color: accentColor, flexShrink: 0 }} />
          <span style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
            {title}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexShrink: 1 }}>
          {summary && (
            <span style={{
              fontSize: '0.72rem',
              fontWeight: '600',
              color: 'var(--text-dim)',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              padding: '2px 8px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              maxWidth: '170px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {summary}
            </span>
          )}
          <ChevronDown
            style={{
              width: '16px',
              height: '16px',
              color: 'var(--text-muted)',
              flexShrink: 0,
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease'
            }}
          />
        </div>
      </button>

      {isOpen && (
        <div className="accordion-content">
          {children}
        </div>
      )}
    </div>
  );
}

function CompactColorPicker({ value, onChange, allowCustom = false, customHex = '#0284c7', onCustomHexChange }) {
  const [group, setGroup] = useState(() => getColorGroup(value));

  useEffect(() => {
    if (value && value !== 'custom') {
      setGroup(getColorGroup(value));
    }
  }, [value]);

  const list = group === 'neutral' ? GRAYSCALE_COLORS : group === 'calm' ? CALM_COLORS : VIBRANT_COLORS;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Palette Category Tabs */}
      <div className="segmented-group">
        {[
          { key: 'neutral', label: 'Neutral' },
          { key: 'calm', label: 'Calm' },
          { key: 'vibrant', label: 'Vibrant' }
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            className={`segmented-btn ${group === tab.key ? 'is-active' : ''}`}
            onClick={() => setGroup(tab.key)}
            style={{ padding: '5px 8px', fontSize: '0.74rem' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Swatches */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {list.map(c => {
          const isSelected = value === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onChange(c.key)}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                fontSize: '0.76rem',
                fontWeight: '600',
                cursor: 'pointer',
                background: isSelected ? c.bg : 'var(--bg-input)',
                border: isSelected ? `2px solid ${c.border}` : '1px solid var(--border-color)',
                color: isSelected ? 'var(--text-main)' : 'var(--text-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
            >
              <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: c.border, flexShrink: 0 }} />
              {c.label}
            </button>
          );
        })}

        {allowCustom && (
          <label
            style={{
              padding: '5px 10px',
              borderRadius: '8px',
              fontSize: '0.76rem',
              fontWeight: '600',
              cursor: 'pointer',
              background: value === 'custom' ? 'var(--accent-cyan-glow)' : 'var(--bg-input)',
              border: value === 'custom' ? `2px solid ${customHex || '#0284c7'}` : '1px dashed var(--border-color)',
              color: value === 'custom' ? 'var(--text-main)' : 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <input
              type="color"
              value={customHex || '#0284c7'}
              onChange={(e) => {
                if (onCustomHexChange) onCustomHexChange(e.target.value);
                onChange('custom');
              }}
              style={{
                width: '18px',
                height: '18px',
                border: 'none',
                background: 'transparent',
                padding: 0,
                cursor: 'pointer'
              }}
            />
            <span>{value === 'custom' ? (customHex || 'Custom').toUpperCase() : 'Custom Hex'}</span>
          </label>
        )}
      </div>
    </div>
  );
}

export default function AddWidgetModal({ isOpen, initialData, onClose, onSave, dashboardId }) {
  const isEditing = !!(initialData && initialData.id);

  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testError, setTestError] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);

  // Collapsible sections state for crisp mobile navigation
  const [openSections, setOpenSections] = useState({
    basic: true,
    visual: false,
    layout: false,
    data: true
  });

  const toggleSection = (key) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      const nextType = initialData.type || 'table';
      setFormData({
        ...DEFAULT_FORM,
        id: initialData.id,
        name: initialData.name || '',
        type: nextType,
        chartType: initialData.chartType || 'bar',
        icon: initialData.icon || 'Activity',
        color: initialData.color || 'cyan',
        fontSize: initialData.fontSize || 'standard',
        sectionStyle: initialData.sectionStyle || 'line',
        prefix: initialData.prefix || '',
        suffix: initialData.suffix || '',
        subtitle: initialData.subtitle || '',
        xAxisCol: initialData.xAxisCol || '',
        yAxisCols: Array.isArray(initialData.yAxisCols) ? initialData.yAxisCols : [],
        dualAxis: !!initialData.dualAxis,
        chartMode: initialData.chartMode || 'grouped',
        size: initialData.size || 'half',
        dbPath: initialData.dbPath || 'data/userman_active.db',
        sql: initialData.sql || (nextType === 'section_divider' ? '' : 'SELECT * FROM user LIMIT 10;'),
        align: initialData.align || 'left',
        padding: initialData.padding || 'normal',
        marginTop: initialData.marginTop || '',
        marginBottom: initialData.marginBottom || '',
        chartHeight: initialData.chartHeight || 'standard',
        mobileSize: initialData.mobileSize || 'full',
        cardStyle: initialData.cardStyle || 'default',
        borderRadius: initialData.borderRadius || 'md',
        showHeader: initialData.showHeader !== undefined ? !!initialData.showHeader : true,
        barColorMode: initialData.barColorMode || 'single',
        chartColor: initialData.chartColor || 'cyan',
        customColor: initialData.customColor || '#0284c7',
        chartPalette: initialData.chartPalette || 'vibrant'
      });

      setOpenSections({
        basic: true,
        visual: nextType === 'section_divider',
        layout: false,
        data: false
      });
      setShowTemplates(false);

      if (initialData.sql && nextType !== 'section_divider') {
        runTestQuery(initialData.sql, initialData.dbPath || 'data/userman_active.db');
      } else {
        setTestResult(null);
        setTestError(null);
      }
    } else {
      setFormData(DEFAULT_FORM);
      setOpenSections({
        basic: true,
        visual: false,
        layout: false,
        data: true
      });
      setShowTemplates(false);
      setTestResult(null);
      setTestError(null);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const runTestQuery = async (sqlToTest = formData.sql, targetDbPath = formData.dbPath) => {
    setTesting(true);
    setTestResult(null);
    setTestError(null);
    try {
      const res = await apiFetch('/api/dashboard/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sql: sqlToTest,
          dbPath: targetDbPath
        })
      });
      const data = await res.json();

      if (data.success) {
        setTestResult(data);
        if (data.columns && data.columns.length > 0) {
          const defaultX = data.columns[0];
          const defaultY = data.columns.slice(1);

          setFormData(prev => ({
            ...prev,
            xAxisCol: prev.xAxisCol || defaultX,
            yAxisCols: prev.yAxisCols && prev.yAxisCols.length > 0 ? prev.yAxisCols : (defaultY.length > 0 ? defaultY : [defaultX])
          }));
        }
      } else {
        setTestError(data.error || 'Query failed to execute');
      }
    } catch (err) {
      setTestError('Network error testing SQL query.');
    } finally {
      setTesting(false);
    }
  };

  const applyTemplate = (tpl) => {
    setFormData(prev => ({
      ...prev,
      name: tpl.name,
      type: tpl.type,
      icon: tpl.icon || prev.icon,
      color: tpl.color || prev.color,
      fontSize: tpl.fontSize || prev.fontSize || 'standard',
      sectionStyle: tpl.sectionStyle || prev.sectionStyle || 'line',
      size: tpl.type === 'section_divider' ? 'full' : (tpl.size || prev.size),
      prefix: tpl.prefix || '',
      suffix: tpl.suffix || '',
      subtitle: tpl.subtitle || '',
      sql: tpl.sql || ''
    }));
    setShowTemplates(false);
    if (tpl.sql && tpl.type !== 'section_divider') {
      runTestQuery(tpl.sql, formData.dbPath);
    } else {
      setTestResult(null);
      setTestError(null);
    }
  };

  const toggleYAxisCol = (colName) => {
    setFormData(prev => {
      const current = prev.yAxisCols || [];
      const updated = current.includes(colName)
        ? current.filter(c => c !== colName)
        : [...current, colName];
      return { ...prev, yAxisCols: updated };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    onSave({
      ...formData,
      sql: formData.type === 'section_divider' ? '' : formData.sql,
      size: formData.type === 'section_divider' ? (formData.size || 'full') : formData.size,
      dashboardId
    });
    onClose();
  };

  const availableCols = testResult && testResult.columns ? testResult.columns : [];
  const hasVisualSection = formData.type === 'stat_card' || formData.type === 'section_divider' || formData.type === 'chart';

  // Summary badges for collapsed headers
  const activeColorMeta = formData.type === 'chart'
    ? getColorMeta(formData.chartColor, formData.customColor)
    : getColorMeta(formData.color);

  const visualTitle = formData.type === 'stat_card'
    ? 'Stat Card Style'
    : formData.type === 'section_divider'
      ? 'Section Divider Style'
      : 'Chart & Bar Colors';

  const visualSummary = formData.type === 'chart' ? (
    <>
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: formData.barColorMode === 'multi'
            ? 'linear-gradient(135deg, #06b6d4, #f59e0b, #8b5cf6)'
            : activeColorMeta.border,
          flexShrink: 0
        }}
      />
      <span>
        {(formData.chartType || 'bar').toUpperCase()} · {formData.barColorMode === 'multi' && (!formData.chartType || formData.chartType === 'bar')
          ? (CHART_PALETTES[formData.chartPalette]?.label.split(' ')[0] || 'Multi')
          : activeColorMeta.label.split(' ')[0]}
      </span>
    </>
  ) : (
    <>
      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: activeColorMeta.border, flexShrink: 0 }} />
      <span>{activeColorMeta.label.split(' ')[0]} · {formData.type === 'stat_card' ? formData.fontSize : formData.sectionStyle}</span>
    </>
  );

  const layoutSummary = `${formData.align} · ${formData.padding}${formData.mobileSize === 'half' && formData.type !== 'section_divider' ? ' · 2/row' : ''}`;
  const isBarOrLine = !formData.chartType || formData.chartType === 'bar' || formData.chartType === 'line';
  const previewColors = formData.barColorMode === 'multi' && (!formData.chartType || formData.chartType === 'bar')
    ? (CHART_PALETTES[formData.chartPalette] || CHART_PALETTES.vibrant).colors.slice(0, 6)
    : Array(6).fill(getThemeChartHex(formData.chartColor || 'cyan', false, formData.customColor));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel modal-dialog"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'rgba(6, 182, 212, 0.15)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-cyan)',
              flexShrink: 0
            }}>
              {isEditing ? <Edit3 style={{ width: '17px', height: '17px' }} /> : <Plus style={{ width: '17px', height: '17px' }} />}
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: '1.08rem', fontWeight: '700', color: 'var(--text-main)', lineHeight: 1.2 }}>
                {isEditing ? 'Edit Widget' : 'Add Dashboard Widget'}
              </h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Tap sections to expand or collapse settings
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(125,125,125,0.1)',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
            aria-label="Close modal"
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Form Wrapper (keeps body scrollable and footer pinned) */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="modal-body">
            {/* Quick Starter Templates (Collapsible when creating) */}
            {!isEditing && (
              <AccordionSection
                title="Quick Templates"
                icon={Sparkles}
                accentColor="var(--accent-amber)"
                summary={`${QUICK_TEMPLATES.length} presets`}
                isOpen={showTemplates}
                onToggle={() => setShowTemplates(prev => !prev)}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {QUICK_TEMPLATES.map((tpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      style={{
                        background: 'rgba(6, 182, 212, 0.08)',
                        border: '1px solid rgba(6, 182, 212, 0.25)',
                        color: 'var(--accent-cyan)',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      + {tpl.name}
                    </button>
                  ))}
                </div>
              </AccordionSection>
            )}

            {/* 1. BASIC INFO */}
            <AccordionSection
              title="Basic Info"
              icon={Layers}
              summary={formData.name ? formData.name : formData.type.replace('_', ' ')}
              isOpen={openSections.basic}
              onToggle={() => toggleSection('basic')}
            >
              <div>
                <label className="label-text">
                  Widget Title / Name <span style={{ color: 'var(--accent-rose)' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Active Hotspot Users, Daily Traffic..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div>
                  <label className="label-text">Widget Type</label>
                  <select
                    className="input-field"
                    value={formData.type}
                    onChange={(e) => {
                      const newType = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        type: newType,
                        size: newType === 'section_divider' ? 'full' : prev.size
                      }));
                      if (newType === 'section_divider' || newType === 'chart') {
                        setOpenSections(prev => ({ ...prev, visual: true }));
                      }
                    }}
                  >
                    <option value="stat_card">Stat Card (Metric)</option>
                    <option value="table">Data Table (Grid)</option>
                    <option value="chart">Chart (Bar / Line / Pie)</option>
                    <option value="section_divider">Section Divider</option>
                  </select>
                </div>

                <div>
                  <label className="label-text">Desktop Card Width</label>
                  <select
                    className="input-field"
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  >
                    <option value="third">1/3 Width (Compact)</option>
                    <option value="half">Half Width (Default)</option>
                    <option value="full">Full Width (100%)</option>
                  </select>
                </div>
              </div>
            </AccordionSection>

            {/* 2. VISUAL & CUSTOMIZATION (Stat Card / Section Divider / Chart) */}
            {hasVisualSection && (
              <AccordionSection
                title={visualTitle}
                icon={formData.type === 'chart' ? BarChart3 : formData.type === 'section_divider' ? Bookmark : Palette}
                summary={visualSummary}
                isOpen={openSections.visual}
                onToggle={() => toggleSection('visual')}
              >
                {/* STAT CARD OPTIONS */}
                {formData.type === 'stat_card' && (
                  <>
                    <div>
                      <label className="label-text">Choose Icon</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                        {AVAILABLE_ICONS.map((item, idx) => {
                          const IconComp = item.icon;
                          const isSelected = formData.icon === item.name;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setFormData({ ...formData, icon: item.name })}
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                background: isSelected ? 'rgba(6, 182, 212, 0.22)' : 'var(--bg-input)',
                                border: isSelected ? '1.5px solid var(--accent-cyan)' : '1px solid var(--border-color)',
                                color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                              title={item.name}
                            >
                              <IconComp style={{ width: '17px', height: '17px' }} />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Color Theme</label>
                      <CompactColorPicker
                        value={formData.color}
                        onChange={(colorKey) => setFormData({ ...formData, color: colorKey })}
                      />
                    </div>

                    <div className="form-grid-2-compact">
                      <div>
                        <label className="label-text">Prefix</label>
                        <input
                          type="text"
                          className="input-field"
                          placeholder="e.g. $, #"
                          value={formData.prefix}
                          onChange={(e) => setFormData({ ...formData, prefix: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="label-text">Suffix Unit</label>
                        <input
                          type="text"
                          className="input-field"
                          placeholder="e.g. Users, MB"
                          value={formData.suffix}
                          onChange={(e) => setFormData({ ...formData, suffix: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Subtitle / Description</label>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="e.g. Active Hotspot sessions right now"
                        value={formData.subtitle}
                        onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="label-text">Metric Number Font Size</label>
                      <div className="form-grid-4">
                        {[
                          { key: 'compact', label: 'Compact', desc: '1.5rem' },
                          { key: 'standard', label: 'Standard', desc: '2.2rem' },
                          { key: 'large', label: 'Large', desc: '2.75rem' },
                          { key: 'hero', label: 'Hero', desc: '3.3rem' }
                        ].map(sizeOpt => {
                          const isSelected = (formData.fontSize || 'standard') === sizeOpt.key;
                          return (
                            <button
                              key={sizeOpt.key}
                              type="button"
                              className={`segmented-btn ${isSelected ? 'is-active' : ''}`}
                              onClick={() => setFormData({ ...formData, fontSize: sizeOpt.key })}
                              style={{ flexDirection: 'column', gap: '2px', padding: '7px 6px' }}
                            >
                              <span>{sizeOpt.label}</span>
                              <span style={{ fontSize: '0.66rem', opacity: 0.72 }}>{sizeOpt.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {/* SECTION DIVIDER OPTIONS */}
                {formData.type === 'section_divider' && (
                  <>
                    <div>
                      <label className="label-text">Divider Style</label>
                      <div className="form-grid-3">
                        {[
                          { key: 'line', label: 'Accent Line', desc: 'Pill badge + line' },
                          { key: 'banner', label: 'Solid Banner', desc: 'Framed card' },
                          { key: 'minimal', label: 'Minimalist', desc: 'Clean accent bar' }
                        ].map(styleOpt => {
                          const isSelected = (formData.sectionStyle || 'line') === styleOpt.key;
                          return (
                            <button
                              key={styleOpt.key}
                              type="button"
                              className={`segmented-btn ${isSelected ? 'is-active' : ''}`}
                              onClick={() => setFormData({ ...formData, sectionStyle: styleOpt.key })}
                              style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '9px 10px', textAlign: 'left' }}
                            >
                              <span style={{ fontWeight: '700', fontSize: '0.8rem' }}>{styleOpt.label}</span>
                              <span style={{ fontSize: '0.68rem', opacity: 0.75, fontWeight: '500' }}>{styleOpt.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Section Icon</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                        {AVAILABLE_ICONS.map((item, idx) => {
                          const IconComp = item.icon;
                          const isSelected = formData.icon === item.name;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setFormData({ ...formData, icon: item.name })}
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                background: isSelected ? 'rgba(6, 182, 212, 0.22)' : 'var(--bg-input)',
                                border: isSelected ? '1.5px solid var(--accent-cyan)' : '1px solid var(--border-color)',
                                color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                              title={item.name}
                            >
                              <IconComp style={{ width: '17px', height: '17px' }} />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Section Color Theme</label>
                      <CompactColorPicker
                        value={formData.color}
                        onChange={(colorKey) => setFormData({ ...formData, color: colorKey })}
                      />
                    </div>

                    <div>
                      <label className="label-text">Section Subtitle</label>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="e.g. Real-time client connections"
                        value={formData.subtitle}
                        onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {/* CHART OPTIONS */}
                {formData.type === 'chart' && (
                  <>
                    <div className="form-grid-2">
                      <div>
                        <label className="label-text">Chart Subtype</label>
                        <select
                          className="input-field"
                          value={formData.chartType}
                          onChange={(e) => setFormData({ ...formData, chartType: e.target.value })}
                        >
                          <option value="bar">Bar Chart</option>
                          <option value="line">Line Chart (Sparkline)</option>
                          <option value="pie">Pie Chart</option>
                          <option value="doughnut">Doughnut Chart</option>
                        </select>
                      </div>

                      <div>
                        <label className="label-text">Chart Layout Mode</label>
                        <select
                          className="input-field"
                          value={formData.chartMode}
                          onChange={(e) => setFormData({ ...formData, chartMode: e.target.value })}
                        >
                          <option value="grouped">Grouped (Side-by-Side)</option>
                          <option value="stacked">Stacked Bars / Area</option>
                        </select>
                      </div>
                    </div>

                    {/* Bar Color Mode (Bar charts only) */}
                    {(!formData.chartType || formData.chartType === 'bar') && (
                      <div>
                        <label className="label-text">Bar Color Mode</label>
                        <div className="form-grid-2-compact">
                          <button
                            type="button"
                            className={`segmented-btn ${(formData.barColorMode || 'single') === 'single' ? 'is-active' : ''}`}
                            onClick={() => setFormData({ ...formData, barColorMode: 'single' })}
                          >
                            Single Bar Color
                          </button>
                          <button
                            type="button"
                            className={`segmented-btn ${formData.barColorMode === 'multi' ? 'is-active' : ''}`}
                            onClick={() => setFormData({ ...formData, barColorMode: 'multi' })}
                          >
                            Multi-Color Bars
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Single Color Picker (Bar in single mode, or Line) */}
                    {isBarOrLine && !(formData.barColorMode === 'multi' && (!formData.chartType || formData.chartType === 'bar')) && (
                      <div>
                        <label className="label-text">
                          {formData.chartType === 'line' ? 'Line Accent Color' : 'Bar Color'}
                        </label>
                        <CompactColorPicker
                          value={formData.chartColor || 'cyan'}
                          onChange={(colorKey) => setFormData({ ...formData, chartColor: colorKey })}
                          allowCustom
                          customHex={formData.customColor || '#0284c7'}
                          onCustomHexChange={(hex) => setFormData(prev => ({ ...prev, customColor: hex }))}
                        />
                      </div>
                    )}

                    {/* Palette Selector (Multi-Color Bars, Pie/Doughnut, or Multi-Series) */}
                    {(formData.barColorMode === 'multi' || formData.chartType === 'pie' || formData.chartType === 'doughnut' || (formData.yAxisCols && formData.yAxisCols.length > 1)) && (
                      <div>
                        <label className="label-text">
                          {formData.barColorMode === 'multi' && (!formData.chartType || formData.chartType === 'bar')
                            ? 'Per-Bar Color Palette'
                            : 'Chart Color Palette'}
                        </label>
                        <div className="form-grid-2-compact">
                          {CHART_PALETTE_LIST.map(pal => {
                            const isSelected = (formData.chartPalette || 'vibrant') === pal.key;
                            return (
                              <button
                                key={pal.key}
                                type="button"
                                className={`segmented-btn ${isSelected ? 'is-active' : ''}`}
                                onClick={() => setFormData({ ...formData, chartPalette: pal.key })}
                                style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '8px 10px', gap: '5px' }}
                              >
                                <span style={{ fontSize: '0.76rem', fontWeight: '700' }}>{pal.label}</span>
                                <span style={{ display: 'flex', gap: '4px' }}>
                                  {pal.colors.slice(0, 6).map((hex, i) => (
                                    <span
                                      key={i}
                                      style={{
                                        width: '12px',
                                        height: '12px',
                                        borderRadius: '3px',
                                        background: hex,
                                        display: 'inline-block'
                                      }}
                                    />
                                  ))}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Live Mini Bar Color Preview */}
                    {(!formData.chartType || formData.chartType === 'bar') && (
                      <div style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: '10px'
                      }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: '600' }}>
                          Bar Preview
                        </span>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '32px' }}>
                          {[14, 24, 30, 20, 27, 17].map((h, i) => (
                            <span
                              key={i}
                              style={{
                                width: '14px',
                                height: `${h}px`,
                                borderRadius: '4px 4px 1px 1px',
                                background: previewColors[i % previewColors.length],
                                opacity: 0.85,
                                display: 'inline-block'
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* X-Axis & Y-Axis Columns */}
                    {availableCols.length > 0 && (
                      <div>
                        <label className="label-text">X-Axis Label Column</label>
                        <select
                          className="input-field"
                          value={formData.xAxisCol || availableCols[0]}
                          onChange={(e) => setFormData({ ...formData, xAxisCol: e.target.value })}
                        >
                          {availableCols.map((col, idx) => (
                            <option key={idx} value={col}>{col}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {availableCols.length > 0 && (
                      <div>
                        <label className="label-text">Data Series (Y-Axis Values)</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {availableCols.map((col, idx) => {
                            const isSelected = formData.yAxisCols.includes(col);
                            const isXCol = (formData.xAxisCol || availableCols[0]) === col;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleYAxisCol(col)}
                                style={{
                                  padding: '5px 10px',
                                  borderRadius: '6px',
                                  fontSize: '0.78rem',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                  border: isSelected ? '1px solid var(--accent-cyan)' : '1px solid var(--border-color)',
                                  background: isSelected ? 'rgba(6, 182, 212, 0.15)' : 'var(--bg-input)',
                                  color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)',
                                  opacity: isXCol ? 0.45 : 1,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px'
                                }}
                              >
                                <input type="checkbox" checked={isSelected} readOnly style={{ cursor: 'pointer' }} />
                                {col} {isXCol && '(Label)'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </AccordionSection>
            )}

            {/* 3. LAYOUT & SPACING PRESETS */}
            <AccordionSection
              title="Layout & Spacing"
              icon={Sliders}
              accentColor="var(--accent-purple)"
              summary={layoutSummary}
              isOpen={openSections.layout}
              onToggle={() => toggleSection('layout')}
            >
              {/* Content Alignment */}
              <div>
                <label className="label-text">Content Alignment</label>
                <div className="form-grid-3" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                  {ALIGNMENT_OPTIONS.map(opt => {
                    const isSelected = (formData.align || 'left') === opt.key;
                    const AlignIcon = opt.key === 'center' ? AlignCenter : opt.key === 'right' ? AlignRight : AlignLeft;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        className={`segmented-btn ${isSelected ? 'is-active' : ''}`}
                        onClick={() => setFormData({ ...formData, align: opt.key })}
                      >
                        <AlignIcon style={{ width: '14px', height: '14px' }} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inner Padding Preset */}
              <div>
                <label className="label-text">Inner Padding</label>
                <div className="form-grid-4">
                  {PADDING_PRESETS.map(p => (
                    <button
                      key={p.key}
                      type="button"
                      className={`segmented-btn ${(formData.padding || 'normal') === p.key ? 'is-active' : ''}`}
                      onClick={() => setFormData({ ...formData, padding: p.key })}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Outer Margins (Top & Bottom) */}
              <div>
                <label className="label-text">Top Margin</label>
                <div className="form-grid-5">
                  {MARGIN_PRESETS.map(m => {
                    const current = formData.marginTop || 'none';
                    return (
                      <button
                        key={m.key}
                        type="button"
                        className={`segmented-btn ${current === m.key ? 'is-active' : ''}`}
                        onClick={() => setFormData({ ...formData, marginTop: m.key === 'none' ? '' : m.key })}
                        style={{ padding: '6px 6px', fontSize: '0.74rem' }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label-text">Bottom Margin</label>
                <div className="form-grid-5">
                  {MARGIN_PRESETS.map(m => {
                    const current = formData.marginBottom || 'none';
                    return (
                      <button
                        key={m.key}
                        type="button"
                        className={`segmented-btn ${current === m.key ? 'is-active' : ''}`}
                        onClick={() => setFormData({ ...formData, marginBottom: m.key === 'none' ? '' : m.key })}
                        style={{ padding: '6px 6px', fontSize: '0.74rem' }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Style & Corners */}
              <div className="form-grid-2">
                <div>
                  <label className="label-text">Card Appearance</label>
                  <div className="form-grid-2-compact">
                    {CARD_STYLE_OPTIONS.map(st => (
                      <button
                        key={st.key}
                        type="button"
                        className={`segmented-btn ${(formData.cardStyle || 'default') === st.key ? 'is-active' : ''}`}
                        onClick={() => setFormData({ ...formData, cardStyle: st.key })}
                        style={{ fontSize: '0.74rem', padding: '6px 8px' }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label-text">Corner Radius</label>
                  <div className="segmented-group">
                    {RADIUS_PRESETS.map(r => (
                      <button
                        key={r.key}
                        type="button"
                        className={`segmented-btn ${(formData.borderRadius || 'md') === r.key ? 'is-active' : ''}`}
                        onClick={() => setFormData({ ...formData, borderRadius: r.key })}
                        style={{ fontSize: '0.74rem', padding: '6px 8px' }}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile Width & Height / Header toggle (for non-divider widgets) */}
              {formData.type !== 'section_divider' && (
                <>
                  <div className="form-grid-2">
                    <div>
                      <label className="label-text">Mobile Row Width</label>
                      <div className="form-grid-2-compact">
                        {MOBILE_WIDTH_OPTIONS.map(opt => (
                          <button
                            key={opt.key}
                            type="button"
                            className={`segmented-btn ${(formData.mobileSize || 'full') === opt.key ? 'is-active' : ''}`}
                            onClick={() => setFormData({ ...formData, mobileSize: opt.key })}
                            style={{ fontSize: '0.74rem', padding: '7px 6px' }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(formData.type === 'chart' || formData.type === 'table') && (
                      <div>
                        <label className="label-text">
                          {formData.type === 'chart' ? 'Chart Height' : 'Table Max Height'}
                        </label>
                        <div className="segmented-group">
                          {HEIGHT_PRESETS.map(h => (
                            <button
                              key={h.key}
                              type="button"
                              className={`segmented-btn ${(formData.chartHeight || 'standard') === h.key ? 'is-active' : ''}`}
                              onClick={() => setFormData({ ...formData, chartHeight: h.key })}
                              style={{ fontSize: '0.74rem', padding: '7px 6px' }}
                            >
                              {h.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Show / Hide Header Toggle */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)'
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)' }}>
                        Show Widget Header Bar
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                        Hide title bar for a minimal look (menu stays in top-right)
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`segmented-btn ${formData.showHeader !== false ? 'is-active' : ''}`}
                      onClick={() => setFormData({ ...formData, showHeader: formData.showHeader === false })}
                      style={{ flex: '0 0 auto', padding: '6px 12px' }}
                    >
                      {formData.showHeader !== false ? (
                        <>
                          <Eye style={{ width: '14px', height: '14px' }} />
                          Shown
                        </>
                      ) : (
                        <>
                          <EyeOff style={{ width: '14px', height: '14px' }} />
                          Hidden
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </AccordionSection>

            {/* 4. DATA SOURCE & SQL */}
            {formData.type !== 'section_divider' && (
              <AccordionSection
                title="Data Source & SQL"
                icon={Code2}
                accentColor="var(--accent-emerald)"
                summary={testResult ? `${testResult.rowCount} rows` : testError ? 'Query error' : formData.dbPath.split('/').pop()}
                isOpen={openSections.data}
                onToggle={() => toggleSection('data')}
              >
                <div>
                  <label className="label-text">Database Target</label>
                  <div style={{ position: 'relative' }}>
                    <Database style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '15px', height: '15px', color: 'var(--accent-cyan)' }} />
                    <input
                      type="text"
                      className="input-field"
                      style={{ paddingLeft: '36px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                      placeholder="data/userman_active.db"
                      value={formData.dbPath}
                      onChange={(e) => setFormData({ ...formData, dbPath: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', gap: '8px' }}>
                    <label className="label-text" style={{ marginBottom: 0 }}>
                      SQL Statement <span style={{ color: 'var(--accent-rose)' }}>*</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => runTestQuery()}
                      disabled={testing}
                      className="btn btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                    >
                      {testing ? (
                        <>
                          <Loader2 style={{ width: '13px', height: '13px', animation: 'spin 1s linear infinite' }} />
                          Running...
                        </>
                      ) : (
                        <>
                          <Play style={{ width: '13px', height: '13px', color: 'var(--accent-cyan)' }} />
                          Test Query
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    required
                    rows={3}
                    className="input-field"
                    style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', lineHeight: 1.45 }}
                    placeholder="SELECT COUNT(*) as activeUsers FROM user WHERE disabled = 0;"
                    value={formData.sql}
                    onChange={(e) => setFormData({ ...formData, sql: e.target.value })}
                  />
                </div>

                {testError && (
                  <div style={{
                    background: 'rgba(244, 63, 94, 0.1)',
                    border: '1px solid rgba(244, 63, 94, 0.3)',
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 12px',
                    color: 'var(--accent-rose)',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                    <div style={{ wordBreak: 'break-word' }}>{testError}</div>
                  </div>
                )}

                {testResult && (
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 12px',
                    color: 'var(--accent-emerald)',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <CheckCircle2 style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                    <div style={{ wordBreak: 'break-word' }}>
                      Query valid! Returned {testResult.rowCount} {testResult.rowCount === 1 ? 'row' : 'rows'}. Columns: {testResult.columns.join(', ')}
                    </div>
                  </div>
                )}
              </AccordionSection>
            )}
          </div>

          {/* Sticky Footer Actions */}
          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ flex: '0 1 auto' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ flex: '0 1 auto' }}
            >
              {isEditing ? 'Save Changes' : 'Add Widget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
