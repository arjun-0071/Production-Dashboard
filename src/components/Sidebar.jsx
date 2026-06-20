import { useData } from '../context/DataContext';
import { Home, Factory, BarChart2, PackageSearch, Upload } from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage }) {
  const { allData } = useData();

  const handleNav = (page) => setCurrentPage(page);

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <svg viewBox="0 0 36 36" fill="none" style={{ width: '100%', height: '100%' }}>
          <rect x="2" y="2" width="32" height="32" rx="8" stroke="url(#logoGrad)" strokeWidth="2"/>
          <text x="18" y="24" textAnchor="middle" fill="url(#logoGrad)" fontFamily="Inter" fontWeight="800" fontSize="16">N</text>
          <defs>
            <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36">
              <stop stopColor="#D4AF37"/>
              <stop offset="1" stopColor="#800020"/>
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="sidebar-nav">
        <button 
          className={`nav-btn ${currentPage === 'home' ? 'active' : ''}`}
          onClick={() => handleNav('home')}
        >
          <Home />
          <div className="tooltip">Home</div>
        </button>

        <button 
          className={`nav-btn ${currentPage === 'data' ? 'active' : ''}`}
          onClick={() => handleNav('data')}
        >
          <Factory />
          <div className="tooltip">Production Data</div>
        </button>

        <button 
          className={`nav-btn ${currentPage === 'analysis' ? 'active' : ''}`}
          onClick={() => handleNav('analysis')}
        >
          <BarChart2 />
          <div className="tooltip">Analysis</div>
        </button>

        <button 
          className={`nav-btn ${currentPage === 'packing' ? 'active' : ''}`}
          onClick={() => handleNav('packing')}
        >
          <PackageSearch />
          <div className="tooltip">Master Packing</div>
        </button>
      </div>
    </nav>
  );
}
