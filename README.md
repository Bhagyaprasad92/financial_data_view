# FinGrid Pro — High-Performance Financial Data Grid

A production-grade React data grid capable of rendering **1,000,000 financial transaction rows** with smooth 60 FPS scrolling through custom virtual scrolling (windowing) implementation.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)

## Features

- **🚀 Virtual Scrolling** — Only ~50 DOM rows rendered at any time, regardless of dataset size
- **⚡ 60 FPS Scrolling** — GPU-accelerated `translateY` positioning with `requestAnimationFrame` throttling
- **🔍 Filtering** — Debounced merchant text search + quick-filter status buttons across 1M rows
- **📊 Sorting** — Click-to-sort on any column with ascending/descending toggle
- **✏️ Inline Editing** — Double-click any cell to edit in-place
- **📌 Column Pinning** — Sticky columns that remain visible during horizontal scroll
- **🎯 Row Selection** — Single-click or Ctrl+Click for multi-select
- **📈 Debug Panel** — Real-time FPS, DOM row count, and scroll position overlay

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Development
```bash
npm install
npm run generate-data   # Generates 1M records → public/transactions.json
npm run dev             # Start dev server at http://localhost:5173
```

### Docker
```bash
docker-compose up -d    # Build & serve at http://localhost:8080
```

## Virtualization Architecture

```
┌─ Scroll Container (overflow-y: scroll) ──────────────┐
│                                                        │
│  ┌─ Sizer Element (height: 1M × 40px = 40M px) ────┐ │
│  │                                                    │ │
│  │  ┌─ Row Window (transform: translateY) ─────────┐ │ │
│  │  │                                               │ │ │
│  │  │  Row 4,521                                    │ │ │
│  │  │  Row 4,522    ← Only ~50 rows in DOM         │ │ │
│  │  │  Row 4,523                                    │ │ │
│  │  │  ...                                          │ │ │
│  │  │  Row 4,570                                    │ │ │
│  │  │                                               │ │ │
│  │  └───────────────────────────────────────────────┘ │ │
│  │                                                    │ │
│  └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

### How It Works

1. **Sizer Element**: A tall div (`totalRows × rowHeight`) creates a native scrollbar representing the full dataset
2. **Scroll Handler**: On scroll, `requestAnimationFrame` calculates which rows should be visible based on `scrollTop / rowHeight`
3. **Row Window**: A positioned container is moved via `transform: translateY(offset)` (GPU-accelerated) to align rendered rows with the viewport
4. **Buffer Rows**: Extra rows above/below the viewport prevent visual gaps during fast scrolling

### Performance Optimizations
- `requestAnimationFrame` throttling prevents excessive scroll handler calls
- `React.memo` on row components prevents unnecessary re-renders
- Debounced filter input (300ms) avoids filtering 1M records on every keystroke
- `will-change: transform` hints the browser for GPU compositing

## Project Structure

```
├── scripts/
│   └── generate-data.js       # 1M record generator
├── src/
│   ├── components/
│   │   ├── VirtualGrid.jsx    # Core virtualization component
│   │   ├── GridHeader.jsx     # Sortable column headers
│   │   ├── GridRow.jsx        # Row with editing/selection
│   │   └── DebugPanel.jsx     # Performance overlay
│   ├── hooks/
│   │   ├── useVirtualScroll.js # Scroll math & RAF throttle
│   │   └── useGridState.js    # Sort/filter/edit state
│   ├── App.jsx                # Main application
│   └── App.css                # Dark theme styles
├── Dockerfile                 # Multi-stage build
├── docker-compose.yml         # Container orchestration
└── package.json
```

## Data Schema

Each transaction record:
```json
{
  "id": 1,
  "date": "2023-07-15T10:30:00.000Z",
  "merchant": "TechCorp",
  "category": "Technology",
  "amount": 1234.56,
  "status": "Completed",
  "description": "Software license renewal"
}
```

## 📊 Dataset Strategy

To comply with GitHub’s 100MB file limit:

The dataset is split into four chunks:

public/
 ├── transactions-part1.json
 ├── transactions-part2.json
 ├── transactions-part3.json
 └── transactions-part4.json

Each file ≈ 52MB
Total dataset = 1,000,000 records

This preserves full dataset integrity while remaining GitHub-compliant.

## License

MIT

