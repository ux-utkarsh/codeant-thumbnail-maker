import { useState } from 'react';
import ImageUploadBox from './ImageUploadBox';
import CropModal from './CropModal';
import { removeBgFromDataUrl } from '../utils/backgroundRemoval';

export default function StandardMode({ state, onChange }) {
  const [showCrop, setShowCrop] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeProgress, setRemoveProgress] = useState(0);

  const set = (patch) => onChange({ ...state, ...patch });

  const handleRemoveBg = async () => {
    if (!state.image) return;
    setRemoving(true);
    setRemoveProgress(0);
    try {
      const result = await removeBgFromDataUrl(state.image, setRemoveProgress);
      set({ image: result });
    } catch (e) {
      alert('Background removal failed. Please try again.');
      console.error(e);
    } finally {
      setRemoving(false);
      setRemoveProgress(0);
    }
  };

  return (
    <div className="controls-section">
      {/* Font size */}
      <div className="field-group">
        <label className="field-label">Font Size</label>
        <input
          type="range"
          min={32}
          max={120}
          value={state.fontSize}
          onChange={(e) => set({ fontSize: Number(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{state.fontSize} px</span>
      </div>

      <div className="field-group">
        <label className="field-label">Padding</label>
        <input
          type="range"
          min={10}
          max={150}
          value={state.padding ?? 80}
          onChange={(e) => set({ padding: Number(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{state.padding ?? 80} px</span>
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

      {/* Line 1 */}
      <div className="field-group">
        <div className="label-row">
          <label className="field-label">First Text</label>
          <div className="color-toggle">
            <label className="radio-label">
              <input
                type="radio"
                name="line1color"
                checked={state.firstColorIsBlue}
                onChange={() => set({ firstColorIsBlue: true })}
              />
              <span className="color-swatch blue" />
              Blue
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="line1color"
                checked={!state.firstColorIsBlue}
                onChange={() => set({ firstColorIsBlue: false })}
              />
              <span className="color-swatch dark" />
              Black
            </label>
          </div>
        </div>
        <textarea
          placeholder="Enter the first text here"
          value={state.line1}
          onChange={(e) => set({ line1: e.target.value })}
          className="text-input"
          rows={2}
        />
      </div>

      {/* Line 2 */}
      <div className="field-group">
        <label className="field-label">Second Text</label>
        <textarea
          placeholder="Enter the second text here"
          value={state.line2}
          onChange={(e) => set({ line2: e.target.value })}
          className="text-input"
          rows={2}
        />
      </div>

      {/* Image upload */}
      <div className="field-group">
        <label className="field-label">Upload Image</label>
        <ImageUploadBox onUpload={(img) => set({ image: img })} />
      </div>

      {/* Image actions */}
      {state.image && (
        <div className="image-actions">
          <button
            className="btn-secondary"
            onClick={() => setShowCrop(true)}
          >
            Crop Image
          </button>
          <button
            className="btn-secondary"
            onClick={handleRemoveBg}
            disabled={removing}
          >
            {removing
              ? removeProgress > 0
                ? `Removing… ${removeProgress}%`
                : 'Loading model…'
              : 'Remove Background'}
          </button>
          <button
            className="btn-danger"
            onClick={() => set({ image: null })}
          >
            Remove Image
          </button>
        </div>
      )}

      {showCrop && (
        <CropModal
          imageSrc={state.image}
          onConfirm={(cropped) => {
            set({ image: cropped });
            setShowCrop(false);
          }}
          onCancel={() => setShowCrop(false)}
        />
      )}
    </div>
  );
}
