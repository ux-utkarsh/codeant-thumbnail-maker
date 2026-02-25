import { useState, useRef, useEffect, useCallback } from 'react';
import StandardMode from './components/StandardMode';
import VersusMode from './components/VersusMode';
import { drawThumbnail, exportPNG, CANVAS_W, CANVAS_H } from './utils/canvas';
import './App.css';

const DEFAULT_STANDARD = {
  line1: '',
  line2: '',
  fontSize: 64,
  firstColorIsBlue: true,
  image: null,
};

const DEFAULT_ENTITIES = [
  { label: '', image: null },
  { label: '', image: null },
  { label: '', image: null },
  { label: '', image: null },
];

const DEFAULT_VERSUS = {
  entityCount: 2,
  entities: DEFAULT_ENTITIES,
};

export default function App() {
  const [mode, setMode] = useState('standard');
  const [standard, setStandard] = useState(DEFAULT_STANDARD);
  const [versus, setVersus] = useState(DEFAULT_VERSUS);

  const canvasRef = useRef(null);
  const previewWrapRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  // Responsive scale
  useEffect(() => {
    const update = () => {
      if (previewWrapRef.current) {
        const w = previewWrapRef.current.offsetWidth;
        setScale(w / CANVAS_W);
      }
    };
    update();
    const obs = new ResizeObserver(update);
    if (previewWrapRef.current) obs.observe(previewWrapRef.current);
    return () => obs.disconnect();
  }, []);

  // Redraw canvas
  const redraw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const state = mode === 'standard' ? { mode, ...standard } : { mode, ...versus };
    await drawThumbnail(canvas, state);
  }, [mode, standard, versus]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const handleExport = () => {
    const state = mode === 'standard' ? { mode, ...standard } : { mode, ...versus };
    exportPNG(state);
  };

  return (
    <div className="app">
      <div className="left-panel">
        <h1 className="app-title">Thumbnail Maker</h1>

        {/* Mode toggle */}
        <div className="mode-toggle">
          <label className="radio-label">
            <input
              type="radio"
              name="mode"
              checked={mode === 'standard'}
              onChange={() => setMode('standard')}
            />
            Normal Blog
          </label>
          <label className="radio-label">
            <input
              type="radio"
              name="mode"
              checked={mode === 'versus'}
              onChange={() => setMode('versus')}
            />
            Comparison Blog
          </label>
        </div>

        {/* Mode-specific controls */}
        {mode === 'standard' ? (
          <StandardMode state={standard} onChange={setStandard} />
        ) : (
          <VersusMode state={versus} onChange={setVersus} />
        )}

        {/* Export button */}
        <div className="export-area">
          <button className="btn-export" onClick={handleExport}>
            Download Thumbnail
          </button>
        </div>
      </div>

      <div className="right-panel">
        <div className="preview-header">
          <span className="preview-label">Preview (1200 × 630)</span>
        </div>

        {/* Canvas preview container */}
        <div className="preview-outer" ref={previewWrapRef}>
          <div
            className="preview-scaler"
            style={{
              width: CANVAS_W,
              height: CANVAS_H,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="thumbnail-canvas"
            />
          </div>
          {/* Invisible spacer to preserve height */}
          <div style={{ height: CANVAS_H * scale }} />
        </div>
      </div>

      {/* Footer */}
      <footer className="app-footer">
        Built by{' '}
        <a href="https://www.utkarshdesign.com/" target="_blank" rel="noopener noreferrer">
          Utkarsh
        </a>
      </footer>
    </div>
  );
}
