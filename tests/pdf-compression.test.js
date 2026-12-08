const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const pdfSource = fs.readFileSync(path.join(root, 'js', 'pdf-suite.js'), 'utf8');

class FakeElement {
  constructor(id) {
    this.id = id;
    this.attributes = {};
    this.hidden = false;
    this.disabled = false;
    this.innerText = '';
    this.innerHTML = '';
    this.classNames = new Set();
    this.classList = {
      add: (...names) => names.forEach(name => this.classNames.add(name)),
      remove: (...names) => names.forEach(name => this.classNames.delete(name)),
      contains: name => this.classNames.has(name),
      toggle: (name, force) => {
        const selected = force === undefined ? !this.classNames.has(name) : force;
        if (selected) this.classNames.add(name);
        else this.classNames.delete(name);
        return selected;
      }
    };
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  removeAttribute(name) {
    delete this.attributes[name];
    delete this[name];
  }

  scrollIntoView() {}
}

function makePdfBuffer(size, marker) {
  const bytes = new Uint8Array(size);
  bytes.set(Buffer.from('%PDF-'));
  if (marker) bytes.set(Buffer.from(marker), 5);
  return bytes.buffer;
}

function createHarness(options = {}) {
  const ids = [
    'pdf-process-btn',
    'pdf-compression-cancel-btn',
    'pdf-output-card',
    'pdf-download-btn',
    'pdf-download-text',
    'pdf-result-status'
  ];
  const elements = Object.fromEntries(ids.map(id => [id, new FakeElement(id)]));
  elements['pdf-output-card'].classList.add('hidden');
  const alerts = [];
  const urls = new Map();
  let urlNumber = 0;
  const urlApi = {
    createObjectURL(blob) {
      const url = `blob:pdf-test-${++urlNumber}`;
      urls.set(url, blob);
      return url;
    },
    revokeObjectURL(url) {
      urls.delete(url);
    }
  };
  const workers = [];
  const extractedMarkers = [];
  const Worker = class {
    constructor(url) {
      this.url = url;
      this.terminated = false;
      workers.push(this);
    }

    postMessage(message) {
      this.request = message;
      const response = options.workerResponse
        ? options.workerResponse(message, workers.length)
        : null;
      if (response && response.type !== 'pending') {
        queueMicrotask(() => {
          if (!this.terminated && this.onmessage) {
            this.onmessage({
              data: { ...response, requestId: message.requestId }
            });
          }
        });
      }
    }

    terminate() {
      this.terminated = true;
    }
  };
  const pdfjsLib = { GlobalWorkerOptions: {} };
  const document = {
    readyState: 'loading',
    addEventListener() {},
    getElementById(id) {
      return elements[id] || null;
    },
    querySelectorAll() {
      return [];
    }
  };
  const context = {
    window: { PDFLib: {}, pdfjsLib, lucide: null },
    document,
    pdfjsLib,
    URL: urlApi,
    Blob,
    Worker,
    console: { error() {} },
    alert: message => alerts.push(message),
    Promise,
    setTimeout
  };
  vm.createContext(context);
  vm.runInContext(pdfSource, context);

  const suite = vm.runInContext('PDFSuite', context);
  suite.uploadedFiles = [{
    size: options.originalSize || 900 * 1024,
    arrayBuffer: async () => makePdfBuffer(options.originalSize || 900 * 1024, 'source')
  }];
  suite.extractPdfTextPages = async bytes => {
    if (options.corrupt) throw new Error('Invalid PDF fixture.');
    const data = ArrayBuffer.isView(bytes)
      ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)
      : new Uint8Array(bytes);
    extractedMarkers.push(data[5]);
    const changed = options.textMismatch && data[5] === 'o'.charCodeAt(0);
    const text = changed ? 'modified text' : 'preserved text';
    return {
      pageCount: 1,
      pageMetrics: [{ width: 595.28, height: 841.89, rotation: 0 }],
      textPages: [text]
    };
  };

  return { suite, elements, alerts, workers, urls, extractedMarkers };
}

function compressedResponse(size, quality = { dpi: 150, quality: 65 }) {
  return {
    type: 'result',
    kind: 'compressed',
    outputBuffer: makePdfBuffer(size, 'output'),
    outputSize: size,
    quality,
    pageCount: 1,
    report: { images: { skipped_by_reason: [] } }
  };
}

test('compression reports measured bytes, reduction, target, and offers the smaller result', async () => {
  for (const target of [100, 200, 300]) {
    const harness = createHarness({
      workerResponse: () => compressedResponse(60 * 1024)
    });
    harness.suite.setCompressLimit(target);
    await harness.suite.processCompress();

    const worker = harness.workers[0];
    assert.equal(worker.request.targetBytes, target * 1024);
    assert.match(harness.elements['pdf-result-status'].innerText, /Original file size: 900\.0 KB/);
    assert.match(harness.elements['pdf-result-status'].innerText, /Compressed file size: 60\.0 KB/);
    assert.match(harness.elements['pdf-result-status'].innerText, new RegExp(`Selected target: ${target} KB maximum`));
    assert.match(harness.elements['pdf-result-status'].innerText, /Actual reduction: 93\.3%/);
    assert.match(harness.elements['pdf-result-status'].innerText, /Target achieved: Yes/);
    assert.ok(harness.elements['pdf-download-btn'].href);
    assert.equal(harness.alerts.length, 0);
  }
});

