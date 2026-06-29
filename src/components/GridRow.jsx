import { memo, useState, useCallback, useRef, useEffect } from 'react';
import { COLUMNS } from './GridHeader';

const GridRow = memo(function GridRow({
    row,
    rowIndex,
    isSelected,
    onSelect,
    onCellEdit,
    pinnedColumns,
}) {
    const [editingCell, setEditingCell] = useState(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (editingCell && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [editingCell]);

    const handleDoubleClick = useCallback((col) => {
        setEditingCell(col);
    }, []);

    const handleEditComplete = useCallback((col, value) => {
        onCellEdit(row.id, col, value);
        setEditingCell(null);
    }, [row.id, onCellEdit]);

    const handleKeyDown = useCallback((e, col) => {
        if (e.key === 'Enter') {
            handleEditComplete(col, e.target.value);
        } else if (e.key === 'Escape') {
            setEditingCell(null);
        }
    }, [handleEditComplete]);

    const handleClick = useCallback((e) => {
        onSelect(row.id, e.ctrlKey || e.metaKey);
    }, [row.id, onSelect]);

    const formatCell = (col, value) => {
        if (col === 'amount') {
            return `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
        if (col === 'date') {
            return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        }
        return String(value);
    };

    return (
        <div
            className={`grid-row ${isSelected ? 'selected' : ''} ${row.status === 'Failed' ? 'row-failed' : row.status === 'Pending' ? 'row-pending' : ''}`}
            data-test-id={`virtual-row-${row.id}`}
            data-selected={isSelected ? 'true' : undefined}
            onClick={handleClick}
            style={{ height: 40 }}
        >
            {COLUMNS.map((col) => {
                const isPinned = pinnedColumns.has(col.key);
                const cellValue = row[col.key];
                const isEditing = editingCell === col.key;

                return (
                    <div
                        key={col.key}
                        className={`grid-cell ${isPinned ? 'pinned-column' : ''} ${col.key === 'status' ? `status-${row.status.toLowerCase()}` : ''}`}
                        style={{ width: col.width, minWidth: col.width }}
                        data-test-id={`cell-${rowIndex}-${col.key}`}
                        onDoubleClick={() => handleDoubleClick(col.key)}
                    >
                        {isEditing ? (
                            <input
                                ref={inputRef}
                                className="cell-edit-input"
                                defaultValue={cellValue}
                                onBlur={(e) => handleEditComplete(col.key, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, col.key)}
                            />
                        ) : (
                            <span className="cell-text">{formatCell(col.key, cellValue)}</span>
                        )}
                    </div>
                );
            })}
        </div>
    );
});

export default GridRow;
