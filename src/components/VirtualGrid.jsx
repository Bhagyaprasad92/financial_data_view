import { useRef, useCallback } from 'react';
import { useVirtualScroll } from '../hooks/useVirtualScroll';
import GridHeader from './GridHeader';
import GridRow from './GridRow';

const CONTAINER_HEIGHT = 600;

export default function VirtualGrid({
    data,
    sortConfig,
    onSort,
    selectedRows,
    onSelect,
    onCellEdit,
    pinnedColumns,
    onTogglePin,
    onScrollInfo,
}) {
    const scrollContainerRef = useRef(null);
    const {
        startIndex,
        endIndex,
        offsetY,
        totalHeight,
        handleScroll: baseHandleScroll,
        firstVisibleRow,
        ROW_HEIGHT,
    } = useVirtualScroll(data.length, CONTAINER_HEIGHT);

    const renderedCount = endIndex - startIndex;

    const handleScroll = useCallback((e) => {
        baseHandleScroll(e);
        const scrollTop = e.target.scrollTop;
        const firstVisible = Math.floor(scrollTop / ROW_HEIGHT);
        if (onScrollInfo) {
            onScrollInfo({
                firstVisibleRow: firstVisible,
                renderedCount: endIndex - startIndex,
            });
        }
    }, [baseHandleScroll, ROW_HEIGHT, onScrollInfo, endIndex, startIndex]);

    // Notify on every render about current state
    const visibleRows = [];
    for (let i = startIndex; i < endIndex && i < data.length; i++) {
        const row = data[i];
        visibleRows.push(
            <GridRow
                key={row.id}
                row={row}
                rowIndex={i}
                isSelected={selectedRows.has(row.id)}
                onSelect={onSelect}
                onCellEdit={onCellEdit}
                pinnedColumns={pinnedColumns}
            />
        );
    }

    return (
        <div className="virtual-grid-wrapper">
            <GridHeader
                sortConfig={sortConfig}
                onSort={onSort}
                pinnedColumns={pinnedColumns}
                onTogglePin={onTogglePin}
            />
            <div
                className="grid-scroll-container"
                data-test-id="grid-scroll-container"
                ref={scrollContainerRef}
                onScroll={handleScroll}
                style={{ height: CONTAINER_HEIGHT, overflowY: 'scroll', position: 'relative' }}
            >
                {/* Sizer element for scrollbar */}
                <div style={{ height: totalHeight, position: 'relative' }}>
                    {/* Window element with visible rows */}
                    <div
                        className="grid-row-window"
                        data-test-id="grid-row-window"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            transform: `translateY(${offsetY}px)`,
                            willChange: 'transform',
                        }}
                    >
                        {visibleRows}
                    </div>
                </div>
            </div>
        </div>
    );
}
