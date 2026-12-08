const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

class FakeElement {
  constructor(id) {
    this.id = id;
    this.attributes = {};
    this.style = {};
    this.children = [];
    this.innerText = '';
    this._innerHTML = '';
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

  set className(value) {
    this.classNames = new Set(String(value).split(/\s+/).filter(Boolean));
  }

  get className() {
    return [...this.classNames].join(' ');
  }

  set innerHTML(value) {
    this._innerHTML = String(value);
    this.children = [];
    const buttons = this._innerHTML.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g);
    for (const match of buttons) {
      const button = new FakeElement('');
      for (const attr of match[1].matchAll(/([\w-]+)="([^"]*)"/g)) {
        button.setAttribute(attr[1], attr[2]);
      }
      button.className = button.getAttribute('class') || '';
      this.children.push(button);
    }
  }

  get innerHTML() {
    return this._innerHTML;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return this.attributes[name] ?? null;
  }

  removeAttribute(name) {
    delete this.attributes[name];
  }

  querySelectorAll(selector) {
    const attribute = selector.match(/^\[([^\]]+)\]$/)?.[1];
    return attribute
      ? this.children.filter(child => child.getAttribute(attribute) !== null)
      : [];
  }
}

function createPyqContext() {
  const ids = [
    'pyq-zone',
    'authorityTabsNav',
    'streamSubButtonsContainer',
    'activeAuthorityTitle',
    'activeAuthorityDesc',
    'activeAuthorityCount',
    'papersStackContainer',
    'pyqSectorGuideTitle',
    'pyqSectorGuideOverview'
  ];
  const elements = Object.fromEntries(ids.map(id => [id, new FakeElement(id)]));
  elements['activeAuthorityTitle'].innerText = '';
  elements['activeAuthorityDesc'].innerText = '';
  const document = {
    readyState: 'loading',
    addEventListener() {},
    getElementById(id) {
      return elements[id] || null;
    }
  };
  const window = {
    getComputedStyle() {
      return { display: 'block', visibility: 'visible' };
    }
  };
  const source = `${fs.readFileSync(path.join(root, 'js', 'pyq-hub.js'), 'utf8')}\nglobalThis.__catalog = COMPREHENSIVE_AUTHORITY_CATALOG;`;
  const context = { document, window, console, URL, URLSearchParams, fetch, Promise, setTimeout };
  vm.createContext(context);
  vm.runInContext(source, context);
  return { context, elements, catalog: context.__catalog };
}

function clickDelegated(container, button) {
  container.onclick({ target: { closest: () => button } });
}

test('PYQ catalog buttons stay synchronized with every discovered sector and category', () => {
  const { context, elements, catalog } = createPyqContext();
  const authorityContainer = elements.authorityTabsNav;
  const streamContainer = elements.streamSubButtonsContainer;
  const sectors = Object.keys(catalog);
  context.window.switchAuthority('GATE');
  assert.equal(sectors.length, authorityContainer.children.length);

  let testedCategories = 0;
  for (const sector of sectors) {
    const sectorButton = authorityContainer.children.find(
      button => button.getAttribute('data-authority-key') === sector
    );
    clickDelegated(authorityContainer, sectorButton);
    assert.deepEqual(
      authorityContainer.children.filter(button => button.classList.contains('active'))
        .map(button => button.getAttribute('data-authority-key')),
      [sector]
    );
    assert.equal(
      authorityContainer.children.find(button => button.classList.contains('active'))
        .getAttribute('aria-pressed'),
      'true'
    );
    assert.equal(elements.activeAuthorityTitle.innerText, catalog[sector].title);

    const streams = Object.keys(catalog[sector].subStreams || {});
    assert.equal(streamContainer.children.length, streams.length);
    if (!streams.length) {
      assert.match(elements.papersStackContainer.innerHTML, /No question papers currently cataloged/);
      continue;
    }

    for (const stream of streams) {
      const streamButton = streamContainer.children.find(
        button => button.getAttribute('data-stream-name') === stream
      );
      clickDelegated(streamContainer, streamButton);
      assert.deepEqual(
        streamContainer.children.filter(button => button.classList.contains('active'))
          .map(button => button.getAttribute('data-stream-name')),
        [stream]
      );
      assert.equal(streamButton.getAttribute('aria-pressed'), 'true');
      clickDelegated(streamContainer, streamButton);
      assert.equal(streamContainer.children.filter(button => button.classList.contains('active')).length, 1);

      const papers = catalog[sector].subStreams[stream];
      assert.equal((elements.papersStackContainer.innerHTML.match(/<h4\b/g) || []).length, papers.length);
      for (const paper of papers) {
        const title = String(paper.exam || stream)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
        assert.ok(elements.papersStackContainer.innerHTML.includes(title), `${sector} / ${stream} is displaying its catalog papers`);
      }
      assert.match(elements.activeAuthorityCount.innerText, new RegExp(`Category: ${papers.length} Papers`));
      testedCategories++;
    }

    const selected = selectedStream(context);
    const otherSector = sectors.find(key => key !== sector);
    context.window.switchAuthority(otherSector);
    context.window.switchAuthority(sector);
    assert.equal(selectedStream(context), selected);
  }

  const catalogCategoryCount = sectors.reduce(
    (count, sector) => count + Object.keys(catalog[sector].subStreams || {}).length,
    0
  );
  assert.equal(testedCategories, catalogCategoryCount);
  assert.ok(testedCategories > 0);
});

