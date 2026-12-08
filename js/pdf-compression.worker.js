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
