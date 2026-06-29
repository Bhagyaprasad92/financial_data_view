import { memo } from 'react';

const COLUMNS = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'date', label: 'Date', width: 180 },
    { key: 'merchant', label: 'Merchant', width: 160 },
    { key: 'category', label: 'Category', width: 140 },
    { key: 'amount', label: 'Amount', width: 120 },
    { key: 'status', label: 'Status', width: 110 },
    { key: 'description', label: 'Description', width: 220 },
];

export { COLUMNS };

const GridHeader = memo(function GridHeader({ sortConfig, onSort, pinnedColumns, onTogglePin }) {
    return (
        <div className="grid-header">
            <div className="grid-header-row">
                {COLUMNS.map((col, idx) => {
                    const isPinned = pinnedColumns.has(col.key);
                    const sortIndicator = sortConfig.key === col.key
                        ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼')
                        : '';

                    return (
                        <div
                            key={col.key}
                            className={`grid-header-cell ${isPinned ? 'pinned-column' : ''}`}
                            style={{ width: col.width, minWidth: col.width }}
                            data-test-id={`header-${col.key}`}
                            onClick={() => onSort(col.key)}
                        >
                            <span className="header-label">
                                {col.label}
                                <span className="sort-indicator">{sortIndicator}</span>
                            </span>
                            {(col.key === 'id' || col.key === 'date') && (
                                <button
                                    className={`pin-btn ${isPinned ? 'pinned' : ''}`}
                                    data-test-id={`pin-column-${col.key}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onTogglePin(col.key);
                                    }}
                                    title={isPinned ? 'Unpin column' : 'Pin column'}
                                >
                                    📌
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
});

export default GridHeader;
