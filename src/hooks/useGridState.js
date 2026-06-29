import { useState, useCallback, useMemo, useRef } from 'react';

export function useGridState(rawData) {
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [filterText, setFilterText] = useState('');
    const [statusFilter, setStatusFilter] = useState(null);
    const [selectedRows, setSelectedRows] = useState(new Set());
    const [editedCells, setEditedCells] = useState(new Map());
    const [pinnedColumns, setPinnedColumns] = useState(new Set());
    const debounceRef = useRef(null);
    const [debouncedFilter, setDebouncedFilter] = useState('');

    const handleFilterChange = useCallback((value) => {
        setFilterText(value);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            setDebouncedFilter(value);
        }, 300);
    }, []);

    const handleStatusFilter = useCallback((status) => {
        setStatusFilter(prev => prev === status ? null : status);
    }, []);

    const handleSort = useCallback((key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }));
    }, []);

    const handleSelect = useCallback((rowId, ctrlKey) => {
        setSelectedRows(prev => {
            const next = new Set(ctrlKey ? prev : []);
            if (next.has(rowId)) {
                next.delete(rowId);
            } else {
                next.add(rowId);
            }
            return next;
        });
    }, []);

    const handleCellEdit = useCallback((rowId, column, value) => {
        setEditedCells(prev => {
            const next = new Map(prev);
            next.set(`${rowId}-${column}`, value);
            return next;
        });
    }, []);

    const togglePin = useCallback((column) => {
        setPinnedColumns(prev => {
            const next = new Set(prev);
            if (next.has(column)) {
                next.delete(column);
            } else {
                next.add(column);
            }
            return next;
        });
    }, []);

    // Apply edits to data
    const dataWithEdits = useMemo(() => {
        if (editedCells.size === 0) return rawData;
        return rawData.map(row => {
            const edited = {};
            let hasEdits = false;
            for (const [key, value] of editedCells) {
                const [id, col] = key.split('-');
                if (parseInt(id) === row.id) {
                    edited[col] = value;
                    hasEdits = true;
                }
            }
            return hasEdits ? { ...row, ...edited } : row;
        });
    }, [rawData, editedCells]);

    // Filter
    const filteredData = useMemo(() => {
        let data = dataWithEdits;
        if (debouncedFilter) {
            const lower = debouncedFilter.toLowerCase();
            data = data.filter(row => row.merchant.toLowerCase().includes(lower));
        }
        if (statusFilter) {
            data = data.filter(row => row.status === statusFilter);
        }
        return data;
    }, [dataWithEdits, debouncedFilter, statusFilter]);

    // Sort
    const processedData = useMemo(() => {
        if (!sortConfig.key) return filteredData;
        const sorted = [...filteredData];
        const { key, direction } = sortConfig;
        sorted.sort((a, b) => {
            const aVal = a[key];
            const bVal = b[key];
            if (aVal < bVal) return direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return direction === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [filteredData, sortConfig]);

    return {
        processedData,
        totalRawCount: rawData.length,
        filteredCount: filteredData.length,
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
    };
}
