import { useMemo } from 'react';
import { useData } from '../context/DataContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell,
  LineChart, Line, PieChart, Pie, Legend
} from 'recharts';
import { Activity, Globe, BarChart3, Clock } from 'lucide-react';

export default function AnalysisPage() {
  const { allData, displayUnit, convertQty } = useData();

  const chartsData = useMemo(() => {
    // 1. Production by Tablet (Product)
    const prodMap = new Map();
    // 2. Trend by Date
    const trendMap = new Map();
    // 3. Country Distribution
    const countryMap = new Map();
    // 4. Overtime by Date
    const overtimeMap = new Map();

    allData.forEach(d => {
      const actualConverted = convertQty(d.product, d._actualNum, displayUnit);
      const plannedConverted = convertQty(d.product, d._plannedNum, displayUnit);

      // Product
      if (d.product) {
        prodMap.set(d.product, (prodMap.get(d.product) || 0) + actualConverted);
      }
      
      // Trend & Overtime
      if (d.dateStr && d.dateStr !== '—') {
        const entry = trendMap.get(d.dateStr) || { date: d.dateStr, actual: 0, planned: 0, _sort: d.dateISO };
        entry.actual += actualConverted;
        entry.planned += plannedConverted;
        trendMap.set(d.dateStr, entry);

        const otEntry = overtimeMap.get(d.dateStr) || { date: d.dateStr, overtime: 0, _sort: d.dateISO };
        otEntry.overtime += d._overtimeNum || 0;
        overtimeMap.set(d.dateStr, otEntry);
      }

      // Country
      if (d.country) {
        countryMap.set(d.country, (countryMap.get(d.country) || 0) + 1);
      }
    });

    const products = [...prodMap.entries()].map(([name, val]) => ({ name, value: Math.round(val) })).sort((a,b) => b.value - a.value);
    const trend = [...trendMap.values()].map(t => ({ ...t, actual: Math.round(t.actual), planned: Math.round(t.planned) })).sort((a,b) => a._sort.localeCompare(b._sort));
    const countries = [...countryMap.entries()].map(([name, val]) => ({ name, value: val })).sort((a,b) => b.value - a.value);
    const overtime = [...overtimeMap.values()].sort((a,b) => a._sort.localeCompare(b._sort));

    return { products, trend, countries, overtime };
  }, [allData, displayUnit, convertQty]);

  // Colors
  const COLORS = ['#D4AF37', '#800020', '#5B9BD5', '#E8903E', '#9B7DC7', '#4ADE80', '#FACC15', '#F87171', '#6B6B7B', '#A88420'];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'rgba(12,12,18,0.95)', border: '1px solid var(--border-gold)', padding: '10px 14px', borderRadius: '8px', backdropFilter: 'blur(10px)', fontSize: '0.75rem' }}>
          <p style={{ margin: '0 0 6px', fontWeight: 600, color: 'var(--gold)' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ margin: '2px 0', color: entry.color || '#fff' }}>
              {entry.name}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page-enter">
      <div className="top-bar">
        <div>
          <h1 className="page-title">Production Analysis</h1>
          <p className="page-subtitle">Visual insights and metrics overview</p>
        </div>
      </div>

      <div className="charts-grid">
        
        {/* 1. Production by Tablet */}
        <div className="glass-card chart-card">
          <h3 className="chart-title"><BarChart3 /> Production by Tablet</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartsData.products} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={11} tickFormatter={val => (val / 1000000).toFixed(1) + 'M'} />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.5)" fontSize={10} width={130} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                <Bar dataKey="value" name="Actual Qty" radius={[0, 4, 4, 0]}>
                  {chartsData.products.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Daily Production Trend */}
        <div className="glass-card chart-card">
          <h3 className="chart-title"><Activity /> Daily Production Trend</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartsData.trend} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={10} angle={-45} textAnchor="end" tickFormatter={str => str.substring(0,6)} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} tickFormatter={val => (val / 1000000).toFixed(1) + 'M'} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} iconType="rect" wrapperStyle={{ fontSize: '11px', color: 'var(--text-secondary)' }} />
                <Line type="monotone" dataKey="actual" name="Actual" stroke="var(--gold)" strokeWidth={3} dot={{r:3, fill:'var(--gold)'}} activeDot={{r:6}} />
                <Line type="monotone" dataKey="planned" name="Planned" stroke="var(--maroon-400)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Country-wise Production */}
        <div className="glass-card chart-card">
          <h3 className="chart-title"><Globe /> Country-wise Batches</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartsData.countries}
                  cx="50%" cy="50%"
                  innerRadius={80}
                  outerRadius={130}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {chartsData.countries.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" iconType="square" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Overtime Graph Each Day */}
        <div className="glass-card chart-card">
          <h3 className="chart-title"><Clock /> Overtime Graph Each Day</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartsData.overtime} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={10} angle={-45} textAnchor="end" tickFormatter={str => str.substring(0,6)} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                <Bar dataKey="overtime" name="Overtime (Hours)" fill="var(--maroon-400)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
