/**
 * ExamResizer Pro - Ultra-Fast Clean PDF Suite
 * Document processing runs locally in the browser.
 * Tools: Compress, Merge, Img2PDF, PDF2Img, Split/Extract Pages
 */

if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    '/vendor/pdf.worker.min.js';
}

const PDFSuite = {
  activeTool: 'compress',
  uploadedFiles: [],
  targetLimitKb: 100,
  lastObjectUrl: null,
  compressionRequestId: 0,
  compressing: false,
  compressionWorker: null,
  compressionCancel: null,
  maxCompressionInputBytes: 25 * 1024 * 1024,
  maxCompressionPages: 100,

  init() {
    this.renderUI();

    const tool = location.hash.slice(1);
    if (tool && document.getElementById('tool-btn-'+tool) && tool !== this.activeTool) this.setTool(tool);
    else document.querySelectorAll('.pdf-tool-card').forEach(b => {
      b.setAttribute('aria-pressed', String(b.id === 'tool-btn-'+this.activeTool));
    });
    window.addEventListener('hashchange', () => {
      const next = location.hash.slice(1);
      if (document.getElementById('tool-btn-'+next) && this.activeTool !== next) this.setTool(next);
    });
  },

  revokeLastUrl() {
    if (this.lastObjectUrl) {
      try {
        URL.revokeObjectURL(this.lastObjectUrl);
      } catch (_) {}
      this.lastObjectUrl = null;
    }
  },

  clearDownloadResult() {
    this.revokeLastUrl();
    const outputCard = document.getElementById('pdf-output-card');
    const downloadBtn = document.getElementById('pdf-download-btn');
    if (outputCard) outputCard.classList.add('hidden');
    if (downloadBtn) {
      downloadBtn.removeAttribute('href');
      downloadBtn.removeAttribute('download');
      downloadBtn.classList.add('hidden');
    }
  },

  invalidateCompression() {
    this.compressionRequestId++;
    const cancelWorker = this.compressionCancel;
    this.compressionCancel = null;
    if (cancelWorker) {
      cancelWorker();
    } else if (this.compressionWorker) {
      this.compressionWorker.terminate();
      this.compressionWorker = null;
    }
    this.compressing = false;
    this.clearDownloadResult();
    const cancelBtn = document.getElementById('pdf-compression-cancel-btn');
    if (cancelBtn) cancelBtn.hidden = true;
    const btn = document.getElementById('pdf-process-btn');
    if (btn && this.activeTool === 'compress') {
      btn.disabled = this.uploadedFiles.length === 0;
      btn.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4"></i><span>Compress PDF</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  ensureLibs(needPdfLib = true, needPdfJs = false) {
    if (needPdfLib && !window.PDFLib) {
      alert('PDF engine (PDFLib) is not loaded. Please refresh and try again.');
      return false;
    }
    if (needPdfJs && !window.pdfjsLib) {
      alert('PDF renderer (pdfjsLib) is not loaded. Please refresh and try again.');
      return false;
    }
    return true;
  },

  canvasToBlobAsync(canvas, mimeType = 'image/jpeg', quality = 0.85) {
    return new Promise((resolve, reject) => {
      if (!canvas || typeof canvas.toBlob !== 'function') {
        reject(new Error('Canvas toBlob unsupported'));
        return;
      }
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create blob from canvas'));
        },
        mimeType,
        quality
      );
    });
  },

  renderUI() {
    const container = document.getElementById('pdf-studio-root');
    if (!container) return;

    container.innerHTML = `
      <div class="glass-card rounded-2xl p-4 sm:p-6 border border-amber-400/30 max-w-full overflow-x-hidden">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div>
            <h2 class="font-heading font-bold text-lg sm:text-xl text-white flex items-center">
              <i data-lucide="file-cog" class="w-5 h-5 text-amber-400 mr-2 shrink-0"></i>
              Choose a PDF tool
            </h2>
            <p class="text-xs text-slate-400">Files stay on your device.</p>
          </div>
          <button type="button" onclick="switchZone('resizer-zone')" class="text-xs text-slate-300 hover:text-amber-300 flex items-center space-x-1 cursor-pointer shrink-0">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
            <span>Photo &amp; signature</span>
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3 mt-5">
          <button type="button" onclick="PDFSuite.setTool('compress')" id="tool-btn-compress" class="pdf-tool-card p-3 rounded-xl border border-amber-400 bg-amber-500/20 text-center transition cursor-pointer">
            <i data-lucide="minimize-2" class="w-5 h-5 text-amber-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Compress PDF</h4>
            <p class="text-[10px] text-amber-200">Set a size limit</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('merge')" id="tool-btn-merge" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="git-merge" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Merge PDFs</h4>
            <p class="text-[10px] text-slate-400">Combine files</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('img2pdf')" id="tool-btn-img2pdf" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="images" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Images to PDF</h4>
            <p class="text-[10px] text-slate-400">Create A4 pages</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('pdf2img')" id="tool-btn-pdf2img" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="file-image" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">PDF to JPG</h4>
            <p class="text-[10px] text-slate-400">Save one page</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('split')" id="tool-btn-split" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="scissors" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Extract pages</h4>
            <p class="text-[10px] text-slate-400">Choose a range</p>
          </button>
        </div>

        <div class="mt-6 glass-card p-4 sm:p-5 rounded-xl border border-white/10 space-y-4" id="pdf-workspace"></div>

        <div id="pdf-output-card" class="hidden mt-4 p-4 rounded-xl glass-card border border-amber-400/40 text-center space-y-3">
          <div id="pdf-result-status" class="text-xs font-bold text-amber-300"></div>
          <a id="pdf-download-btn" class="inline-flex items-center justify-center space-x-2 w-full py-3 luxury-action-btn text-black font-extrabold text-xs rounded-xl transition cursor-pointer">
            <i data-lucide="download" class="w-4 h-4"></i>
            <span id="pdf-download-text">Download Result</span>
          </a>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();
    this.updateWorkspace();
  },

  setTool(tool) {
    if (this.activeTool === tool && document.querySelector('#pdf-workspace input')) return;
    this.invalidateCompression();
    this.activeTool = tool;
    if (typeof location !== 'undefined') history.replaceState(null, '', '#'+tool);
    this.uploadedFiles = [];

    document.querySelectorAll('.pdf-tool-card').forEach(b => {
      b.setAttribute('aria-pressed', String(b.id === 'tool-btn-'+tool));
      b.classList.remove('border-amber-400', 'bg-amber-500/20');
      b.classList.add('border-white/10', 'bg-white/5');
    });

    const activeBtn = document.getElementById(`tool-btn-${tool}`);
    if (activeBtn) {
      activeBtn.classList.add('border-amber-400', 'bg-amber-500/20');
      activeBtn.classList.remove('border-white/10', 'bg-white/5');
    }

    this.updateWorkspace();
  },

  updateWorkspace() {
    const ws = document.getElementById('pdf-workspace');
    if (!ws) return;

    if (this.activeTool === 'compress') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="text-xs font-bold text-white uppercase tracking-wider">Maximum File Size (1 KB = 1,000 bytes)</label>
            <div class="flex space-x-2 text-xs">
              ${[100, 200, 300].map(kb => `
                <button type="button" onclick="PDFSuite.setCompressLimit(${kb})" id="limit-${kb}" aria-pressed="${this.targetLimitKb === kb}" class="px-2.5 py-1 rounded cursor-pointer ${this.targetLimitKb === kb ? 'bg-amber-400 text-black font-extrabold' : 'bg-white/5 border border-white/10 text-slate-300'}">${kb} KB</button>
              `).join('')}
            </div>
          </div>
          <div id="pdf-drop-box" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" onclick="document.getElementById('pdfFileInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="minimize-2" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Choose a PDF</p>
            <p class="text-[11px] text-slate-400 mt-1">Lossless cleanup first, then adaptive image compression. Selectable text and vectors stay intact; image-heavy files are processed locally in a cancellable worker.</p>
            <input type="file" id="pdfFileInput" class="hidden" accept="application/pdf,.pdf" onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processCompress()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>Compress PDF</span>
          </button>
          <button type="button" id="pdf-compression-cancel-btn" onclick="PDFSuite.cancelCompression()" hidden class="w-full py-2.5 rounded-xl border border-rose-400/40 text-rose-200 text-xs font-bold hover:bg-rose-500/10">
            Cancel Compression
          </button>
        </div>
      `;
    } else if (this.activeTool === 'merge') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" onclick="document.getElementById('mergePdfInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="git-merge" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Choose two or more PDFs</p>
            <p class="text-[11px] text-slate-400 mt-1">Combine marksheets or certificates in selected order</p>
            <input type="file" id="mergePdfInput" class="hidden" accept="application/pdf,.pdf" multiple onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div id="pdf-file-list" class="text-[11px] text-slate-300 space-y-1"></div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processMergePdfs()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="layers" class="w-4 h-4"></i>
            <span>Merge PDFs</span>
          </button>
        </div>
      `;
    } else if (this.activeTool === 'img2pdf') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" onclick="document.getElementById('img2pdfInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="images" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Choose images</p>
            <p class="text-[11px] text-slate-400 mt-1">Convert JPG, PNG, or WebP scans into clean A4 PDF</p>
            <input type="file" id="img2pdfInput" class="hidden" accept="image/*,.jpg,.jpeg,.png,.webp" multiple onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div id="pdf-file-list" class="text-[11px] text-slate-300 space-y-1"></div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processImagesToPdf()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="file-check" class="w-4 h-4"></i>
            <span>Create A4 PDF</span>
          </button>
        </div>
      `;
    } else if (this.activeTool === 'pdf2img') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" onclick="document.getElementById('pdf2imgInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="file-image" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Select a PDF to save a page as JPG</p>
            <p class="text-[11px] text-slate-400 mt-1">Renders selected page into a crisp high-res JPG</p>
            <input type="file" id="pdf2imgInput" class="hidden" accept="application/pdf,.pdf" onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label for="pdf2img-page-num" class="text-xs text-white">Page Number to Extract:</label>
            <input type="number" id="pdf2img-page-num" min="1" value="1" class="px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white text-xs w-24 text-center focus:border-amber-400 outline-none">
          </div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processPdfToImg()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="download" class="w-4 h-4"></i>
            <span>Save page as JPG</span>
          </button>
        </div>
      `;
    } else if (this.activeTool === 'split') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" onclick="document.getElementById('splitPdfInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="scissors" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Select a PDF to extract pages</p>
            <p class="text-[11px] text-slate-400 mt-1">Enter page numbers or ascending ranges. Pages follow your order. Repeats are included once.</p>
            <input type="file" id="splitPdfInput" class="hidden" accept="application/pdf,.pdf" onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label for="split-page-range" class="text-xs text-white">Pages to Extract (e.g., 1 or 1-2):</label>
            <input type="text" id="split-page-range" value="1" class="px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white text-xs w-28 text-center focus:border-amber-400 outline-none">
          </div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processSplitPdf()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="file-minus" class="w-4 h-4"></i>
            <span>Extract pages</span>
          </button>
        </div>
      `;
    }

    const pageChoice = document.getElementById('split-page-range') || document.getElementById('pdf2img-page-num');
    if (pageChoice) pageChoice.addEventListener('input', () => {
      this.invalidateCompression();
      const button = document.getElementById('pdf-process-btn');
      button.disabled = !this.uploadedFiles.length;
      button.textContent = this.activeTool === 'split' ? 'Extract pages' : 'Save page as JPG';
    });
    if (window.lucide) lucide.createIcons();
  },

  setCompressLimit(kb) {
    if (![100, 200, 300].includes(kb)) {
      console.error(`Unsupported PDF compression target: ${kb} KB.`);
      return;
    }
    if (kb !== this.targetLimitKb) this.invalidateCompression();
    this.targetLimitKb = kb;
    [100, 200, 300].forEach(val => {
      const btn = document.getElementById(`limit-${val}`);
      if (btn) {
        btn.setAttribute('aria-pressed', String(val === kb));
        btn.className = val === kb
          ? 'px-2.5 py-1 rounded bg-amber-400 text-black font-extrabold cursor-pointer'
          : 'px-2.5 py-1 rounded bg-white/5 border border-white/10 text-slate-300 cursor-pointer';
      }
    });
  },

  handleFileSelect(e) {
    const inputEl = e && e.target ? e.target : null;
    const files = inputEl && inputEl.files ? Array.from(inputEl.files) : [];
    if (!files.length) return;
    if (this.activeTool === 'compress' && files[0].size > this.maxCompressionInputBytes) {
      this.uploadedFiles = [];
      this.invalidateCompression();
      document.getElementById('pdf-file-label').textContent = 'Choose a different PDF';
      if (inputEl) inputEl.value = '';
      alert(`Please select a PDF smaller than ${(this.maxCompressionInputBytes / (1024 * 1024)).toFixed(0)} MB for safe browser processing.`);
      return;
    }
    this.uploadedFiles = files;
    const actionNames = {merge:'Merge PDFs', img2pdf:'Create A4 PDF', pdf2img:'Save page as JPG', split:'Extract pages'};
    const process = document.getElementById('pdf-process-btn');
    if (process && actionNames[this.activeTool]) process.textContent = actionNames[this.activeTool];
    this.invalidateCompression();

    const label = document.getElementById('pdf-file-label');
    if (label) {
      if (files.length === 1) {
        const sz = (files[0].size / 1000).toFixed(1);
        label.innerText = `Selected: ${files[0].name} (${sz} KB)`;
      } else {
        label.innerText = `Selected: ${files.length} Files ready to process`;
      }
    }

    const listEl = document.getElementById('pdf-file-list');
    if (listEl) {
      listEl.replaceChildren();
      if (files.length > 1) files.forEach((file, index) => {
        const row = document.createElement('div');
        row.className = 'truncate';
        row.textContent = `${index + 1}. ${file.name} (${(file.size / 1000).toFixed(1)} KB)`;
        listEl.append(row);
      });
    }

    const procBtn = document.getElementById('pdf-process-btn');
    if (procBtn) {
      procBtn.disabled = this.activeTool === 'merge' && files.length < 2;
      if (procBtn.disabled && label) label.innerText += ' · Select at least two PDFs together.';
      procBtn.className =
        'w-full py-3.5 rounded-xl luxury-action-btn text-black font-extrabold text-xs transition cursor-pointer flex items-center justify-center space-x-2';
    }

    if (inputEl) inputEl.value = '';
  },

  parsePageIndices(rangeStr, totalPages) {
    const raw = String(rangeStr || '').trim();
    if (!raw || totalPages < 1) return [];
    const chosen = new Set();
    // Validate the entire request. Returning a subset can omit a certificate.
    for (const part of raw.split(',')) {
      const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part.trim());
      if (!match) return [];
      const from = Number(match[1]);
      const to = Number(match[2] ?? match[1]);
      if (from < 1 || to < from || to > totalPages) return [];
      for (let p = from; p <= to; p++) chosen.add(p - 1);
    }
    return [...chosen];
  },

  beginConversion(button) {
    const id = ++this.compressionRequestId;
    this.clearDownloadResult();
    button.disabled = true;
    return () => this.compressionRequestId === id;
  },

  async normalizeImageForPdf(file, pdfDoc) {
    const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);
    const isJpg = file.type === 'image/jpeg' || /\.(jpe?g)$/i.test(file.name);
    const rawBuffer = await file.arrayBuffer();

    if (isPng) {
      try {
        return await pdfDoc.embedPng(rawBuffer);
      } catch (_) {}
    }
    // pdf-lib embeds raw JPEG pixels without applying EXIF orientation.
    // Decode camera images through the browser before placing them on A4.
    const hasExif = isJpg && new TextDecoder('latin1').decode(new Uint8Array(rawBuffer,0,Math.min(rawBuffer.byteLength,65536))).includes('Exif');
    if (isJpg && !hasExif) {
      try {
        return await pdfDoc.embedJpg(rawBuffer);
      } catch (_) {}
    }

    const tempUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image load failed'));
        el.src = tempUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, img.naturalWidth || img.width);
      canvas.height = Math.max(1, img.naturalHeight || img.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const jpgBlob = await this.canvasToBlobAsync(canvas, 'image/jpeg', 0.9);
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
      canvas.width = 0;
      canvas.height = 0;
      return await pdfDoc.embedJpg(jpgBytes);
    } finally {
      URL.revokeObjectURL(tempUrl);
    }
  },

  async extractPdfTextPages(bytes) {
    const pdf = await pdfjsLib.getDocument({ isEvalSupported:false, data: new Uint8Array(bytes) }).promise;
    const pageCount = pdf.numPages;
    const textPages = [];
    const pageMetrics = [];
    try {
      if (pageCount > this.maxCompressionPages) {
        throw new Error('PDFs with more than ' + this.maxCompressionPages + ' pages are not accepted.');
      }
      for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1 });
        pageMetrics.push({
          width: viewport.width,
          height: viewport.height,
          rotation: page.rotate
        });
        const content = await page.getTextContent();
        textPages.push(content.items
          .map(item => item.str || '')
          .join('')
          .replace(/\s+/g, ' ')
          .trim());
      }
    } finally {
      await pdf.destroy();
    }
    return { pageCount, pageMetrics, textPages };
  },

  formatCompressionSummary(originalBytes, outputBytes, targetLimitKb, targetAchieved, note) {
    const reduction = outputBytes === null || originalBytes === 0
      ? 0
      : Math.max(0, ((originalBytes - outputBytes) / originalBytes) * 100);
    return [
      `Original file size: ${this.formatFileSize(originalBytes)}`,
      `Compressed file size: ${outputBytes === null ? 'Not generated' : this.formatFileSize(outputBytes)}`,
      `Selected target: ${targetLimitKb} KB maximum`,
      `Actual reduction: ${reduction.toFixed(1)}%`,
      `Target achieved: ${targetAchieved ? 'Yes' : 'No'}`,
      note
    ].filter(Boolean).join('\n');
  },

  formatFileSize(bytes) {
    return `${(bytes / 1000).toFixed(1)} KB (${bytes.toLocaleString('en-US')} bytes)`;
  },

  showCompressionStatus(blob, statusText, downloadLabel) {
    const outputCard = document.getElementById('pdf-output-card');
    const status = document.getElementById('pdf-result-status');
    const downloadBtn = document.getElementById('pdf-download-btn');
    const downloadText = document.getElementById('pdf-download-text');
    if (!outputCard || !status || !downloadBtn) return;

    this.revokeLastUrl();
    downloadBtn.removeAttribute('href');
    downloadBtn.removeAttribute('download');
    status.innerText = statusText;
    if (blob) {
      this.lastObjectUrl = URL.createObjectURL(blob);
      downloadBtn.href = this.lastObjectUrl;
      downloadBtn.download = 'examresizer.me_compress.pdf';
      downloadBtn.classList.remove('hidden');
      if (downloadText) downloadText.innerText = downloadLabel;
    } else {
      downloadBtn.classList.add('hidden');
    }
    outputCard.classList.remove('hidden');
    outputCard.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest' });
  },

  runCompressionWorker(inputBuffer, targetBytes, requestId, onProgress) {
    return new Promise((resolve, reject) => {
      const worker = new Worker('/js/pdf-compression.worker.js');
      this.compressionWorker = worker;
      let settled = false;
      let cancelWorker;

      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        worker.terminate();
        if (this.compressionWorker === worker) this.compressionWorker = null;
        if (this.compressionCancel === cancelWorker) this.compressionCancel = null;
        callback(value);
      };

      cancelWorker = () => finish(resolve, null);
      this.compressionCancel = cancelWorker;
      worker.onmessage = event => {
        const message = event.data || {};
        if (message.requestId !== requestId || requestId !== this.compressionRequestId) return;
        if (message.type === 'progress') {
          onProgress(message);
        } else if (message.type === 'result') {
          finish(resolve, message);
        } else if (message.type === 'error') {
          finish(reject, new Error(message.message || 'The PDF compression worker failed.'));
        }
      };
      worker.onerror = event => {
        event.preventDefault();
        finish(reject, new Error('The PDF compression worker could not complete the request.'));
      };
      worker.onmessageerror = () => {
        finish(reject, new Error('The PDF compression worker returned an unreadable response.'));
      };
      worker.postMessage(
        { type: 'compress', requestId, inputBuffer, targetBytes },
        [inputBuffer]
      );
    });
  },

  cancelCompression() {
    if (!this.compressing) return;
    const requestId = this.compressionRequestId;
    this.invalidateCompression();
    if (requestId !== this.compressionRequestId) {
      this.showCompressionStatus(
        null,
        this.formatCompressionSummary(
          this.uploadedFiles[0] ? this.uploadedFiles[0].size : 0,
          null,
          this.targetLimitKb,
          false,
          'Compression cancelled. The original file was not changed and no output was created.'
        )
      );
    }
  },

  async processCompress() {
    if (!this.uploadedFiles[0] || !this.ensureLibs(false, true) || this.compressing) return;
    const file = this.uploadedFiles[0];
    const targetLimitKb = this.targetLimitKb;
    const targetBytes = targetLimitKb * 1000;
    const requestId = ++this.compressionRequestId;
    const btn = document.getElementById('pdf-process-btn');
    const cancelBtn = document.getElementById('pdf-compression-cancel-btn');
    if (!btn) return;
    this.compressing = true;
    this.clearDownloadResult();
    btn.disabled = true;
    btn.innerText = 'Validating source PDF...';
    if (cancelBtn) cancelBtn.hidden = false;

    try {
      if (file.size > this.maxCompressionInputBytes) {
        throw new Error(`PDFs larger than ${(this.maxCompressionInputBytes / (1024 * 1024)).toFixed(0)} MB are not accepted.`);
      }

      const inputBuffer = await file.arrayBuffer();
      if (requestId !== this.compressionRequestId) return;
      const sourceInfo = await this.extractPdfTextPages(inputBuffer.slice(0));
      if (requestId !== this.compressionRequestId) return;
      if (!sourceInfo.pageCount) throw new Error('The PDF contains no readable pages.');
      if (sourceInfo.pageCount > this.maxCompressionPages) {
        throw new Error(`PDFs with more than ${this.maxCompressionPages} pages are not accepted for bounded browser processing.`);
      }

      if (file.size <= targetBytes) {
        this.showCompressionStatus(
          null,
          this.formatCompressionSummary(
            file.size,
            null,
            targetLimitKb,
            true,
            'Compression is unnecessary: the validated original is already within the selected limit. No replacement file was generated.'
          )
        );
        return;
      }

      btn.innerText = 'Running lossless cleanup and adaptive image candidates...';
      const result = await this.runCompressionWorker(
        inputBuffer,
        targetBytes,
        requestId,
        progress => {
          if (requestId !== this.compressionRequestId) return;
          if (progress.stage === 'lossless') {
            btn.innerText = 'Applying lossless PDF optimization...';
          } else if (progress.stage === 'engine') {
            btn.innerText = 'Loading local image-compression engine...';
          } else if (progress.stage === 'candidate') {
            btn.innerText = `Testing quality candidate ${progress.index} of ${progress.total}...`;
          } else {
            btn.innerText = 'Verifying compressed PDF...';
          }
        }
      );
      if (requestId !== this.compressionRequestId || !result) return;

      if (result.kind === 'signed') {
        this.showCompressionStatus(
          null,
          this.formatCompressionSummary(
            file.size,
            null,
            targetLimitKb,
            false,
            'This digitally signed PDF was left unchanged to protect its cryptographic signature. Compression would invalidate that signature.'
          )
        );
        return;
      }

      const outputBytes = result.outputBuffer
        ? new Uint8Array(result.outputBuffer)
        : null;
      const outputSize = outputBytes ? outputBytes.byteLength : result.outputSize;
      const metTarget = outputBytes !== null && outputSize <= targetBytes;
      const savedBytes = outputBytes === null ? 0 : file.size - outputSize;
      const reduction = file.size ? (savedBytes / file.size) * 100 : 0;
      const meaningfulReduction = savedBytes >= 1000 && reduction >= 1;
      let outputText = '';

      if (outputBytes && savedBytes > 0) {
        const outputInfo = await this.extractPdfTextPages(outputBytes.slice().buffer);
        if (requestId !== this.compressionRequestId) return;
        if (outputInfo.pageCount !== sourceInfo.pageCount
          || outputInfo.textPages.some((text, index) => text !== sourceInfo.textPages[index])
          || outputInfo.pageMetrics.some((page, index) => {
            const source = sourceInfo.pageMetrics[index];
            return !source
              || Math.abs(page.width - source.width) > 0.01
              || Math.abs(page.height - source.height) > 0.01
              || page.rotation !== source.rotation;
          })) {
          throw new Error('The output failed independent PDF.js checks for text, page count, page dimensions, or orientation.');
        }
        outputText = `Pages, orientation, dimensions, and selectable text verified (${outputInfo.pageCount} page(s)).`;
      }

      let note = '';
      if (!outputBytes || savedBytes <= 0) {
        note = 'No smaller PDF was produced. No download is offered and compression is not reported as successful.';
      } else if (!metTarget) {
        note = `The target was not reached. The smaller alternative passed PDF structure and selectable-text checks, but automated checks cannot guarantee visual readability; inspect pages at 100% and 200% zoom before use.${result.quality ? ` Best selected image candidate: ${result.quality.dpi} DPI / JPEG quality ${result.quality.quality}.` : ''}`;
      } else {
        note = result.stage === 'rgb-jpeg'
          ? `Target met by converting one RGB image to JPEG at quality ${result.quality.quality}. Check fine lines and small print at high zoom. ${outputText}`
          : `Target met${result.quality ? ` at ${result.quality.dpi} DPI / JPEG quality ${result.quality.quality}` : ' by lossless optimization'}. ${outputText}`;
      }
      if (result.losslessSkipped) {
        note += ' The separate lossless pass was unavailable; the selected adaptive output still passed validation.';
      }
      if (result.rejectedCandidates) {
        note += ` ${result.rejectedCandidates} candidate(s) failed PDF structure checks and were discarded.`;
      }
      const imageReport = result.report && result.report.images;
      if (imageReport && imageReport.skipped_by_reason.length) {
        const skipped = imageReport.skipped_by_reason
          .map(item => `${item.images} ${item.reason}`)
          .join(', ');
        note += ` Some image streams were preserved because their format or safety checks did not permit recompression (${skipped}).`;
      }

      const allowDownload = outputBytes
        && savedBytes > 0
        && (metTarget || meaningfulReduction);
      if (!allowDownload && outputBytes && savedBytes > 0) {
        note += ' The size change was below the 1% / 1 KB threshold, so no download is offered as a meaningful compression result.';
      }
      const statusText = this.formatCompressionSummary(
        file.size,
        outputBytes ? outputSize : (result.outputSize || null),
        targetLimitKb,
        metTarget,
        note
      );
      const downloadLabel = metTarget
        ? 'Download Compressed PDF'
        : `Download Quality-Limited Alternative (${(outputSize / 1000).toFixed(1)} KB)`;
      this.showCompressionStatus(
        allowDownload ? new Blob([outputBytes], { type: 'application/pdf' }) : null,
        statusText,
        downloadLabel
      );
    } catch (err) {
      console.error(err);
      if (requestId === this.compressionRequestId) {
        alert(`Could not safely compress this PDF. ${err && err.message ? err.message : 'It may be invalid, password-protected, or unsupported.'}`);
      }
    } finally {
      if (requestId === this.compressionRequestId) {
        this.compressing = false;
        this.compressionCancel = null;
        if (cancelBtn) cancelBtn.hidden = true;
        btn.disabled = false;
        btn.innerText = 'Compress PDF';
        if (window.lucide) lucide.createIcons();
      }
    }
  },

  async processMergePdfs() {
    if (this.uploadedFiles.length < 2) {
      alert('Please select at least 2 PDF files to merge.');
      return;
    }
    if (!this.ensureLibs(true, false)) return;

    const btn = document.getElementById('pdf-process-btn');
    const current = this.beginConversion(btn);
    btn.innerHTML = `<span>Merging Documents...</span>`;

    try {
      const mergedPdf = await PDFLib.PDFDocument.create();
      let addedPages = 0;

      for (const file of this.uploadedFiles) {
        if (!current()) return;
        const fileBuffer = await file.arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(fileBuffer);
        const indices = pdf.getPageIndices();
        if (!indices.length) throw new Error('Empty PDF');
        const copiedPages = await mergedPdf.copyPages(pdf, indices);
        copiedPages.forEach(page => {
          mergedPdf.addPage(page);
          addedPages++;
        });
      }

      if (!current()) return;
      if (!addedPages) {
        alert('No readable pages found in selected PDFs.');
        return;
      }

      const mergedBytes = await mergedPdf.save({ useObjectStreams: true });
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      if (!current()) return;
      this.showDownloadResult(
        blob,
        'examresizer.me_merge.pdf',
        `Merged ${this.uploadedFiles.length} PDFs (${addedPages} pages)`
      );
    } catch (err) {
      if (!current()) return;
      alert('Error merging PDFs. Check that files are valid unlocked PDFs.');
    } finally {
      if (!current()) return;
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="layers" class="w-4 h-4"></i><span>Merge PDFs</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  async processImagesToPdf() {
    if (!this.uploadedFiles.length || !this.ensureLibs(true, false)) return;
    const btn = document.getElementById('pdf-process-btn');
    const current = this.beginConversion(btn);
    btn.innerHTML = `<span>Generating A4 PDF...</span>`;

    try {
      const pdfDoc = await PDFLib.PDFDocument.create();
      for (const file of this.uploadedFiles) {
        if (!current()) return;
        const image = await this.normalizeImageForPdf(file, pdfDoc);
        const page = pdfDoc.addPage([595.28, 841.89]);
        const fitted = image.scaleToFit(550, 780);
        page.drawImage(image, {
          x: (595.28 - fitted.width) / 2,
          y: (841.89 - fitted.height) / 2,
          width: fitted.width,
          height: fitted.height
        });
      }

      const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      if (!current()) return;
      this.showDownloadResult(
        blob,
        'examresizer.me_img2pdf.pdf',
        `Generated A4 PDF with ${this.uploadedFiles.length} page(s)`
      );
    } catch (err) {
      if (!current()) return;
      alert('Error creating PDF from images.');
    } finally {
      if (!current()) return;
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="file-check" class="w-4 h-4"></i><span>Create A4 PDF</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  async processPdfToImg() {
    if (!this.uploadedFiles[0] || !this.ensureLibs(false, true)) return;
    const pageInp = document.getElementById('pdf2img-page-num');
    const requestedPage = pageInp?.valueAsNumber;
    if (!Number.isSafeInteger(requestedPage) || requestedPage < 1) {
      this.clearDownloadResult();
      alert('Enter a whole page number starting at 1.');
      pageInp?.focus();
      return;
    }
    let pdf, canvas;
    const btn = document.getElementById('pdf-process-btn');
    const current = this.beginConversion(btn);
    btn.innerHTML = `<span>Rendering Page to JPG...</span>`;

    try {
      const file = this.uploadedFiles[0];
      const arrayBuffer = await file.arrayBuffer();
      pdf = await pdfjsLib.getDocument({ isEvalSupported:false, data: new Uint8Array(arrayBuffer) }).promise;
      if (!current()) return;
      const totalPages = pdf.numPages;
      if (requestedPage > totalPages) {
        alert('Choose a page from 1 to ' + totalPages + '. No JPG was created.');
        pageInp.focus();
        return;
      }
      const targetPage = requestedPage;

      const page = await pdf.getPage(targetPage);
      const viewport = page.getViewport({ scale: 2.0 });

      if (viewport.width * viewport.height > 32000000 || Math.max(viewport.width,viewport.height)>16384) {
        alert('This page is too large to render at full resolution in this browser.');
        return;
      }
      canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));

      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob = await this.canvasToBlobAsync(canvas, 'image/jpeg', 0.92);


      if (!current()) return;
      this.showDownloadResult(
        blob,
        `examresizer.me_pdf2img_page_${targetPage}.jpg`,
        `Extracted Page ${targetPage} of ${totalPages} as JPG (${Math.round(viewport.width)}x${Math.round(viewport.height)}px)`
      );
    } catch (err) {
      if (!current()) return;
      alert('Could not render PDF to JPG. Choose a valid, unlocked PDF.');
    } finally {
      if (canvas) canvas.width = canvas.height = 0;
      if (pdf) await pdf.destroy().catch(() => {});
      if (!current()) return;
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="download" class="w-4 h-4"></i><span>Save page as JPG</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  async processSplitPdf() {
    if (!this.uploadedFiles[0] || !this.ensureLibs(true, false)) return;
    const rangeInputEl = document.getElementById('split-page-range');
    const rangeInput = rangeInputEl ? rangeInputEl.value.trim() : '';
    const btn = document.getElementById('pdf-process-btn');
    const current = this.beginConversion(btn);
    btn.innerHTML = `<span>Extracting Pages...</span>`;

    try {
      const file = this.uploadedFiles[0];
      const arrayBuffer = await file.arrayBuffer();
      const srcDoc = await PDFLib.PDFDocument.load(arrayBuffer);
      const totalPages = srcDoc.getPageCount();
      const indices = this.parsePageIndices(rangeInput, totalPages);

      if (!current()) return;
      if (!indices.length) {
        alert(`Invalid page range. This PDF has ${totalPages} page(s).`);
        return;
      }

      const newPdf = await PDFLib.PDFDocument.create();
      const copiedPages = await newPdf.copyPages(srcDoc, indices);
      copiedPages.forEach(p => newPdf.addPage(p));

      const pdfBytes = await newPdf.save({ useObjectStreams: true });
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      if (!current()) return;
      this.showDownloadResult(
        blob,
        'examresizer.me_split.pdf',
        `Extracted ${indices.length} page(s)`
      );
    } catch (err) {
      if (!current()) return;
      alert('Could not extract pages. Choose a valid, unlocked PDF.');
    } finally {
      if (!current()) return;
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="file-minus" class="w-4 h-4"></i><span>Extract pages</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  showDownloadResult(blob, filename, statusText, downloadLabel) {
    const outputCard = document.getElementById('pdf-output-card');
    const status = document.getElementById('pdf-result-status');
    const downloadBtn = document.getElementById('pdf-download-btn');
    const downloadText = document.getElementById('pdf-download-text');

    if (outputCard && status && downloadBtn) {
      this.revokeLastUrl();
      const url = URL.createObjectURL(blob);
      this.lastObjectUrl = url;

      status.innerText = statusText;
      downloadBtn.href = url;
      downloadBtn.download = filename;
      downloadBtn.classList.remove('hidden');
      if (downloadText) downloadText.innerText = downloadLabel || `Download ${filename}`;

      outputCard.classList.remove('hidden');
      outputCard.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest' });
    }
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => PDFSuite.init());
} else {
  PDFSuite.init();
}
