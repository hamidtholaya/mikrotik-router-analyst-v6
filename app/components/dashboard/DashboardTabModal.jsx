'use client';

import { useState, useEffect } from 'react';
import { 
  X, 
  LayoutDashboard, 
  Users, 
  Wifi, 
  Activity, 
  Database, 
  ShieldCheck, 
  HardDrive, 
  BarChart3, 
  PieChart, 
  Radio, 
  Zap, 
  Server,
  Loader2,
  Trash2,
  Sliders,
  ChevronDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2
} from 'lucide-react';

const AVAILABLE_TAB_ICONS = [
  { name: 'LayoutDashboard', label: 'Overview', icon: LayoutDashboard },
  { name: 'Users', label: 'Users', icon: Users },
  { name: 'Wifi', label: 'Hotspot', icon: Wifi },
  { name: 'Activity', label: 'Traffic', icon: Activity },
  { name: 'Database', label: 'Database', icon: Database },
  { name: 'BarChart3', label: 'Analytics', icon: BarChart3 },
  { name: 'Radio', label: 'Wireless', icon: Radio },
  { name: 'ShieldCheck', label: 'Security', icon: ShieldCheck },
  { name: 'HardDrive', label: 'Storage', icon: HardDrive },
  { name: 'Server', label: 'System', icon: Server },
  { name: 'Zap', label: 'Speed', icon: Zap },
  { name: 'PieChart', label: 'Charts', icon: PieChart }
];

