import { useState, useEffect, useCallback } from 'react';
import VirtualGrid from './components/VirtualGrid';
import DebugPanel from './components/DebugPanel';
import { useGridState } from './hooks/useGridState';
import './App.css';

export default function App() {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrollInfo, setScrollInfo] = useState({
    firstVisibleRow: 0,
    renderedCount: 0
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const files = [
          '/transactions-part1.json',
          '/transactions-part2.json',
          '/transactions-part3.json',
          '/transactions-part4.json'
        ];

        const responses = await Promise.all(
          files.map(file =>
            fetch(file).then(res => {
              if (!res.ok) {
                throw new Error(`Failed to load ${file} (HTTP ${res.status})`);
              }
              return res.json();
            })
          )
        );

        const mergedData = responses.flat();

        setRawData(mergedData);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const {
    processedData,
    totalRawCount,
    filteredCount,
    sortConfig,
    filterText,
    statusFilter,
    selectedRows,
    pinnedColumns,
    handleSort,
    handleFilterChange,
    handleStatusFilter,
    handleSelect,
    handleCellEdit,
    togglePin,
  } = useGridState(rawData);

  const handleScrollInfo = useCallback((info) => {
    setScrollInfo(info);
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <h2>Loading Financial Data</h2>
        <p>Preparing 1,000,000 transaction records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <h2>Failed to Load Data</h2>
        <p>{error}</p>
        <p>Run <code>npm run generate-data</code> first.</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <h1>💹 FinGrid Pro</h1>
          <span className="header-subtitle">
            High-Performance Financial Data Grid
          </span>
        </div>
      </header>

      <div className="toolbar">
        <div className="toolbar-section">
          <div className="filter-group">
            <label className="filter-label">Merchant Filter</label>
            <input
              type="text"
              className="filter-input"
              data-test-id="filter-merchant"
              placeholder="Search merchants..."
              value={filterText}
              onChange={(e) => handleFilterChange(e.target.value)}
            />
          </div>

          <div className="filter-count-wrapper">
            <span className="filter-count" data-test-id="filter-count">
              Showing {filteredCount.toLocaleString()} of{' '}
              {totalRawCount.toLocaleString()} rows
            </span>
          </div>
        </div>

        <div className="toolbar-section">
          <span className="quick-filter-label">Quick Filters:</span>
          {['Completed', 'Pending', 'Failed'].map(status => (
            <button
              key={status}
              className={`quick-filter-btn status-btn-${status.toLowerCase()} ${
                statusFilter === status ? 'active' : ''
              }`}
              data-test-id={`quick-filter-${status}`}
              onClick={() => handleStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <main className="grid-container">
        <VirtualGrid
          data={processedData}
          sortConfig={sortConfig}
          onSort={handleSort}
          selectedRows={selectedRows}
          onSelect={handleSelect}
          onCellEdit={handleCellEdit}
          pinnedColumns={pinnedColumns}
          onTogglePin={togglePin}
          onScrollInfo={handleScrollInfo}
        />
      </main>

      <DebugPanel
        firstVisibleRow={scrollInfo.firstVisibleRow}
        totalRows={processedData.length}
        renderedRows={scrollInfo.renderedCount}
      />
    </div>
  );
}