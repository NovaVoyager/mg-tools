const svgNamespace = 'http://www.w3.org/2000/svg';

export async function readSvgTextPixels(file, preview) {
  if (file.type !== 'image/svg+xml' && !/\.svg$/i.test(file.name)) return;

  const doc = new DOMParser().parseFromString(await file.text(), 'image/svg+xml');
  const root = doc.documentElement;
  if (root.namespaceURI !== svgNamespace || root.localName !== 'svg' ||
      !root.getElementsByTagNameNS(svgNamespace, 'text').length) return;
  if (typeof VideoFrame === 'undefined') throw new Error('VideoFrame unavailable');

  const image = new Image();
  image.src = preview;
  await image.decode();
  let frame;
  try {
    frame = new VideoFrame(image, { timestamp: 0 });
  } catch (error) {
    // SVGs with only a viewBox can render in <img> while lacking a frame size.
    if (error.name !== 'InvalidStateError' || !image.naturalWidth || !image.naturalHeight) throw error;
    root.setAttribute('width', String(image.naturalWidth));
    root.setAttribute('height', String(image.naturalHeight));
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(doc));
    await image.decode();
    frame = new VideoFrame(image, { timestamp: 0 });
  }

  try {
    const width = frame.displayWidth;
    const height = frame.displayHeight;
    const pixels = new Uint8Array(width * height * 4);
    await frame.copyTo(pixels, { format: 'RGBA', layout: [{ offset: 0, stride: width * 4 }] });
    // SVG image frames use premultiplied alpha. ImageMagick reads straight RGBA.
    for (let i = 0; i < pixels.length; i += 4) {
      const alpha = pixels[i + 3];
      if (alpha === 0 || alpha === 255) continue;
      for (let c = i; c < i + 3; c++) {
        pixels[c] = Math.min(255, Math.round(pixels[c] * 255 / alpha));
      }
    }
    return { width, height, pixels };
  } finally {
    frame.close();
  }
}