export default function DashboardTabModal({
  isOpen,
  mode = 'create', // 'create' or 'rename'
  initialData = null,
  canDelete = false,
  onClose,
  onSave,
  onDeleteClick
}) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('LayoutDashboard');
  const [rowAlign, setRowAlign] = useState('start');
  const [gridGap, setGridGap] = useState('normal');
  const [direction, setDirection] = useState('auto');
  const [mobileCols, setMobileCols] = useState(2);
  const [showLayout, setShowLayout] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setName(initialData.name || '');
      setIcon(initialData.icon || 'LayoutDashboard');
      setRowAlign(initialData.rowAlign || 'start');
      setGridGap(initialData.gridGap || 'normal');
      setDirection(initialData.direction || 'auto');
      setMobileCols(initialData.mobileCols || 2);
      setShowLayout(true);
    } else {
      setName('');
      setIcon('LayoutDashboard');
      setRowAlign('start');
      setGridGap('normal');
      setDirection('auto');
      setMobileCols(2);
      setShowLayout(false);
    }
  }, [initialData, isOpen, mode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      await onSave({
        id: initialData?.id,
        name: name.trim(),
        icon,
        rowAlign,
        gridGap,
        direction,
        mobileCols
      });
      onClose();
    } catch (err) {
      console.error('Save dashboard tab error:', err);
    } finally {
      setSaving(false);
    }
  };

  const isRename = mode === 'rename';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel modal-dialog"
        style={{ maxWidth: '480px' }}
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
              <LayoutDashboard style={{ width: '17px', height: '17px' }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: '1.08rem', fontWeight: '700', color: 'var(--text-main)' }}>
                {isRename ? 'Dashboard Settings' : 'Create New Dashboard'}
              </h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                Name, icon, row alignment, spacing & direction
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
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="modal-body">
            {/* Dashboard Name Input */}
            <div>
              <label className="label-text">
                Dashboard Name <span style={{ color: 'var(--accent-rose)' }}>*</span>
              </label>
              <input
                type="text"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. التقرير اليومي, Hotspot Sessions..."
                required
                autoFocus
              />
            </div>

            {/* Icon Selector */}
            <div>
              <label className="label-text">Tab Icon</label>
              <div
                className="tab-icon-grid"
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  padding: '8px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)'
                }}
              >
                {AVAILABLE_TAB_ICONS.map((item) => {
                  const ItemIcon = item.icon;
                  const isSelected = icon === item.name;

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setIcon(item.name)}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '7px 4px',
                        borderRadius: '8px',
                        border: isSelected ? '1.5px solid var(--accent-cyan)' : '1px solid transparent',
                        background: isSelected ? 'rgba(6, 182, 212, 0.18)' : 'var(--bg-input)',
                        color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        gap: '3px',
                        minWidth: 0
                      }}
                      title={item.label}
                    >
                      <ItemIcon style={{ width: '17px', height: '17px' }} />
                      <span style={{ fontSize: '0.62rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Dashboard Layout Settings */}
            <div className={`accordion-section ${showLayout ? 'is-open' : ''}`}>
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => setShowLayout(prev => !prev)}
                aria-expanded={showLayout}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sliders style={{ width: '15px', height: '15px', color: 'var(--accent-purple)' }} />
                  <span style={{ fontSize: '0.86rem', fontWeight: '700', color: 'var(--text-main)' }}>
                    Dashboard Layout & Row Alignment
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: '600',
                    color: 'var(--text-dim)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    padding: '2px 7px',
                    borderRadius: '999px'
                  }}>
                    {rowAlign} · {gridGap}
                  </span>
                  <ChevronDown
                    style={{
                      width: '15px',
                      height: '15px',
                      color: 'var(--text-muted)',
                      transform: showLayout ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </div>
              </button>

              {showLayout && (
                <div className="accordion-content">
                  {/* Partial Row Alignment */}
                  <div>
                    <label className="label-text">Row Alignment (Partial / Single Widget Rows)</label>
                    <div className="form-grid-4">
                      {[
                        { key: 'start', label: 'Start', icon: AlignLeft },
                        { key: 'center', label: 'Center', icon: AlignCenter },
                        { key: 'end', label: 'End', icon: AlignRight },
                        { key: 'stretch', label: 'Fill', icon: Maximize2 }
                      ].map(opt => {
                        const OptIcon = opt.icon;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            className={`segmented-btn ${rowAlign === opt.key ? 'is-active' : ''}`}
                            onClick={() => setRowAlign(opt.key)}
                            style={{ fontSize: '0.74rem', padding: '7px 6px' }}
                          >
                            <OptIcon style={{ width: '13px', height: '13px' }} />
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Grid Gap */}
                  <div>
                    <label className="label-text">Widget Gap Spacing</label>
                    <div className="segmented-group">
                      {[
                        { key: 'compact', label: 'Compact' },
                        { key: 'normal', label: 'Normal' },
                        { key: 'spacious', label: 'Spacious' }
                      ].map(opt => (
                        <button
                          key={opt.key}
                          type="button"
                          className={`segmented-btn ${gridGap === opt.key ? 'is-active' : ''}`}
                          onClick={() => setGridGap(opt.key)}
                          style={{ fontSize: '0.75rem' }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Direction & Mobile Columns */}
                  <div className="form-grid-2">
                    <div>
                      <label className="label-text">Tab Direction</label>
                      <div className="segmented-group">
                        {[
                          { key: 'auto', label: 'Auto' },
                          { key: 'ltr', label: 'LTR' },
                          { key: 'rtl', label: 'RTL' }
                        ].map(opt => (
                          <button
                            key={opt.key}
                            type="button"
                            className={`segmented-btn ${direction === opt.key ? 'is-active' : ''}`}
                            onClick={() => setDirection(opt.key)}
                            style={{ fontSize: '0.74rem', padding: '6px 6px' }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Mobile Columns</label>
                      <div className="segmented-group">
                        {[
                          { key: 1, label: '1 Col' },
                          { key: 2, label: '2 Cols' },
                          { key: 3, label: '3 Cols' }
                        ].map(opt => (
                          <button
                            key={opt.key}
                            type="button"
                            className={`segmented-btn ${Number(mobileCols) === opt.key ? 'is-active' : ''}`}
                            onClick={() => setMobileCols(opt.key)}
                            style={{ fontSize: '0.74rem', padding: '6px 6px' }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div
            className="modal-footer"
            style={{
              justifyContent: isRename && canDelete ? 'space-between' : 'flex-end',
              flexWrap: 'wrap'
            }}
          >
            {isRename && canDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onDeleteClick) onDeleteClick(initialData);
                }}
                disabled={saving}
                className="btn btn-danger"
                style={{ fontSize: '0.8rem', padding: '8px 12px' }}
                title="Delete this dashboard tab with confirmation"
              >
                <Trash2 style={{ width: '14px', height: '14px' }} />
                Delete
              </button>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="btn btn-primary"
              >
                {saving ? (
                  <>
                    <Loader2 style={{ width: '15px', height: '15px', animation: 'spin 1s linear infinite' }} />
                    Saving...
                  </>
                ) : (
                  isRename ? 'Save Settings' : 'Create Dashboard'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