function selectedStream(context) {
  return vm.runInContext('currentStreamKey', context);
}

const pdfSource = fs.readFileSync(path.join(root, 'js', 'pdf-suite.js'), 'utf8');

function pdfBytes(size, marker = 'source') {
  const bytes = new Uint8Array(size);
  bytes.set(Buffer.from('%PDF-'));
  bytes.set(Buffer.from(marker), 5);
  return bytes;
}

function createPdfContext(options = {}) {
  const btn = new FakeElement('pdf-process-btn');
  const output = new FakeElement('pdf-output-card');
  output.classList.add('hidden');
  const link = new FakeElement('pdf-download-btn');
  const elements = {
    'pdf-process-btn': btn,
    'pdf-output-card': output,
    'pdf-download-btn': link
  };
  const document = {
    readyState: 'loading',
    addEventListener() {},
    getElementById(id) {
      return elements[id] || null;
    }
  };
  const alerts = [];
  const consoleErrors = [];
  let loads = 0;
  let saves = 0;
  let textReads = 0;
  const inputPageCount = options.pageCount || 2;
  const makePages = () => Array.from({ length: inputPageCount }, (_, index) => ({
    getSize: () => ({ width: index ? 420 : 612, height: index ? 595 : 792 }),
    getRotation: () => ({ angle: index ? 90 : 0 })
  }));
  const sourceDoc = {
    getPages: makePages,
    save: async () => {
      saves++;
      return options.optimizedBytes || pdfBytes(240 * 1024, 'optimized');
    }
  };
  const outputDoc = { getPages: makePages };
  const PDFLib = {
    PDFDocument: {
      load: async bytes => {
        loads++;
        if (options.invalid) throw new Error('Invalid PDF fixture');
        return String.fromCharCode(...bytes.slice(5, 15)).includes('optimized')
          ? outputDoc
          : sourceDoc;
      }
    }
  };
  const pdfjsLib = {
    GlobalWorkerOptions: {},
    getDocument: () => ({
      promise: Promise.resolve({
        numPages: inputPageCount,
        destroy: async () => {},
        getPage: async () => ({
          getTextContent: async () => {
            textReads++;
            const text = options.textMismatch && textReads > inputPageCount
              ? 'changed text'
              : 'preserved text';
            return { items: [{ str: text }] };
          }
        })
      })
    })
  };
  const window = { PDFLib, pdfjsLib };
  const context = {
    window,
    document,
    PDFLib,
    pdfjsLib,
    Blob,
    Uint8Array,
    ArrayBuffer,
    URL,
    console: { error: error => consoleErrors.push(error) },
    alert: message => alerts.push(message),
    setTimeout,
    Promise
  };
  vm.createContext(context);
  vm.runInContext(pdfSource, context);
  const suite = vm.runInContext('PDFSuite', context);
  suite.showDownloadResult = (blob, filename, statusText, downloadLabel) => {
    context.__result = { blob, filename, statusText, downloadLabel };
  };
  const original = options.originalBytes || pdfBytes(options.inputSize || 400 * 1024);
  suite.uploadedFiles = [{
    size: original.byteLength,
    arrayBuffer: async () => original.buffer.slice(
      original.byteOffset,
      original.byteOffset + original.byteLength
    )
  }];
  suite.targetLimitKb = options.targetLimitKb || 100;
  return {
    suite,
    context,
    alerts,
    consoleErrors,
    counts: () => ({ loads, saves, textReads }),
    result: () => context.__result
  };
}

