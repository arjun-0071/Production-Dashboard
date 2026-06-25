import { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { formatQty, getStatusClass } from '../utils/helpers';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import ProductModal from '../components/ProductModal';
import BatchModal from '../components/BatchModal';

export default function HomePage() {
  const { allData, allDates, isLoaded, displayUnit, setDisplayUnit, convertQty } = useData();
  const [currentDateIndex, setCurrentDateIndex] = useState(allDates.length - 1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);

  const currentDate = allDates[currentDateIndex] || null;

  const dayData = useMemo(() => {
    if (!currentDate) return [];
    return allData.filter(d => d.dateISO === currentDate);
  }, [allData, currentDate]);

  const summary = useMemo(() => {
    if (!dayData.length) return { total: 0, running: 0, completed: 0, products: 0, stages: 0, meanVariance: 0 };
    
    let running = 0;
    let completed = 0;
    let totalVariance = 0;
    let varianceCount = 0;
    const prodSet = new Set();
    const stageSet = new Set();

    dayData.forEach(d => {
      const st = getStatusClass(d.status);
      if (st === 'running') running++;
      if (st === 'completed') completed++;
      prodSet.add(d.product);
      stageSet.add(d.stage);
      
      if (typeof d._varianceNum === 'number') {
        totalVariance += d._varianceNum;
        varianceCount++;
      }
    });

    const meanVariance = varianceCount > 0 ? (totalVariance / varianceCount) : 0;

    return {
      total: dayData.length,
      running,
      completed,
      products: prodSet.size,
      stages: stageSet.size,
      meanVariance
    };
  }, [dayData]);

  const groupedData = useMemo(() => {
    const productMap = new Map();
    dayData.forEach(d => {
      if (!productMap.has(d.product)) productMap.set(d.product, new Map());
      const statusMap = productMap.get(d.product);
      
      const statusGroup = d.status || 'Not Updated';
      
      if (!statusMap.has(statusGroup)) statusMap.set(statusGroup, []);
      statusMap.get(statusGroup).push(d);
    });
    
    const result = [];
    Array.from(productMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).forEach(([productName, statusMap]) => {
      const statuses = Array.from(statusMap.entries()).sort((a,b) => {
        // Custom sort order for statuses: Completed, Running, Collection, Not Updated, others
        const getWeight = (s) => {
          const cls = getStatusClass(s);
          if (cls === 'completed') return 1;
          if (cls === 'running') return 2;
          if (cls === 'collection') return 3;
          if (cls === 'not-updated') return 5;
          return 4;
        };
        return getWeight(a[0]) - getWeight(b[0]);
      });
      // We need a sample batch just to get the country name
      const sampleBatch = statuses[0]?.[1][0] || {};
      result.push({ productName, statuses, country: sampleBatch.country });
    });
    return result;
  }, [dayData]);

  if (!isLoaded) return null;

  return (
    <div className="page-enter">
      <div className="top-bar">
        <div>
          <h1 className="page-title">Today's Production</h1>
          <p className="page-subtitle">Real-time batch tracking & progress</p>
        </div>
      </div>

      <div className="home-date-bar">
        <button 
          className="date-nav-btn" 
          onClick={() => setCurrentDateIndex(prev => Math.max(0, prev - 1))}
          disabled={currentDateIndex <= 0}
        >
          <ChevronLeft size={18} />
        </button>
        <button 
          className="date-nav-btn" 
          onClick={() => setCurrentDateIndex(prev => Math.min(allDates.length - 1, prev + 1))}
          disabled={currentDateIndex >= allDates.length - 1}
        >
          <ChevronRight size={18} />
        </button>
        <div className="glass-card date-display" style={{ padding: '8px 24px', flexShrink: 0 }}>
          {dayData.length > 0 ? dayData[0].dateStr : 'No Date Selected'}
        </div>
        <select 
          className="filter-input" 
          value={displayUnit} 
          onChange={e => setDisplayUnit(e.target.value)} 
          style={{ borderColor: 'var(--gold)', marginLeft: 'auto' }}
        >
          <option value="Units">Units (Default)</option>
          <option value="Strips">Strips / Sachets</option>
          <option value="Boxes">Boxes</option>
          <option value="Shippers">Shippers</option>
        </select>
      </div>

      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div className="stat-value">{summary.total}</div>
          <div className="stat-label">Total Entries</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value">{summary.running}</div>
          <div className="stat-label">Running</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value">{summary.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value">{summary.products}</div>
          <div className="stat-label">Products</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value">{summary.meanVariance.toFixed(1)}</div>
          <div className="stat-label">Avg Variance</div>
        </div>
      </div>

      <div className="section-header">
        <h2>In Production</h2>
        <span className="status-tag running">{summary.total} ENTRIES</span>
      </div>

      {groupedData.length > 0 ? (
        groupedData.map(({ productName, statuses, country }) => (
          <div key={productName} className="product-group">
            <h3 
              className="product-name" 
              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', transition: 'color 0.2s' }} 
              onClick={() => setSelectedProduct(productName)}
              title="Click for product details"
              onMouseOver={(e) => e.currentTarget.style.color = 'var(--gold)'}
              onMouseOut={(e) => e.currentTarget.style.color = 'var(--text)'}
            >
              {productName}
              <span className="country-chip">{country || 'Unknown'}</span>
            </h3>

            {statuses.map(([statusName, batches]) => (
              <div key={statusName} className="status-group" style={{ marginBottom: '24px' }}>
                <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className={`status-pill ${getStatusClass(statusName)}`}>
                    {statusName}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {batches.length} {batches.length === 1 ? 'batch' : 'batches'}
                  </span>
                </div>
                
                <div className="batch-grid">
                  {batches.map((batch, idx) => {
                    const statusCls = getStatusClass(batch.status);
                    const isCompleted = statusCls === 'completed';
                    
                    const planned = convertQty(batch.product, batch._plannedNum, displayUnit);
                    const actual = convertQty(batch.product, batch._actualNum, displayUnit);
                    const pct = planned > 0 ? Math.min(100, Math.round((actual / planned) * 100)) : 0;
                    
                    return (
                      <div 
                        key={idx} 
                        className={`batch-card ${isCompleted ? 'completed-style' : ''}`}
                        onClick={() => setSelectedBatch(batch)}
                        style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                        onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.15)'; }}
                        onMouseOut={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
                      >
                        <div className="batch-top">
                          <div className="batch-info">
                            <span className="batch-no">{batch.batchNo}</span>
                            <span className="batch-stage-tag">{batch.stage}</span>
                          </div>
                          <span className="batch-unit">{batch.unit}</span>
                        </div>

                        {isCompleted ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px' }}>
                            <div className="check-icon"><CheckCircle2 /></div>
                            <div className="completed-qty">
                              {formatQty(Math.round(actual))} / {formatQty(Math.round(planned))}
                            </div>
                          </div>
                        ) : (
                          <div className="progress-wrap">
                            <div className="progress-track">
                              <div className="progress-fill" style={{ width: `${pct}%` }}></div>
                            </div>
                            <div className="progress-meta">
                              <span className="progress-qty">{formatQty(Math.round(actual))} / {formatQty(Math.round(planned))}</span>
                              <span className="progress-pct">{pct}%</span>
                            </div>
                          </div>
                        )}

                        {batch.remarks && (
                          <div className="batch-remarks">{batch.remarks}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ))
      ) : (
        <div className="empty-state">
          <h3>No records for this date</h3>
        </div>
      )}

      {selectedProduct && (
        <ProductModal 
          productName={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          currentDate={currentDate} 
        />
      )}

      {selectedBatch && (
        <BatchModal 
          batch={selectedBatch}
          onClose={() => setSelectedBatch(null)}
        />
      )}
    </div>
  );
}
