importScripts('../vendor/pdf-lib/1.17.1/pdf-lib.min.js');

const QUALITY_CANDIDATES = [
  { dpi: 300, quality: 88 },
  { dpi: 240, quality: 84 },
  { dpi: 200, quality: 80 },
  { dpi: 180, quality: 76 },
  { dpi: 150, quality: 72 },
  { dpi: 120, quality: 60 }
];
const MAX_PAGES = 100;
const MAX_MEMORY_BYTES = 256 * 1024 * 1024;
const MAX_IMAGE_BYTES = 128 * 1024 * 1024;

let gemaRuntimePromise;

function loadGemaRuntime() {
  if (!gemaRuntimePromise) {
    gemaRuntimePromise = import('../vendor/gema-wasm/0.13.0/gema_wasm.js')
      .then(async runtime => {
        await runtime.default();
        return runtime;
      });
  }
  return gemaRuntimePromise;
}

function pageMetrics(pdf) {
  return pdf.getPages().map(page => {
    const size = page.getSize();
    return {
      width: size.width,
      height: size.height,
      rotation: page.getRotation().angle
    };
  });
}

function samePageMetrics(original, optimized) {
  return original.length === optimized.length && original.every((page, index) => {
    const other = optimized[index];
    return Math.abs(page.width - other.width) <= 0.01
      && Math.abs(page.height - other.height) <= 0.01
      && page.rotation === other.rotation;
  });
}

async function validateCandidate(bytes, expectedMetrics, pageCount) {
  try {
    const pdf = await PDFLib.PDFDocument.load(bytes);
    const metrics = pageMetrics(pdf);
    return {
      valid: metrics.length === pageCount
        && (!expectedMetrics || samePageMetrics(expectedMetrics, metrics))
    };
  } catch (error) {
    return { valid: false };
  }
}

function sendResult(requestId, result) {
  const message = { type: 'result', requestId, ...result };
  const transfer = [];
  if (result.outputBytes) {
    const outputBuffer = result.outputBytes.buffer.slice(
      result.outputBytes.byteOffset,
      result.outputBytes.byteOffset + result.outputBytes.byteLength
    );
    message.outputBuffer = outputBuffer;
    message.outputSize = outputBuffer.byteLength;
    delete message.outputBytes;
    transfer.push(outputBuffer);
  }
  self.postMessage(message, transfer);
}

// Some lossless scans remain Flate streams even at the lowest DPI setting.
// Only replace a single plain RGB image, keeping all text and vector objects.
// Reject masks, indexed colour, predictors, custom decoding and extra keys.
async function tryRgbImage(input, targetBytes, originalMetrics, pageCount) {
  if (typeof OffscreenCanvas === 'undefined' || typeof DecompressionStream === 'undefined'
      || !originalMetrics || pageCount !== 1) return null;
  const pdf = await PDFLib.PDFDocument.load(input, { updateMetadata: false });
  const { context } = pdf;
  const key = PDFLib.PDFName.of;
  const images = context.enumerateIndirectObjects().filter(([, obj]) =>
    obj instanceof PDFLib.PDFRawStream && obj.dict.get(key('Subtype')) === key('Image'));
  if (images.length !== 1) return null;
  const [ref, image] = images[0];
  const allowed = new Set(['Type', 'Subtype', 'Width', 'Height', 'BitsPerComponent',
    'ColorSpace', 'Filter', 'Length'].map(k => key(k)));
  const get = name => image.dict.get(key(name));
  if (image.dict.keys().some(k => !allowed.has(k)) ||
      get('Filter') !== key('FlateDecode') || get('ColorSpace') !== key('DeviceRGB') ||
      get('BitsPerComponent')?.asNumber() !== 8) return null;
  const width = get('Width')?.asNumber();
  const height = get('Height')?.asNumber();
  if (![width, height].every(n => Number.isInteger(n) && n > 0 && n <= 8192)
      || width * height > 6000000) return null;

  const rgb = new Uint8Array(width * height * 3);
  const reader = new Blob([image.contents]).stream()
    .pipeThrough(new DecompressionStream('deflate')).getReader();
  let offset = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.length > rgb.length - offset) return null;
      rgb.set(value, offset);
      offset += value.length;
    }
  } finally {
    await reader.cancel();
  }
  if (offset !== rgb.length) return null;

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d', { alpha: false });
  const rgba = ctx.createImageData(width, height);
  for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
    rgba.data[j] = rgb[i];
    rgba.data[j + 1] = rgb[i + 1];
    rgba.data[j + 2] = rgb[i + 2];
    rgba.data[j + 3] = 255;
  }
  ctx.putImageData(rgba, 0, 0);
  for (const quality of [88, 80, 72, 65]) {
    const jpeg = await canvas.convertToBlob({ type: 'image/jpeg', quality: quality / 100 });
    if (jpeg.type !== 'image/jpeg' || jpeg.size >= targetBytes) continue;
    const replacement = context.stream(new Uint8Array(await jpeg.arrayBuffer()), {
      Type: 'XObject', Subtype: 'Image', Width: width, Height: height,
      ColorSpace: 'DeviceRGB', BitsPerComponent: 8, Filter: 'DCTDecode'
    });
    context.assign(ref, replacement);
    const bytes = await pdf.save({ useObjectStreams: true });
    if (bytes.length <= targetBytes && (await validateCandidate(bytes, originalMetrics, pageCount)).valid) {
      return { outputBytes: bytes, quality };
    }
  }
  return null;
}