test('PDF optimization preserves text and reports actual sizes for each target', async () => {
  for (const target of [100, 200, 300]) {
    const harness = createPdfContext({ targetLimitKb: target });
    await harness.suite.processCompress();
    const result = harness.result();
    assert.ok(result);
    assert.equal(result.blob.size, 240 * 1024);
    assert.equal(result.filename, 'examresizer.me_compress.pdf');
    assert.equal(
      result.statusText.includes('Best readable alternative'),
      target < 240
    );
    assert.equal(result.statusText.includes('Losslessly optimized PDF'), target >= 240);
    assert.ok(harness.counts().textReads >= 4);
    assert.equal(harness.alerts.length, 0);
  }
});

test('PDFs already below the selected limit are preserved without rewriting', async () => {
  const harness = createPdfContext({
    targetLimitKb: 100,
    originalBytes: pdfBytes(20 * 1024)
  });
  await harness.suite.processCompress();
  assert.equal(harness.result().blob.size, 20 * 1024);
  assert.match(harness.result().statusText, /preserved without recompression/i);
  assert.equal(harness.counts().saves, 0);
});

test('larger lossless output falls back to the untouched original', async () => {
  const harness = createPdfContext({
    targetLimitKb: 100,
    inputSize: 400 * 1024,
    optimizedBytes: pdfBytes(500 * 1024, 'larger')
  });
  await harness.suite.processCompress();
  assert.equal(harness.result().blob.size, 400 * 1024);
  assert.match(harness.result().statusText, /Best readable alternative/);
});

test('PDF optimization rejects changed text and invalid files', async () => {
  const changedText = createPdfContext({ textMismatch: true });
  await changedText.suite.processCompress();
  assert.equal(changedText.result(), undefined);
  assert.match(changedText.alerts[0], /Could not safely optimize/);

  const invalid = createPdfContext({ invalid: true });
  await invalid.suite.processCompress();
  assert.equal(invalid.result(), undefined);
  assert.match(invalid.alerts[0], /Could not safely optimize/);
});

test('stale PDF work cannot replace a newer selected file result', async () => {
  let releaseFirst;
  const firstBuffer = new Promise(resolve => {
    releaseFirst = resolve;
  });
  const harness = createPdfContext({ originalBytes: pdfBytes(20 * 1024) });
  harness.suite.targetLimitKb = 10;
  harness.suite.uploadedFiles[0].arrayBuffer = () => firstBuffer;
  const firstRun = harness.suite.processCompress();
  await Promise.resolve();

  harness.suite.invalidateCompression();
  harness.suite.targetLimitKb = 100;
  const replacement = pdfBytes(15 * 1024, 'replacement');
  harness.suite.uploadedFiles = [{
    size: replacement.byteLength,
    arrayBuffer: async () => replacement.buffer.slice(
      replacement.byteOffset,
      replacement.byteOffset + replacement.byteLength
    )
  }];
  await harness.suite.processCompress();
  releaseFirst(pdfBytes(20 * 1024).buffer);
  await firstRun;

  assert.equal(harness.result().blob.size, 15 * 1024);
  assert.match(harness.result().statusText, /within the 100 KB limit/);
});
