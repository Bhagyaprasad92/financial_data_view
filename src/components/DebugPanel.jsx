import { useState, useEffect, useRef, memo } from 'react';

const DebugPanel = memo(function DebugPanel({ firstVisibleRow, totalRows, renderedRows }) {
    const [fps, setFps] = useState(60);
    const framesRef = useRef([]);
    const rafRef = useRef(null);

    useEffect(() => {
        let running = true;

        const measureFps = () => {
            const now = performance.now();
            const frames = framesRef.current;
            frames.push(now);

            // Keep only last second of frames
            while (frames.length > 0 && frames[0] < now - 1000) {
                frames.shift();
            }

            setFps(frames.length);

            if (running) {
                rafRef.current = requestAnimationFrame(measureFps);
            }
        };

        rafRef.current = requestAnimationFrame(measureFps);

        return () => {
            running = false;
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    return (
        <div className="debug-panel" data-test-id="debug-panel">
            <div className="debug-title">⚡ Performance</div>
            <div className="debug-metric">
                <span className="debug-label">FPS</span>
                <span
                    className={`debug-value ${fps >= 55 ? 'fps-good' : fps >= 30 ? 'fps-warn' : 'fps-bad'}`}
                    data-test-id="debug-fps"
                >
                    {fps}
                </span>
            </div>
            <div className="debug-metric">
                <span className="debug-label">DOM Rows</span>
                <span className="debug-value" data-test-id="debug-rendered-rows">
                    {renderedRows}
                </span>
            </div>
            <div className="debug-metric">
                <span className="debug-label">Position</span>
                <span className="debug-value" data-test-id="debug-scroll-position">
                    Row {(firstVisibleRow + 1).toLocaleString()} / {totalRows.toLocaleString()}
                </span>
            </div>
        </div>
    );
});

export default DebugPanel;