async function compressPdf(request) {
  const input = new Uint8Array(request.inputBuffer);
  const originalSize = input.byteLength;
  const targetBytes = request.targetBytes;
  const requestId = request.requestId;
  const progress = stage => self.postMessage({ type: 'progress', requestId, ...stage });

  progress({ stage: 'engine' });
  const gema = await loadGemaRuntime();
  const analysis = gema.analyze(input);
  const pageCount = analysis.input.pages;
  if (!pageCount) throw new Error('The PDF contains no readable pages.');
  if (pageCount > MAX_PAGES) {
    throw new Error(`PDFs with more than ${MAX_PAGES} pages are not accepted for bounded browser processing.`);
  }
  if (analysis.document.is_signed) {
    sendResult(requestId, { kind: 'signed', outputSize: originalSize });
    return;
  }

  let originalMetrics = null;
  let bestBytes = null;
  let bestSize = originalSize;
  let bestStage = null;
  let bestQuality = null;
  let bestReport = null;
  let losslessSkipped = false;
  let rejectedCandidates = 0;

  progress({ stage: 'lossless' });
  try {
    const originalPdf = await PDFLib.PDFDocument.load(input);
    originalMetrics = pageMetrics(originalPdf);
    if (originalMetrics.length !== pageCount) {
      throw new Error('PDF engines disagree about the source page count.');
    }

    const losslessBytes = await originalPdf.save({
      useObjectStreams: true,
      updateMetadata: false
    });
    const losslessValidation = await validateCandidate(losslessBytes, originalMetrics, pageCount);
    if (!losslessValidation.valid) rejectedCandidates++;
    if (losslessBytes.byteLength < bestSize && losslessValidation.valid) {
      bestBytes = losslessBytes;
      bestSize = losslessBytes.byteLength;
      bestStage = 'lossless';
      if (bestSize <= targetBytes) {
        sendResult(requestId, {
          kind: 'compressed',
          outputBytes: bestBytes,
          stage: bestStage,
          pageCount,
          losslessSkipped,
          rejectedCandidates,
          report: null
        });
        return;
      }
    }
  } catch (error) {
    losslessSkipped = true;
  }

  for (let index = 0; index < QUALITY_CANDIDATES.length; index++) {
    const quality = QUALITY_CANDIDATES[index];
    progress({
      stage: 'candidate',
      index: index + 1,
      total: QUALITY_CANDIDATES.length
    });

    const candidate = gema.compress_with_report(
      input,
      'ebook',
      {
        image_dpi: quality.dpi,
        jpeg_quality: quality.quality,
        transcode_dpi: quality.dpi,
        transcode_quality: quality.quality,
        max_memory_bytes: MAX_MEMORY_BYTES,
        max_image_bytes: MAX_IMAGE_BYTES,
        dedupe_images: true,
        signatures: 'strict'
      },
      phase => progress({ stage: phase.phase })
    );

    if (candidate.report.document.operation_blocked) {
      sendResult(requestId, { kind: 'signed', outputSize: originalSize });
      return;
    }

    const candidateBytes = candidate.output;
    const candidateValidation = candidateBytes.byteLength > 0
      ? await validateCandidate(candidateBytes, originalMetrics, pageCount)
      : { valid: false };
    const structurallyValid = candidateValidation.valid;
    if (!structurallyValid) rejectedCandidates++;
    if (structurallyValid && candidateBytes.byteLength < bestSize) {
      bestBytes = candidateBytes;
      bestSize = candidateBytes.byteLength;
      bestStage = 'adaptive';
      bestQuality = quality;
      bestReport = candidate.report;
    }

    if (structurallyValid && candidateBytes.byteLength <= targetBytes
      && candidateBytes.byteLength < originalSize) {
      sendResult(requestId, {
        kind: 'compressed',
        outputBytes: candidateBytes,
        stage: 'adaptive',
        quality,
        pageCount,
        losslessSkipped,
        rejectedCandidates,
        report: candidate.report
      });
      return;
    }

    const imageStats = candidate.report.images;
    const allImagesSkipped = imageStats.total > 0
      && imageStats.by_action.skipped === imageStats.total
      && imageStats.deduplicated === 0;
    if (allImagesSkipped) break;
  }

  // Optional, guarded fallback. A missing codec must leave the best validated
  // Gema result available, including the honest over-limit warning.
  const rgb = await tryRgbImage(input, targetBytes, originalMetrics, pageCount).catch(() => null);
  if (rgb) {
    sendResult(requestId, {
      kind: 'compressed', outputBytes: rgb.outputBytes, stage: 'rgb-jpeg',
      quality: { quality: rgb.quality }, pageCount, losslessSkipped, rejectedCandidates
    });
    return;
  }

  sendResult(requestId, {
    kind: bestBytes ? 'compressed' : 'no-reduction',
    outputBytes: bestBytes,
    outputSize: bestSize,
    stage: bestStage,
    quality: bestQuality,
    pageCount,
    losslessSkipped,
    rejectedCandidates,
    report: bestReport
  });
}

self.addEventListener('message', async event => {
  const request = event.data || {};
  if (request.type !== 'compress') return;
  try {
    await compressPdf(request);
  } catch (error) {
    self.postMessage({
      type: 'error',
      requestId: request.requestId,
      message: error && error.message ? error.message : 'PDF compression failed.'
    });
  }
});
