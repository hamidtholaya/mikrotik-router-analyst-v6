'use client';

import { useState, useEffect } from 'react';
import { 
  X, 
  ArrowUp, 
  ArrowDown, 
  ArrowUpDown, 
  GripVertical, 
  Activity, 
  Table as TableIcon, 
  BarChart3, 
  CheckCircle2, 
  Loader2 
} from 'lucide-react';

export default function ReorderModal({ isOpen, items: initialItems, onClose, onSave }) {
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialItems) {
      setItems([...initialItems]);
    }
  }, [initialItems, isOpen]);

  if (!isOpen) return null;

  const handleMoveUp = (index) => {
    if (index <= 0) return;
    const newItems = [...items];
    const temp = newItems[index - 1];
    newItems[index - 1] = newItems[index];
    newItems[index] = temp;
    setItems(newItems);
  };

  const handleMoveDown = (index) => {
    if (index >= items.length - 1) return;
    const newItems = [...items];
    const temp = newItems[index + 1];
    newItems[index + 1] = newItems[index];
    newItems[index] = temp;
    setItems(newItems);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const orderedIds = items.map(item => item.id);
      await onSave(orderedIds);
      onClose();
    } catch (err) {
      console.error('Reorder save error:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel modal-dialog"
        style={{ maxWidth: '560px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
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
              <ArrowUpDown style={{ width: '18px', height: '18px' }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: '1.08rem', fontWeight: '700', color: 'var(--text-main)' }}>Reorder Dashboard Items</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Arrange the display order of your widgets</p>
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

        {/* List Body */}
        <div className="modal-body" style={{ gap: '8px' }}>
          {items.map((item, idx) => (
            <div 
              key={item.id} 
              className="glass-card" 
              style={{
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                <GripVertical style={{ width: '16px', height: '16px', color: 'var(--text-dim)', flexShrink: 0 }} />
                
                <div style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: 'rgba(6, 182, 212, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.74rem',
                  fontWeight: '700',
                  color: 'var(--accent-cyan)',
                  flexShrink: 0
                }}>
                  {idx + 1}
                </div>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px', flexWrap: 'wrap' }}>
                    <span className="badge badge-success" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>
                      {item.type === 'stat_card'
                        ? 'Stat Card'
                        : item.type === 'table'
                          ? 'Table'
                          : item.type === 'section_divider'
                            ? 'Section'
                            : `${item.chartType || 'Bar'} Chart`}
                    </span>
                    <span>&bull;</span>
                    <span>{item.size === 'full' ? 'Full Width' : item.size === 'third' ? '1/3 Width' : 'Half Width'}</span>
                  </div>
                </div>
              </div>

              {/* Move Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => handleMoveUp(idx)}
                  disabled={idx === 0}
                  className="btn btn-secondary"
                  style={{ padding: '6px 9px', fontSize: '0.8rem', opacity: idx === 0 ? 0.3 : 1 }}
                  title="Move Up"
                >
                  <ArrowUp style={{ width: '14px', height: '14px' }} />
                </button>

                <button
                  type="button"
                  onClick={() => handleMoveDown(idx)}
                  disabled={idx === items.length - 1}
                  className="btn btn-secondary"
                  style={{ padding: '6px 9px', fontSize: '0.8rem', opacity: idx === items.length - 1 ? 0.3 : 1 }}
                  title="Move Down"
                >
                  <ArrowDown style={{ width: '14px', height: '14px' }} />
                </button>
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
              No items to reorder.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="modal-footer">
          <button type="button" onClick={onClose} disabled={saving} className="btn btn-secondary">
            Cancel
          </button>

          <button type="button" onClick={handleSave} disabled={saving || items.length === 0} className="btn btn-primary">
            {saving ? (
              <>
                <Loader2 style={{ width: '15px', height: '15px', animation: 'spin 1s linear infinite' }} />
                Saving Order...
              </>
            ) : (
              <>
                <CheckCircle2 style={{ width: '15px', height: '15px' }} />
                Save Order
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
