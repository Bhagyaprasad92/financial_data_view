import { useState, useRef, useCallback, useEffect } from 'react';

const ROW_HEIGHT = 40;
const BUFFER_ROWS = 10;

export function useVirtualScroll(totalRows, containerHeight) {
    const scrollTopRef = useRef(0);
    const rafRef = useRef(null);
    const [scrollState, setScrollState] = useState({
        startIndex: 0,
        endIndex: Math.min(Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER_ROWS * 2, totalRows),
        offsetY: 0,
        scrollTop: 0,
    });

    const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT);
    const totalHeight = totalRows * ROW_HEIGHT;

    const handleScroll = useCallback((e) => {
        const scrollTop = e.target.scrollTop;
        scrollTopRef.current = scrollTop;

        if (rafRef.current) return;

        rafRef.current = requestAnimationFrame(() => {
            const currentScrollTop = scrollTopRef.current;
            const rawStart = Math.floor(currentScrollTop / ROW_HEIGHT);
            const startIndex = Math.max(0, rawStart - BUFFER_ROWS);
            const endIndex = Math.min(totalRows, rawStart + visibleCount + BUFFER_ROWS);
            const offsetY = startIndex * ROW_HEIGHT;

            setScrollState({ startIndex, endIndex, offsetY, scrollTop: currentScrollTop });
            rafRef.current = null;
        });
    }, [totalRows, visibleCount]);

    useEffect(() => {
        // Recalculate when totalRows changes
        const rawStart = Math.floor(scrollTopRef.current / ROW_HEIGHT);
        const startIndex = Math.max(0, rawStart - BUFFER_ROWS);
        const endIndex = Math.min(totalRows, rawStart + visibleCount + BUFFER_ROWS);
        const offsetY = startIndex * ROW_HEIGHT;
        setScrollState({ startIndex, endIndex, offsetY, scrollTop: scrollTopRef.current });
    }, [totalRows, visibleCount]);

    useEffect(() => {
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    return {
        ...scrollState,
        totalHeight,
        handleScroll,
        visibleCount,
        ROW_HEIGHT,
        firstVisibleRow: Math.floor(scrollState.scrollTop / ROW_HEIGHT),
    };
}
