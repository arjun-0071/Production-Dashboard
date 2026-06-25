import { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { formatQty } from '../utils/helpers';
import { X } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export default function ProductModal({ productName, currentDate, onClose }) {
  const { allData, allDates, displayUnit, convertQty } = useData();

  const todayData = useMemo(() => {
    return allData.filter(d => d.product === productName && d.dateISO === currentDate);
  }, [allData, productName, currentDate]);

  const todayStats = useMemo(() => {
    let totalPlanned = 0;
    let totalActual = 0;
    let totalVariance = 0;
    let varianceCount = 0;
    let totalOvertime = 0;
    const stageTotals = {};

    todayData.forEach(batch => {
      const p = convertQty(productName, batch._plannedNum, displayUnit) || 0;
      const a = convertQty(productName, batch._actualNum, displayUnit) || 0;
      totalPlanned += p;
      totalActual += a;

      if (typeof batch._varianceNum === 'number') {
        totalVariance += batch._varianceNum;
        varianceCount++;
      }
      if (typeof batch._overtimeNum === 'number') {
        totalOvertime += batch._overtimeNum;
      }

      if (!stageTotals[batch.stage]) stageTotals[batch.stage] = { planned: 0, actual: 0 };
      stageTotals[batch.stage].planned += p;
      stageTotals[batch.stage].actual += a;
    });

    return {
      totalPlanned,
      totalActual,
      avgVariance: varianceCount > 0 ? (totalVariance / varianceCount) : 0,
      totalOvertime,
      stageTotals,
      pct: totalPlanned > 0 ? Math.min(100, Math.round((totalActual / totalPlanned) * 100)) : 0
    };
  }, [todayData, productName, displayUnit, convertQty]);

  const weekData = useMemo(() => {
    const currentIndex = allDates.indexOf(currentDate);
    if (currentIndex === -1) return [];
    
    // Get last 7 days ending at currentDate
    const startIndex = Math.max(0, currentIndex - 6);
    const last7Dates = allDates.slice(startIndex, currentIndex + 1);

    const chartData = last7Dates.map(date => {
      const dayEntries = allData.filter(d => d.product === productName && d.dateISO === date);
      let planned = 0;
      let actual = 0;
      let totalVar = 0;
      let varCount = 0;
      let overtime = 0;
      
      dayEntries.forEach(entry => {
        planned += convertQty(productName, entry._plannedNum, displayUnit) || 0;
        actual += convertQty(productName, entry._actualNum, displayUnit) || 0;
        if (typeof entry._varianceNum === 'number') {
          totalVar += entry._varianceNum;
          varCount++;
        }
        if (typeof entry._overtimeNum === 'number') {
          overtime += entry._overtimeNum;
        }
      });

      return {
        dateStr: dayEntries.length > 0 ? dayEntries[0].dateStr : date,
        planned: Math.round(planned),
        actual: Math.round(actual),
        variance: varCount > 0 ? Number((totalVar / varCount).toFixed(1)) : 0,
        overtime
      };
    });

    return chartData;
  }, [allData, allDates, currentDate, productName, convertQty, displayUnit]);

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'rgba(25, 25, 35, 0.95)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '900px',
        maxHeight: '90vh',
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
          padding: '20px 24px',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'rgba(0,0,0,0.2)'
        }}>
          <div>
            <h2 style={{ margin: 0, color: 'var(--text)', fontSize: '1.5rem' }}>{productName}</h2>
            <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Overall Production Details - {todayData.length > 0 ? todayData[0].dateStr : currentDate}
            </p>
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px', overflowY: 'auto' }}>
          
          <h3 style={{ marginTop: 0, marginBottom: '16px', color: 'var(--gold)', fontSize: '1.1rem' }}>Today's Summary</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div className="glass-card stat-card" style={{ padding: '16px', margin: 0 }}>
              <div className="stat-value">{formatQty(Math.round(todayStats.totalActual))}</div>
              <div className="stat-label">Total Produced ({displayUnit})</div>
            </div>
            <div className="glass-card stat-card" style={{ padding: '16px', margin: 0 }}>
              <div className="stat-value">{formatQty(Math.round(todayStats.totalPlanned))}</div>
              <div className="stat-label">Total Planned ({displayUnit})</div>
            </div>
            <div className="glass-card stat-card" style={{ padding: '16px', margin: 0 }}>
              <div className="stat-value">{todayStats.avgVariance.toFixed(1)}</div>
              <div className="stat-label">Avg Variance</div>
            </div>
            <div className="glass-card stat-card" style={{ padding: '16px', margin: 0 }}>
              <div className="stat-value">{todayStats.totalOvertime}</div>
              <div className="stat-label">Total Overtime (hrs)</div>
            </div>
          </div>

          <div className="progress-wrap" style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Overall Progress</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text)' }}>{todayStats.pct}%</span>
            </div>
            <div className="progress-track" style={{ height: '8px' }}>
              <div className="progress-fill" style={{ width: `${todayStats.pct}%`, height: '100%' }}></div>
            </div>
          </div>

          {Object.keys(todayStats.stageTotals).length > 0 && (
            <>
              <h3 style={{ marginTop: 0, marginBottom: '16px', color: 'var(--gold)', fontSize: '1.1rem' }}>Stages Overview</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {Object.entries(todayStats.stageTotals).map(([stage, totals]) => {
                  const stPct = totals.planned > 0 ? Math.min(100, Math.round((totals.actual / totals.planned) * 100)) : 0;
                  return (
                    <div key={stage} style={{ backgroundColor: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontWeight: 600, marginBottom: '12px', fontSize: '1.05rem' }}>{stage}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Actual</span>
                        <span style={{ fontWeight: 500 }}>{formatQty(Math.round(totals.actual))}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Planned</span>
                        <span style={{ fontWeight: 500 }}>{formatQty(Math.round(totals.planned))}</span>
                      </div>
                      <div className="progress-track" style={{ height: '4px' }}>
                        <div className="progress-fill" style={{ width: `${stPct}%`, height: '100%' }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <h3 style={{ marginTop: 0, marginBottom: '16px', color: 'var(--gold)', fontSize: '1.1rem' }}>Last 7 Days Trends</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Production Chart */}
            <div style={{ height: '250px', width: '100%', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px', boxSizing: 'border-box' }}>
              <div style={{ marginBottom: '12px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Production (Planned vs Actual)</div>
              {weekData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weekData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="dateStr" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => formatQty(val)} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(30, 30, 40, 0.95)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)' }}
                      itemStyle={{ color: 'var(--text)' }}
                      formatter={(value) => [`${formatQty(value)} ${displayUnit}`, undefined]}
                    />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                    <Line type="monotone" dataKey="planned" name="Planned" stroke="var(--text-muted)" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="actual" name="Actual" stroke="var(--gold)" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  No historical data available.
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
              {/* Variance Chart */}
              <div style={{ height: '220px', width: '100%', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px', boxSizing: 'border-box' }}>
                <div style={{ marginBottom: '12px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Average Variance</div>
                {weekData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                      <XAxis dataKey="dateStr" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'rgba(30, 30, 40, 0.95)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)' }}
                        itemStyle={{ color: 'var(--text)' }}
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      />
                      <Bar dataKey="variance" name="Variance" fill="#8884d8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    No historical data available.
                  </div>
                )}
              </div>

              {/* Overtime Chart */}
              <div style={{ height: '220px', width: '100%', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px', boxSizing: 'border-box' }}>
                <div style={{ marginBottom: '12px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Overtime (hrs)</div>
                {weekData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                      <XAxis dataKey="dateStr" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'rgba(30, 30, 40, 0.95)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)' }}
                        itemStyle={{ color: 'var(--text)' }}
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      />
                      <Bar dataKey="overtime" name="Overtime" fill="#ffc658" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    No historical data available.
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