test('an unmet target is stated honestly while a meaningfully smaller alternative remains downloadable', async () => {
  const harness = createHarness({
    originalSize: 911 * 1024,
    workerResponse: () => compressedResponse(160 * 1024)
  });
  harness.suite.targetLimitKb = 100;
  await harness.suite.processCompress();

  const status = harness.elements['pdf-result-status'].innerText;
  assert.match(status, /Compressed file size: 160\.0 KB/);
  assert.match(status, /Target achieved: No/);
  assert.match(status, /120 DPI|150 DPI/);
  assert.match(harness.elements['pdf-download-text'].innerText, /Quality-Limited Alternative/);
  assert.ok(harness.elements['pdf-download-btn'].href);
});

test('an already-small validated PDF is not recompressed or offered as a new download', async () => {
  const harness = createHarness({
    originalSize: 20 * 1024,
    workerResponse: () => {
      throw new Error('The worker must not be created for an unnecessary compression.');
    }
  });
  await harness.suite.processCompress();

  const status = harness.elements['pdf-result-status'].innerText;
  assert.match(status, /Compression is unnecessary/);
  assert.match(status, /Compressed file size: Not generated/);
  assert.match(status, /Target achieved: Yes/);
  assert.equal(harness.workers.length, 0);
  assert.equal(
    harness.elements['pdf-download-btn'].classList.contains('hidden'),
    true,
    `Unexpected output link; alerts: ${harness.alerts.join('; ')}`
  );
});

test('unchanged or immaterial output is never presented as successful compression', async () => {
  const harness = createHarness({
    workerResponse: () => ({
      type: 'result',
      kind: 'no-reduction',
      outputSize: 900 * 1024
    })
  });
  await harness.suite.processCompress();

  const status = harness.elements['pdf-result-status'].innerText;
  assert.match(status, /Actual reduction: 0\.0%/);
  assert.match(status, /Target achieved: No/);
  assert.match(status, /No smaller PDF was produced/);
  assert.equal(harness.elements['pdf-download-btn'].classList.contains('hidden'), true);

  const smallSavings = createHarness({
    workerResponse: () => compressedResponse(900 * 1024 - 500, null)
  });
  await smallSavings.suite.processCompress();
  assert.match(smallSavings.elements['pdf-result-status'].innerText, /below the 1% \/ 1 KB threshold/);
  assert.equal(smallSavings.elements['pdf-download-btn'].classList.contains('hidden'), true);
});

test('corrupted PDFs are rejected before starting a compression worker', async () => {
  const harness = createHarness({
    corrupt: true,
    workerResponse: () => compressedResponse(50 * 1024)
  });
  await harness.suite.processCompress();
  assert.equal(harness.workers.length, 0);
  assert.match(harness.alerts[0], /Could not safely compress this PDF/);
});

test('text changes in the compressed output prevent download', async () => {
  const harness = createHarness({
    textMismatch: true,
    workerResponse: () => compressedResponse(50 * 1024)
  });
  await harness.suite.processCompress();
  assert.deepEqual(harness.extractedMarkers, ['s'.charCodeAt(0), 'o'.charCodeAt(0)]);
  assert.equal(
    harness.elements['pdf-download-btn'].classList.contains('hidden'),
    true,
    `Unexpected output link; alerts: ${harness.alerts.join('; ')}`
  );
  assert.match(harness.alerts[0], /independent PDF\.js checks for text/);
});

test('cancellation terminates the worker and stale work cannot replace a later result', async () => {
  let calls = 0;
  const harness = createHarness({
    workerResponse: () => {
      calls++;
      return calls === 1 ? { type: 'pending' } : compressedResponse(50 * 1024);
    }
  });
  const cancelledRun = harness.suite.processCompress();
  await new Promise(resolve => setImmediate(resolve));
  const firstWorker = harness.workers[0];
  assert.ok(firstWorker);
  harness.suite.cancelCompression();
  await cancelledRun;
  assert.equal(firstWorker.terminated, true);
  assert.match(harness.elements['pdf-result-status'].innerText, /Compression cancelled/);

  harness.suite.invalidateCompression();
  harness.suite.uploadedFiles = [{
    size: 900 * 1024,
    arrayBuffer: async () => makePdfBuffer(900 * 1024, 'replacement')
  }];
  await harness.suite.processCompress();
  assert.equal(harness.workers.length, 2);
  assert.match(harness.elements['pdf-result-status'].innerText, /Compressed file size: 50\.0 KB/);
  assert.ok(harness.elements['pdf-download-btn'].href);
});
