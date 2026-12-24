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
  Sparkles,
  Loader2,
  Trash2
} from 'lucide-react';
import { TAB_ICON_MAP } from './DashboardTabs';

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
  { name: 'Zap', label: 'Performance', icon: Zap },
  { name: 'PieChart', label: 'Distribution', icon: PieChart }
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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setIcon(initialData.icon || 'LayoutDashboard');
    } else {
      setName('');
      setIcon('LayoutDashboard');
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
        icon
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
        style={{ maxWidth: '460px' }}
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
                {isRename ? 'Rename Dashboard Tab' : 'Create New Dashboard'}
              </h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                Organize your widgets into custom views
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
                placeholder="e.g. Hotspot Sessions, User Analytics..."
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
                  padding: '10px',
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
                        padding: '8px 4px',
                        borderRadius: '8px',
                        border: isSelected ? '1.5px solid var(--accent-cyan)' : '1px solid transparent',
                        background: isSelected ? 'rgba(6, 182, 212, 0.18)' : 'var(--bg-input)',
                        color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        gap: '4px',
                        minWidth: 0
                      }}
                      title={item.label}
                    >
                      <ItemIcon style={{ width: '18px', height: '18px' }} />
                      <span style={{ fontSize: '0.64rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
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
                  isRename ? 'Save Changes' : 'Create Dashboard'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
