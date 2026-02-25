export const CANVAS_W = 1200;
export const CANVAS_H = 630;
export const BG_COLOR = '#EFEEFF';
export const COLOR_BLUE = '#6363F1';
export const COLOR_DARK = '#181D27';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.crossOrigin = 'anonymous';
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  if (!text || !text.trim()) return [''];
  const lines = [];
  const paragraphs = text.split('\n');
  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }
    const words = paragraph.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length ? lines : [''];
}

function drawFittedImage(ctx, img, x, y, w, h) {
  const imgAspect = img.width / img.height;
  const boxAspect = w / h;
  let dw, dh, dx, dy;
  if (imgAspect > boxAspect) {
    dw = w;
    dh = w / imgAspect;
    dx = x;
    dy = y + (h - dh) / 2;
  } else {
    dh = h;
    dw = h * imgAspect;
    dx = x + (w - dw) / 2;
    dy = y;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

async function drawStandard(ctx, state, scale = 1) {
  const S = (v) => v * scale;
  const pad = S(state.padding !== undefined ? state.padding : 80);
  const textAreaW = Math.floor(S(CANVAS_W) * 0.65); // 65% of canvas = 780px
  const imgAreaX = textAreaW + S(20);
  const imgAreaW = S(CANVAS_W) - imgAreaX - pad;
  const imgAreaY = pad;
  const imgAreaH = S(CANVAS_H) - pad * 2;

  const fontSize = S(state.fontSize || 64);
  const lineHeight = Math.round(fontSize * 1.2);

  const color1 = state.firstColorIsBlue ? COLOR_BLUE : COLOR_DARK;
  const color2 = state.firstColorIsBlue ? COLOR_DARK : COLOR_BLUE;

  const text1 = state.line1 || 'Enter the first text here';
  const text2 = state.line2 || 'Enter the second text here';

  ctx.font = `600 ${fontSize}px "Mona Sans Variable", "Mona Sans", sans-serif`;
  ctx.textBaseline = 'top';

  const maxW = textAreaW - pad * 2;
  const wrapped1 = wrapText(ctx, text1, maxW);
  const wrapped2 = wrapText(ctx, text2, maxW);

  const totalH = (wrapped1.length + wrapped2.length) * lineHeight;
  const startY = Math.round((S(CANVAS_H) - totalH) / 2);

  ctx.fillStyle = color1;
  wrapped1.forEach((line, i) => {
    ctx.fillText(line, pad, startY + i * lineHeight);
  });

  ctx.fillStyle = color2;
  const line2StartY = startY + wrapped1.length * lineHeight;
  wrapped2.forEach((line, i) => {
    ctx.fillText(line, pad, line2StartY + i * lineHeight);
  });

  const imageScale = (state.imageScale !== undefined ? state.imageScale : 100) / 100;
  const finalImgW = imgAreaW * imageScale;
  const finalImgH = imgAreaH * imageScale;
  const finalImgX = imgAreaX;
  const finalImgY = imgAreaY + (imgAreaH - finalImgH) / 2;

  // Right image
  if (state.image) {
    try {
      const img = await loadImage(state.image);
      ctx.save();
      roundRect(ctx, finalImgX, finalImgY, finalImgW, finalImgH, S(16));
      ctx.clip();
      drawFittedImage(ctx, img, finalImgX, finalImgY, finalImgW, finalImgH);
      ctx.restore();
    } catch (e) {
      console.error('Failed to load image:', e);
    }
  } else {
    // Placeholder
    ctx.fillStyle = '#D4D4E8';
    roundRect(ctx, finalImgX, finalImgY, finalImgW, finalImgH, S(16));
    ctx.fill();
    ctx.fillStyle = '#9898B8';
    ctx.font = `600 ${S(32)}px "Mona Sans Variable", "Mona Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PNG', finalImgX + finalImgW / 2, finalImgY + finalImgH / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  }
}

async function drawVersus(ctx, state, scale = 1) {
  const S = (v) => v * scale;
  const n = state.entityCount;
  const entities = state.entities.slice(0, n);
  const pad = S(state.padding !== undefined ? state.padding : 50);
  const labelH = S(52);
  const labelMT = S(16);

  const labelFs = S(state.fontSize !== undefined ? state.fontSize : 24);
  const vsFs = S(52); // Keep VS text size constant

  // Measure VS visual ink width (actualBoundingBox) and add 12px gap on each side
  ctx.font = `600 ${vsFs}px "Mona Sans Variable", "Mona Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const vsMetrics = ctx.measureText('VS');
  const actualW = vsMetrics.actualBoundingBoxLeft !== undefined
    ? vsMetrics.actualBoundingBoxLeft + vsMetrics.actualBoundingBoxRight
    : vsMetrics.width;
  const vsInkW = Math.ceil(isNaN(actualW) || actualW === 0 ? S(60) : actualW);
  const vsW = vsInkW + S(24);

  const totalEntityW = S(CANVAS_W) - pad * 2 - (n - 1) * vsW;
  const entityW = Math.floor(totalEntityW / n);
  const maxImgH = S(CANVAS_H) - pad * 2 - labelH - labelMT;

  const imageScale = (state.imageScale !== undefined ? state.imageScale : 100) / 100;

  for (let i = 0; i < n; i++) {
    const entity = entities[i];
    const ex = pad + i * (entityW + vsW);

    const finalImgW = entityW * imageScale;
    const finalImgH = maxImgH * imageScale;
    const finalImgX = ex + (entityW - finalImgW) / 2;

    ctx.font = `600 ${labelFs}px "Mona Sans Variable", "Mona Sans", sans-serif`;
    const labelText = entity.label || 'Label';
    const lines = wrapText(ctx, labelText, entityW - S(20));

    const textLineHeight = labelFs * 1.2;
    const actualLabelH = Math.max(labelH, lines.length * textLineHeight + S(20));

    // Center the whole group vertically
    const groupH = finalImgH + labelMT + actualLabelH;
    const finalImgY = (S(CANVAS_H) - groupH) / 2;
    const ly = finalImgY + finalImgH + labelMT;

    // Image area
    if (entity.image) {
      try {
        const img = await loadImage(entity.image);
        ctx.save();
        roundRect(ctx, finalImgX, finalImgY, finalImgW, finalImgH, S(12));
        ctx.clip();
        drawFittedImage(ctx, img, finalImgX, finalImgY, finalImgW, finalImgH);
        ctx.restore();
      } catch (e) {
        console.error('Failed to load entity image:', e);
      }
    } else {
      ctx.fillStyle = '#C8C8D8';
      roundRect(ctx, finalImgX, finalImgY, finalImgW, finalImgH, S(12));
      ctx.fill();
      ctx.fillStyle = '#8888A8';
      const placeholderFs = Math.max(S(20), Math.floor(finalImgW / 6));
      ctx.font = `600 ${placeholderFs}px "Mona Sans Variable", "Mona Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PNG', finalImgX + finalImgW / 2, finalImgY + finalImgH / 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
    }

    // Label pill
    let maxTextW = 0;
    for (const line of lines) {
      maxTextW = Math.max(maxTextW, ctx.measureText(line).width);
    }
    const labelBoxW = Math.min(entityW, maxTextW + S(50));
    const labelBoxX = ex + (entityW - labelBoxW) / 2;

    ctx.fillStyle = COLOR_BLUE;
    roundRect(ctx, labelBoxX, ly, labelBoxW, actualLabelH, S(10));
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const startTextY = ly + actualLabelH / 2 - ((lines.length - 1) * textLineHeight) / 2 + S(2);
    lines.forEach((line, lineIdx) => {
      ctx.fillText(line, ex + entityW / 2, startTextY + lineIdx * textLineHeight);
    });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // VS text between entities (12px gap on each side + 15px manual nudge down from center)
    if (i < n - 1) {
      const vsX = ex + entityW + vsW / 2;
      const vsY = finalImgY + finalImgH / 2 + S(15);
      ctx.fillStyle = COLOR_BLUE;
      ctx.font = `600 ${vsFs}px "Mona Sans Variable", "Mona Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VS', vsX, vsY);
    }
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
}

async function drawIntoCanvas(canvas, state, scale) {
  try {
    await Promise.all([
      document.fonts.load(`600 ${64 * scale}px "Mona Sans Variable"`),
      document.fonts.load(`600 ${28 * scale}px "Mona Sans Variable"`),
    ]);
  } catch (e) {
    // Continue even if font loading check fails
  }

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  // Removed global ctx.scale, dimensions are scaled locally now

  if (state.mode === 'standard') {
    await drawStandard(ctx, state, scale);
  } else {
    await drawVersus(ctx, state, scale);
  }

  ctx.restore();
}

// Draw into the preview canvas at 1× scale
export async function drawThumbnail(canvas, state) {
  await drawIntoCanvas(canvas, state, 1);
}

// Export a 2× quality PNG (2400×1260)
export async function exportPNG(state) {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = CANVAS_W * 2;
  exportCanvas.height = CANVAS_H * 2;

  await drawIntoCanvas(exportCanvas, state, 2);

  const link = document.createElement('a');
  link.download = 'thumbnail.png';
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
}
