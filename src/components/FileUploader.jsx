import { useState } from 'react';
import { useData } from '../context/DataContext';
import { UploadCloud } from 'lucide-react';

export default function FileUploader() {
  const { loadFile } = useData();
  const [isDragover, setIsDragover] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragover(false);
    if (e.dataTransfer.files.length) {
      loadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files.length) {
      loadFile(e.target.files[0]);
    }
  };

  return (
    <div className="file-overlay">
      <div className="file-card">
        <h1>NaxCuure Dashboard</h1>
        <p className="subtitle">Premium analytical production suite</p>
        
        <div 
          className={`drop-zone ${isDragover ? 'dragover' : ''}`}
          onClick={() => document.getElementById('file-upload').click()}
          onDragOver={e => { e.preventDefault(); setIsDragover(true); }}
          onDragLeave={() => setIsDragover(false)}
          onDrop={handleDrop}
        >
          <UploadCloud className="icon" size={44} strokeWidth={1.5} />
          <div className="drop-zone-text">
            Drag & drop your <strong>.xlsx</strong> file here<br/>
            or <span>click to browse</span>
          </div>
          <input 
            type="file" 
            id="file-upload" 
            accept=".xlsx,.xls" 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
}
