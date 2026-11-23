import {
  AlphaAction,
  ImageMagick,
  initializeImageMagick,
  MagickColors,
  MagickFormat,
  MagickReadSettings,
} from '@imagemagick/magick-wasm';
import magickWasmUrl from '@imagemagick/magick-wasm/magick.wasm?url';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import resvgWasmUrl from '@resvg/resvg-wasm/index_bg.wasm?url';

const outputFormats = {
  'image/png': MagickFormat.Png,
  'image/jpeg': MagickFormat.Jpeg,
  'image/webp': MagickFormat.WebP,
};

let svgInitialized = false;

function rasterizeSvg(source) {
  const renderer = new Resvg(source);
  let rendered;
  try {
    rendered = renderer.render();
    return rendered.asPng();
  } finally {
    rendered?.free();
    renderer.free();
  }
}

function encodeImage(bytes, outputFormat, quality, rgba) {
  const settings = new MagickReadSettings({ frameIndex: 0, frameCount: 1 });
  if (rgba) {
    settings.format = MagickFormat.Rgba;
    settings.depth = 8;
    settings.width = rgba.width;
    settings.height = rgba.height;
  }
  return ImageMagick.readCollection(bytes, settings, (frames) => {
    // An optimized GIF's first frame can occupy only part of its logical screen.
    if (frames[0].format === MagickFormat.Gif) frames.coalesce();
    const image = frames[0];
    image.autoOrient();
    const colorProfile = image.getColorProfile();
    image.strip();
    if (colorProfile) image.setProfile(colorProfile);

    const format = outputFormats[outputFormat];
    if (format === MagickFormat.Png) {
      // strip() also excludes PNG color information. Keep the color profile and gamma.
      image.removeArtifact('png:exclude-chunk');
      image.settings.setDefine(format, 'exclude-chunk', 'date,time');
      image.settings.setDefine(format, 'compression-level', 9);
    } else {
      image.quality = Math.round(quality * 100);
      if (format === MagickFormat.Jpeg && image.hasAlpha) {
        image.backgroundColor = MagickColors.White;
        image.alpha(AlphaAction.Remove);
      }
    }

    return image.write(format, (encoded) => new Blob([encoded], { type: outputFormat }));
  });
}

self.onmessage = async ({ data: { file, outputFormat, quality, rgba } }) => {
  const isSvg = !rgba && (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name));
  try {
    await initializeImageMagick(new URL(magickWasmUrl, self.location.href));
    if (isSvg && !svgInitialized) {
      await initWasm(new URL(resvgWasmUrl, self.location.href));
      svgInitialized = true;
    }
  } catch {
    self.postMessage({ error: '图片处理库加载失败，请重试。' });
    return;
  }

  try {
    let bytes = rgba ? rgba.pixels : new Uint8Array(await file.arrayBuffer());
    if (isSvg) bytes = rasterizeSvg(bytes);

    const blob = encodeImage(bytes, outputFormat, quality, rgba);
    const dataUrl = new self.FileReaderSync().readAsDataURL(blob);
    self.postMessage({ dataUrl, size: blob.size });
  } catch {
    self.postMessage({ error: '图片处理失败，请检查文件是否完整，或尝试其他图片。' });
  }
};
