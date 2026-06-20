import { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { getVarianceClass, formatQty, getStatusClass } from '../utils/helpers';
import { Search, Filter, X } from 'lucide-react';

export default function DataPage() {
  const { allData, displayUnit, setDisplayUnit, convertQty } = useData();

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [product, setProduct] = useState('');
  const [stage, setStage] = useState('');
  const [status, setStatus] = useState('');
  const [country, setCountry] = useState('');

  const [sortConfig, setSortConfig] = useState({ key: 'dateISO', direction: 'desc' });

  // Extract unique options for dropdowns
  const options = useMemo(() => {
    const products = new Set();
    const stages = new Set();
    const statuses = new Set();
    const countries = new Set();

    allData.forEach(d => {
      if (d.product) products.add(d.product);
      if (d.stage) stages.add(d.stage);
      if (d.status) statuses.add(d.status);
      if (d.country) countries.add(d.country);
    });

    return {
      products: [...products].sort(),
      stages: [...stages].sort(),
      statuses: [...statuses].sort(),
      countries: [...countries].sort(),
    };
  }, [allData]);

  const clearFilters = () => {
    setDateFrom('');
    setDateTo('');
    setBatchNo('');
    setProduct('');
    setStage('');
    setStatus('');
    setCountry('');
  };

  const filteredData = useMemo(() => {
    let result = allData;

    if (dateFrom) {
      result = result.filter(d => d.dateISO >= dateFrom);
    }
    if (dateTo) {
      result = result.filter(d => d.dateISO <= dateTo);
    }
    if (batchNo) {
      const q = batchNo.toLowerCase();
      result = result.filter(d => d.batchNo.toLowerCase().includes(q));
    }
    if (product) {
      const q = product.toLowerCase();
      result = result.filter(d => d.product.toLowerCase().includes(q));
    }
    if (stage) {
      result = result.filter(d => d.stage === stage);
    }
    if (status) {
      result = result.filter(d => d.status === status);
    }
    if (country) {
      result = result.filter(d => d.country === country);
    }

    // Sort
    if (sortConfig.key) {
      result.sort((a, b) => {
        let valA = a[sortConfig.key];
        let valB = b[sortConfig.key];

        // Handle numeric sorting
        if (typeof valA === 'number') {
          return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
        }

        // Handle string sorting
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [allData, dateFrom, dateTo, batchNo, product, stage, status, country, sortConfig]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="page-enter">
      <div className="top-bar">
        <div>
          <h1 className="page-title">Production Data</h1>
          <p className="page-subtitle">Complete batch records with advanced filtering</p>
        </div>
      </div>

      <div className="glass-card filters-card">
        <div className="filter-group">
          <label className="filter-label">Date From</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
        </div>
        <div className="filter-group">
          <label className="filter-label">Date To</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>
        <div className="filter-group">
          <label className="filter-label">Batch No</label>
          <div style={{ position: 'relative' }}>
            <input
              className="filter-input"
              type="text"
              placeholder="Search..."
              value={batchNo}
              onChange={e => setBatchNo(e.target.value)}
              style={{ paddingLeft: '30px' }}
            />
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
          </div>
        </div>
        <div className="filter-group">
          <label className="filter-label">Product</label>
          <div style={{ position: 'relative' }}>
            <input
              className="filter-input"
              type="text"
              placeholder="Search..."
              value={product}
              onChange={e => setProduct(e.target.value)}
              style={{ paddingLeft: '30px' }}
            />
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
          </div>
        </div>
        <div className="filter-group">
          <label className="filter-label">Stage</label>
          <select className="filter-input" value={stage} onChange={e => setStage(e.target.value)}>
            <option value="">All Stages</option>
            {options.stages.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Status</label>
          <select className="filter-input" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {options.statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Country</label>
          <select className="filter-input" value={country} onChange={e => setCountry(e.target.value)}>
            <option value="">All Countries</option>
            {options.countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Display Unit</label>
          <select className="filter-input" value={displayUnit} onChange={e => setDisplayUnit(e.target.value)} style={{ borderColor: 'var(--gold)' }}>
            <option value="Units">Units (Default)</option>
            <option value="Strips">Strips / Sachets</option>
            <option value="Boxes">Boxes</option>
            <option value="Shippers">Shippers</option>
          </select>
        </div>
        {(dateFrom || dateTo || batchNo || product || stage || status || country) && (
          <button className="btn" onClick={clearFilters} style={{ marginBottom: '2px' }}>
            <X size={14} /> Clear
          </button>
        )}
      </div>

      <div className="filter-count">
        Showing <strong>{filteredData.length}</strong> of <strong>{allData.length}</strong> records
      </div>

      <div className="glass-card table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('dateISO')} className={sortConfig.key === 'dateISO' ? 'sorted' : ''}>Date</th>
              <th onClick={() => handleSort('product')} className={sortConfig.key === 'product' ? 'sorted' : ''}>Product</th>
              <th onClick={() => handleSort('country')} className={sortConfig.key === 'country' ? 'sorted' : ''}>Country</th>
              <th onClick={() => handleSort('batchNo')} className={sortConfig.key === 'batchNo' ? 'sorted' : ''}>Batch No</th>
              <th onClick={() => handleSort('stage')} className={sortConfig.key === 'stage' ? 'sorted' : ''}>Stage</th>
              <th onClick={() => handleSort('unit')} className={sortConfig.key === 'unit' ? 'sorted' : ''}>Unit</th>
              <th onClick={() => handleSort('_plannedNum')} className={sortConfig.key === '_plannedNum' ? 'sorted' : ''} style={{ textAlign: 'right' }}>Planned</th>
              <th onClick={() => handleSort('_actualNum')} className={sortConfig.key === '_actualNum' ? 'sorted' : ''} style={{ textAlign: 'right' }}>Actual</th>
              <th onClick={() => handleSort('_varianceNum')} className={sortConfig.key === '_varianceNum' ? 'sorted' : ''} style={{ textAlign: 'right' }}>Variance</th>
              <th>Status</th>
              <th>Remarks</th>
              <th>Month</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((row, i) => {
                const planned = convertQty(row.product, row._plannedNum, displayUnit);
                const actual = convertQty(row.product, row._actualNum, displayUnit);
                const variance = convertQty(row.product, row._varianceNum, displayUnit);
                
                return (
                  <tr key={`${row.batchNo}-${row.stage}-${i}`}>
                    <td>{row.dateStr}</td>
                    <td className="product-col">{row.product}</td>
                    <td>{row.country}</td>
                    <td className="batch-col">{row.batchNo}</td>
                    <td>{row.stage}</td>
                    <td>{row.unit}</td>
                    <td style={{ textAlign: 'right' }}>{planned ? formatQty(Math.round(planned)) : '-'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 500 }}>{actual ? formatQty(Math.round(actual)) : '-'}</td>
                    <td style={{ textAlign: 'right' }} className={getVarianceClass(variance, planned)}>
                      {variance ? formatQty(Math.round(variance)) : '-'}
                    </td>
                    <td>
                      <span className={`status-pill ${getStatusClass(row.status)}`}>
                        {row.status || 'Not Updated'}
                      </span>
                    </td>
                    <td className="remarks-cell" title={row.remarks}>{row.remarks || '-'}</td>
                    <td>{row.month || '-'}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="12" style={{ textAlign: 'center', padding: '40px 0' }}>
                  No records match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
