import { createContext, useContext, useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { parseExcelDate, formatDate, toISODate, dateKey, parseNum } from '../utils/helpers';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [allData, setAllData] = useState([]);
  const [packingData, setPackingData] = useState([]);
  const [packingMap, setPackingMap] = useState(new Map());
  const [allDates, setAllDates] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [fileName, setFileName] = useState('');
  const [lastFile, setLastFile] = useState(null);
  const [displayUnit, setDisplayUnit] = useState('Units');

  const processWorkbook = useCallback((wb) => {
    // Parse ENTRY sheet
    const entrySheet = wb.Sheets[wb.SheetNames[0]];
    const rawEntry = XLSX.utils.sheet_to_json(entrySheet, { header: 1, raw: false });

    const parsed = [];
    for (let i = 1; i < rawEntry.length; i++) {
      const row = rawEntry[i];
      if (!row || !row.some(v => v !== undefined && v !== null && v !== '')) continue;

      const monthHint = row[15]; // MONTH column for date disambiguation
      const parsedDate = parseExcelDate(row[0], monthHint);

      parsed.push({
        date: parsedDate,
        dateStr: parsedDate ? formatDate(parsedDate) : String(row[0] || ''),
        dateISO: parsedDate ? toISODate(parsedDate) : '',
        product: String(row[1] || '').trim(),
        country: String(row[2] || '').trim(),
        batchNo: String(row[3] || '').trim(),
        stage: String(row[4] || '').trim(),
        unit: String(row[5] || '').trim(),
        stdBatchSize: row[6] || '',
        noBatches: row[7] || '',
        plannedQty: row[8] || '',
        actualQty: row[9] || '',
        variance: row[10] || '',
        overtime: row[11] || '',
        manpower: row[12] || '',
        status: String(row[13] || '').trim().toUpperCase(),
        remarks: String(row[14] || '').trim(),
        month: String(row[15] || '').trim(),
        _plannedNum: parseNum(row[8]),
        _actualNum: parseNum(row[9]),
        _varianceNum: parseNum(row[10]),
        _overtimeNum: parseNum(row[11]),
      });
    }

    // Build sorted unique dates
    const dateMap = new Map();
    parsed.forEach(d => {
      if (d.date) {
        const k = dateKey(d.date);
        if (!dateMap.has(k)) dateMap.set(k, d.date);
      }
    });
    const sortedDates = [...dateMap.entries()]
      .sort((a, b) => a[1] - b[1])
      .map(e => e[0]);

    // Parse MASTER PACKING
    let packing = [];
    const pMap = new Map();
    if (wb.SheetNames.includes('MASTER PACKING')) {
      const packSheet = wb.Sheets['MASTER PACKING'];
      const rawPack = XLSX.utils.sheet_to_json(packSheet, { header: 1, raw: false });
      for (let i = 1; i < rawPack.length; i++) {
        const row = rawPack[i];
        if (!row || !row[0]) continue;
        const productName = String(row[0] || '').trim();
        const packObj = {
          productName,
          dosageForm: row[1] || '',
          unitType: row[2] || '',
          primaryPack: row[3] || '',
          unitsPerStrip: row[4] || '',
          stripsPerBox: row[5] || '',
          unitsPerBox: row[6] || '',
          boxesPerShipper: row[7] || '',
          unitsPerShipper: row[8] || '',
          remarks: row[9] || '',
          _unitsPerStrip: parseNum(row[4]),
          _unitsPerBox: parseNum(row[6]),
          _unitsPerShipper: parseNum(row[8]),
        };
        packing.push(packObj);
        pMap.set(productName, packObj);
      }
    }

    setAllData(parsed);
    setAllDates(sortedDates);
    setPackingData(packing);
    setPackingMap(pMap);
    setIsLoaded(true);
  }, []);

  const loadFile = useCallback((file) => {
    setLastFile(file);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      processWorkbook(workbook);
    };
    reader.readAsArrayBuffer(file);
  }, [processWorkbook]);

  const reloadFile = useCallback(() => {
    if (lastFile) loadFile(lastFile);
  }, [lastFile, loadFile]);

  const convertQty = useCallback((productName, qty, unitType) => {
    if (!qty) return 0;
    if (unitType === 'Units') return qty;
    
    const pack = packingMap.get(productName);
    if (!pack) return qty; // Fallback to base units

    if (unitType === 'Strips' && pack._unitsPerStrip) return qty / pack._unitsPerStrip;
    if (unitType === 'Boxes' && pack._unitsPerBox) return qty / pack._unitsPerBox;
    if (unitType === 'Shippers' && pack._unitsPerShipper) return qty / pack._unitsPerShipper;

    return qty; // Fallback
  }, [packingMap]);

  const value = {
    allData,
    packingData,
    packingMap,
    allDates,
    isLoaded,
    fileName,
    displayUnit,
    setDisplayUnit,
    convertQty,
    loadFile,
    reloadFile,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
