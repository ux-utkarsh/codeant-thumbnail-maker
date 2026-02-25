import { useState } from 'react';
import ImageUploadBox from './ImageUploadBox';
import CropModal from './CropModal';
import { removeBgFromDataUrl } from '../utils/backgroundRemoval';
const ENTITY_LABELS = ['First', 'Second', 'Third', 'Fourth'];

export default function VersusMode({ state, onChange }) {
  const [showCropFor, setShowCropFor] = useState(null);
  const [removingFor, setRemovingFor] = useState(null);
  const [removeProgress, setRemoveProgress] = useState(0);

  const set = (patch) => onChange({ ...state, ...patch });

  const setEntity = (index, patch) => {
    const entities = state.entities.map((e, i) =>
      i === index ? { ...e, ...patch } : e,
    );
    set({ entities });
  };

  const handleRemoveBg = async (index, image) => {
    if (!image) return;
    setRemovingFor(index);
    setRemoveProgress(0);
    try {
      const result = await removeBgFromDataUrl(image, setRemoveProgress);
      setEntity(index, { image: result });
    } catch (e) {
      alert('Background removal failed. Please try again.');
      console.error(e);
    } finally {
      setRemovingFor(null);
      setRemoveProgress(0);
    }
  };

  const handleCountChange = (count) => {
    set({ entityCount: count });
  };

  return (
    <div className="controls-section">
      {/* Entity count selector */}
      <div className="field-group">
        <label className="field-label">Number of Competitors</label>
        <div className="count-selector">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              className={`count-btn ${state.entityCount === n ? 'active' : ''}`}
              onClick={() => handleCountChange(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">Font Size</label>
        <input
          type="range"
          min={12}
          max={72}
          value={state.fontSize ?? 24}
          onChange={(e) => set({ fontSize: Number(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{state.fontSize ?? 24} px</span>
      </div>

      <div className="field-group">
        <label className="field-label">Padding</label>
        <input
          type="range"
          min={10}
          max={150}
          value={state.padding ?? 50}
          onChange={(e) => set({ padding: Number(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{state.padding ?? 50} px</span>
      </div>

      <div className="field-group">
        <label className="field-label">PNG Size</label>
        <input
          type="range"
          min={10}
          max={200}
          value={state.imageScale ?? 100}
          onChange={(e) => set({ imageScale: Number(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{state.imageScale ?? 100}%</span>
      </div>

      {/* Entities */}
      {state.entities.slice(0, state.entityCount).map((entity, i) => (
        <div key={i} className="entity-block">
          <div className="entity-header">
            <span className="entity-title">{ENTITY_LABELS[i]} Competition</span>
            {entity.image && (
              <button
                className="btn-link-danger"
                onClick={() => setEntity(i, { image: null })}
              >
                Remove
              </button>
            )}
          </div>
          <div className="entity-row">
            <div className="entity-fields">
              <textarea
                placeholder="Lorem Ipsum"
                value={entity.label}
                onChange={(e) => setEntity(i, { label: e.target.value })}
                className="text-input"
                rows={2}
              />
            </div>
            <div className="entity-upload">
              <label className="field-label-sm">Upload Icon</label>
              <ImageUploadBox onUpload={(img) => setEntity(i, { image: img })} />
            </div>
          </div>
          {entity.image && (
            <div className="image-actions" style={{ marginTop: '12px' }}>
              <button
                className="btn-secondary"
                onClick={() => setShowCropFor(i)}
              >
                Crop
              </button>
              <button
                className="btn-secondary"
                onClick={() => handleRemoveBg(i, entity.image)}
                disabled={removingFor === i}
              >
                {removingFor === i
                  ? removeProgress > 0
                    ? `Removing… ${removeProgress}%`
                    : 'Loading model…'
                  : 'Remove BG'}
              </button>
            </div>
          )}
        </div>
      ))}

      {showCropFor !== null && (
        <CropModal
          imageSrc={state.entities[showCropFor].image}
          onConfirm={(cropped) => {
            setEntity(showCropFor, { image: cropped });
            setShowCropFor(null);
          }}
          onCancel={() => setShowCropFor(null)}
        />
      )}
    </div>
  );
}
