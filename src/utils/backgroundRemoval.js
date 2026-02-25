export async function removeBgFromDataUrl(dataUrl, onProgress) {
  // Dynamically import to avoid loading the heavy library upfront
  const { removeBackground } = await import('@imgly/background-removal');

  const config = {
    progress: onProgress
      ? (key, current, total) => {
          if (total > 0) onProgress(Math.round((current / total) * 100));
        }
      : undefined,
  };

  // Convert data URL to blob
  const response = await fetch(dataUrl);
  const blob = await response.blob();

  // Remove background
  const resultBlob = await removeBackground(blob, config);

  // Convert result blob to data URL
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(resultBlob);
  });
}
