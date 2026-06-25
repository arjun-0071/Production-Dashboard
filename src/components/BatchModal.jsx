import { X, CheckCircle2 } from 'lucide-react';
import { getStatusClass, formatQty } from '../utils/helpers';
import { useData } from '../context/DataContext';

export default function BatchModal({ batch, onClose }) {
  const { displayUnit, convertQty } = useData();
  
  if (!batch) return null;

  const statusCls = getStatusClass(batch.status);
  const isCompleted = statusCls === 'completed';
  const planned = convertQty(batch.product, batch._plannedNum, displayUnit);
  const actual = convertQty(batch.product, batch._actualNum, displayUnit);
  const pct = planned > 0 ? Math.min(100, Math.round((actual / planned) * 100)) : 0;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'rgba(30, 30, 42, 0.85)',
        backdropFilter: 'blur(10px)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '400px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 20px',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'rgba(0,0,0,0.2)'
        }}>
          <div>
            <h3 style={{ margin: 0, color: 'var(--text)', fontSize: '1.2rem' }}>Batch {batch.batchNo}</h3>
            <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              {batch.product} - {batch.stage}
            </p>
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>Status</span>
            <span className={`status-pill ${statusCls}`}>{batch.status}</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>Progress</span>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600 }}>{formatQty(Math.round(actual))} / {formatQty(Math.round(planned))} {displayUnit}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--gold)' }}>{pct}% Completed</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>Variance</span>
            <span style={{ fontWeight: 600, color: batch._varianceNum < 0 ? 'var(--danger)' : 'inherit' }}>
              {typeof batch._varianceNum === 'number' ? `${batch._varianceNum.toFixed(1)}%` : 'N/A'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>Overtime</span>
            <span style={{ fontWeight: 600 }}>
              {typeof batch._overtimeNum === 'number' ? `${batch._overtimeNum} hrs` : 'N/A'}
            </span>
          </div>

          <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>Remarks</span>
            <div style={{ 
              backgroundColor: 'rgba(0,0,0,0.2)', 
              padding: '12px', 
              borderRadius: '8px',
              color: batch.remarks ? 'var(--text)' : 'var(--text-muted)',
              fontStyle: batch.remarks ? 'normal' : 'italic'
            }}>
              {batch.remarks || 'None'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
