import { useState } from 'react';
import { useData } from './context/DataContext';
import Sidebar from './components/Sidebar';
import FileUploader from './components/FileUploader';
import HomePage from './pages/HomePage';
import DataPage from './pages/DataPage';
import AnalysisPage from './pages/AnalysisPage';
import PackingPage from './pages/PackingPage';
import { RefreshCw } from 'lucide-react';

export default function AppLayout() {
  const { isLoaded, allData, reloadFile } = useData();
  const [currentPage, setCurrentPage] = useState('home');

  if (!isLoaded) {
    return (
      <div className="app-layout">
        <div className="app-bg"></div>
        <div className="noise-overlay"></div>
        <FileUploader />
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Background System */}
      <div className="app-bg"></div>
      <div className="noise-overlay"></div>

      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      <main className="main-content">
        {/* Global actions */}
        <div style={{ position: 'absolute', top: '24px', right: '28px', display: 'flex', gap: '12px', zIndex: 50 }}>
          <div className="data-badge glass-card" style={{ padding: '6px 12px' }}>
            <div className="pulse-dot"></div>
            {allData.length} records active
          </div>
          <button className="btn" onClick={reloadFile}>
            <RefreshCw size={14} /> Reload Data
          </button>
        </div>

        {currentPage === 'home' && <HomePage />}
        {currentPage === 'data' && <DataPage />}
        {currentPage === 'analysis' && <AnalysisPage />}
        {currentPage === 'packing' && <PackingPage />}
      </main>
    </div>
  );
}
