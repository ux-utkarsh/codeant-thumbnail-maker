import { useState, useRef, useCallback } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

function getCroppedCanvas(image, pixelCrop) {
  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );
  return canvas;
}

export default function CropModal({ imageSrc, onConfirm, onCancel }) {
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const [isSquare, setIsSquare] = useState(false);
  const imgRef = useRef(null);

  const initCrop = (imgWidth, imgHeight, aspect) => {
    return centerCrop(
      makeAspectCrop({ unit: '%', width: 80 }, aspect || (imgWidth / imgHeight), imgWidth, imgHeight),
      imgWidth,
      imgHeight,
    );
  };

  const onImageLoad = useCallback((e) => {
    const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
    setCrop(initCrop(width, height, isSquare ? 1 : (width / height)));
  }, [isSquare]);

  const toggleSquare = () => {
    const nextSquare = !isSquare;
    setIsSquare(nextSquare);
    if (imgRef.current) {
      const { naturalWidth: width, naturalHeight: height } = imgRef.current;
      setCrop(initCrop(width, height, nextSquare ? 1 : (width / height)));
    }
  };

  const handleConfirm = () => {
    if (!completedCrop || !imgRef.current) return;
    const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
    const pixelCrop = {
      x: Math.round(completedCrop.x * scaleX),
      y: Math.round(completedCrop.y * scaleY),
      width: Math.round(completedCrop.width * scaleX),
      height: Math.round(completedCrop.height * scaleY),
    };
    const canvas = getCroppedCanvas(imgRef.current, pixelCrop);
    onConfirm(canvas.toDataURL('image/png'));
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal-box">
        <div className="modal-header">
          <h3>Crop Image</h3>
          <button className="modal-close" onClick={onCancel}>×</button>
        </div>
        <div className="modal-body">
          <div className="crop-controls" style={{ marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <label className="radio-label" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isSquare}
                onChange={toggleSquare}
              />
              1:1 Aspect Ratio
            </label>
          </div>
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={isSquare ? 1 : undefined}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              onLoad={onImageLoad}
              style={{ maxWidth: '100%', maxHeight: '55vh', display: 'block' }}
            />
          </ReactCrop>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button
            className="btn-primary"
            onClick={handleConfirm}
            disabled={!completedCrop?.width || !completedCrop?.height}
          >
            Confirm Crop
          </button>
        </div>
      </div>
    </div>
  );
}
