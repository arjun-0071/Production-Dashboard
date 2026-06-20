import { useData } from '../context/DataContext';
import { PackageSearch } from 'lucide-react';

export default function PackingPage() {
  const { packingData } = useData();

  return (
    <div className="page-enter">
      <div className="top-bar">
        <div>
          <h1 className="page-title">Master Packing Reference</h1>
          <p className="page-subtitle">Product packing specifications and configurations</p>
        </div>
      </div>

      <div className="glass-card table-scroll">
        <table className="packing-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Dosage Form</th>
              <th>Unit Type</th>
              <th>Primary Pack</th>
              <th>Units/Strip</th>
              <th>Strips/Box</th>
              <th>Units/Box</th>
              <th>Boxes/Shipper</th>
              <th>Units/Shipper</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {packingData.length > 0 ? (
              packingData.map((row, i) => (
                <tr key={i}>
                  <td>{row.productName}</td>
                  <td>{row.dosageForm}</td>
                  <td>{row.unitType}</td>
                  <td>{row.primaryPack}</td>
                  <td>{row.unitsPerStrip}</td>
                  <td>{row.stripsPerBox}</td>
                  <td>{row.unitsPerBox}</td>
                  <td>{row.boxesPerShipper}</td>
                  <td>{row.unitsPerShipper}</td>
                  <td className="remarks-cell" title={row.remarks}>{row.remarks}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="empty-state">
                  <PackageSearch />
                  <h3>No Packing Data Available</h3>
                  <p>Ensure the MASTER PACKING sheet exists in the uploaded Excel file.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
