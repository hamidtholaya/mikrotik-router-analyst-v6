'use client';

import { useState } from 'react';
import { 
  X, 
  ArrowRightLeft, 
  LayoutDashboard, 
  Check, 
  Loader2 
} from 'lucide-react';
import { TAB_ICON_MAP } from './DashboardTabs';

export default function MoveWidgetModal({
  isOpen,
  item,
  dashboards = [],
  currentDashboardId,
  onClose,
  onMove
}) {
  const [moving, setMoving] = useState(false);
  const [selectedDashboardId, setSelectedDashboardId] = useState('');

  if (!isOpen || !item) return null;

  const otherDashboards = dashboards.filter(d => d.id !== currentDashboardId);

  const handleConfirmMove = async () => {
    if (!selectedDashboardId) return;
    setMoving(true);
    try {
      await onMove(item, selectedDashboardId);
      onClose();
    } catch (err) {
      console.error('Move widget error:', err);
    } finally {
      setMoving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="glass-panel modal-dialog"
        style={{ maxWidth: '440px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'rgba(139, 92, 246, 0.15)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-purple)',
              flexShrink: 0
            }}>
              <ArrowRightLeft style={{ width: '17px', height: '17px' }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-main)' }}>
                Move Widget
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Select target dashboard for "{item.name}"
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(125,125,125,0.1)',
              border: 'none',
              color: 'var(--text-dim)',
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

        {/* Dashboard Selection List */}
        <div className="modal-body" style={{ gap: '8px' }}>
          <label className="label-text" style={{ marginBottom: '2px' }}>
            Target Dashboard:
          </label>

          {otherDashboards.length === 0 ? (
            <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.86rem' }}>
              No other dashboards available. Create a new dashboard tab first.
            </div>
          ) : (
            otherDashboards.map(dash => {
              const isSelected = selectedDashboardId === dash.id;
              const DashIcon = TAB_ICON_MAP[dash.icon] || LayoutDashboard;

              return (
                <button
                  key={dash.id}
                  type="button"
                  onClick={() => setSelectedDashboardId(dash.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 13px',
                    borderRadius: 'var(--radius-md)',
                    background: isSelected ? 'var(--accent-cyan-glow)' : 'var(--bg-input)',
                    border: isSelected ? '2px solid var(--accent-cyan)' : '1px solid var(--border-color)',
                    color: isSelected ? 'var(--accent-cyan)' : 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <DashIcon style={{ width: '18px', height: '18px', flexShrink: 0 }} />
                    <span style={{ fontWeight: '600', fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dash.name}</span>
                    <span style={{
                      fontSize: '0.72rem',
                      padding: '1px 6px',
                      borderRadius: '8px',
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-dim)',
                      flexShrink: 0
                    }}>
                      {dash.items ? dash.items.length : 0} items
                    </span>
                  </div>

                  {isSelected && <Check style={{ width: '18px', height: '18px', color: 'var(--accent-cyan)', flexShrink: 0 }} />}
                </button>
              );
            })
          )}
        </div>

        {/* Actions */}
        <div className="modal-footer">
          <button
            type="button"
            onClick={onClose}
            disabled={moving}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmMove}
            disabled={moving || !selectedDashboardId}
            className="btn btn-primary"
          >
            {moving ? (
              <>
                <Loader2 style={{ width: '15px', height: '15px', animation: 'spin 1s linear infinite' }} />
                Moving...
              </>
            ) : (
              <>
                <ArrowRightLeft style={{ width: '15px', height: '15px' }} />
                Move Widget
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
