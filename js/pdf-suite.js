/**
 * ExamResizer Pro - Ultra-Fast Clean PDF Suite
 * 100% Client-Side Safe Operations (Zero Server Uploads)
 * Tools: Compress, Merge, Img2PDF, PDF2Img, Split/Extract Pages
 */

if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const PDFSuite = {
  activeTool: 'compress',
  uploadedFiles: [],
  targetLimitKb: 100,
  lastObjectUrl: null,
  compressionRequestId: 0,
  compressing: false,

  init() {
    this.renderUI();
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
    }
  },

  invalidateCompression() {
    this.compressionRequestId++;
    this.compressing = false;
    this.clearDownloadResult();
    const btn = document.getElementById('pdf-process-btn');
    if (btn && this.activeTool === 'compress') {
      btn.disabled = this.uploadedFiles.length === 0;
      btn.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4"></i><span>Optimize PDF for Maximum Size</span>`;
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
              PDF Fast Studio (100% In-Browser Privacy)
            </h2>
            <p class="text-xs text-slate-400">Zero Server Uploads: Fast &amp; Safe Certificate Formatter</p>
          </div>
          <button type="button" onclick="switchZone('resizer-zone')" class="text-xs text-slate-300 hover:text-amber-300 flex items-center space-x-1 cursor-pointer shrink-0">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
            <span>Back to Resizer</span>
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3 mt-5">
          <button type="button" onclick="PDFSuite.setTool('compress')" id="tool-btn-compress" class="pdf-tool-card p-3 rounded-xl border border-amber-400 bg-amber-500/20 text-center transition cursor-pointer">
            <i data-lucide="minimize-2" class="w-5 h-5 text-amber-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Compress</h4>
            <p class="text-[10px] text-amber-200">Maximum 100/200/300 KB</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('merge')" id="tool-btn-merge" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="git-merge" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Merge PDF</h4>
            <p class="text-[10px] text-slate-400">Combine Memos</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('img2pdf')" id="tool-btn-img2pdf" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="images" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Image to PDF</h4>
            <p class="text-[10px] text-slate-400">Clean A4 Scan</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('pdf2img')" id="tool-btn-pdf2img" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="file-image" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">PDF to JPG</h4>
            <p class="text-[10px] text-slate-400">Extract Page JPG</p>
          </button>

          <button type="button" onclick="PDFSuite.setTool('split')" id="tool-btn-split" class="pdf-tool-card p-3 rounded-xl border border-white/10 bg-white/5 text-center hover:bg-white/10 transition cursor-pointer">
            <i data-lucide="scissors" class="w-5 h-5 text-slate-300 mx-auto mb-1"></i>
            <h4 class="font-bold text-xs text-white">Split Pages</h4>
            <p class="text-[10px] text-slate-400">Extract Range</p>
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
    this.invalidateCompression();
    this.activeTool = tool;
    this.uploadedFiles = [];

    document.querySelectorAll('.pdf-tool-card').forEach(b => {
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
            <label class="text-xs font-bold text-white uppercase tracking-wider">Maximum File Size:</label>
            <div class="flex space-x-2 text-xs">
              ${[100, 200, 300].map(kb => `
                <button type="button" onclick="PDFSuite.setCompressLimit(${kb})" id="limit-${kb}" aria-pressed="${this.targetLimitKb === kb}" class="px-2.5 py-1 rounded cursor-pointer ${this.targetLimitKb === kb ? 'bg-amber-400 text-black font-extrabold' : 'bg-white/5 border border-white/10 text-slate-300'}">${kb} KB</button>
              `).join('')}
            </div>
          </div>
          <div id="pdf-drop-box" onclick="document.getElementById('pdfFileInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="minimize-2" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Click to Select Certificate PDF</p>
            <p class="text-[11px] text-slate-400 mt-1">Lossless optimization preserves page content. If the limit would reduce readability, the best readable file is offered instead.</p>
            <input type="file" id="pdfFileInput" class="hidden" accept="application/pdf,.pdf" onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processCompress()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>Optimize PDF for Maximum Size</span>
          </button>
        </div>
      `;
    } else if (this.activeTool === 'merge') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" onclick="document.getElementById('mergePdfInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="git-merge" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Click to Select 2 or More PDF Files</p>
            <p class="text-[11px] text-slate-400 mt-1">Combine marksheets or certificates in selected order</p>
            <input type="file" id="mergePdfInput" class="hidden" accept="application/pdf,.pdf" multiple onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div id="pdf-file-list" class="text-[11px] text-slate-300 space-y-1"></div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processMergePdfs()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="layers" class="w-4 h-4"></i>
            <span>Merge PDFs into Single File</span>
          </button>
        </div>
      `;
    } else if (this.activeTool === 'img2pdf') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" onclick="document.getElementById('img2pdfInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="images" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Click to Select Certificate Images</p>
            <p class="text-[11px] text-slate-400 mt-1">Convert JPG, PNG, or WebP scans into clean A4 PDF</p>
            <input type="file" id="img2pdfInput" class="hidden" accept="image/*,.jpg,.jpeg,.png,.webp" multiple onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div id="pdf-file-list" class="text-[11px] text-slate-300 space-y-1"></div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processImagesToPdf()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="file-check" class="w-4 h-4"></i>
            <span>Convert Images into A4 PDF</span>
          </button>
        </div>
      `;
    } else if (this.activeTool === 'pdf2img') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" onclick="document.getElementById('pdf2imgInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="file-image" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Select PDF to Extract Page as JPG</p>
            <p class="text-[11px] text-slate-400 mt-1">Renders selected page into a crisp high-res JPG</p>
            <input type="file" id="pdf2imgInput" class="hidden" accept="application/pdf,.pdf" onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label for="pdf2img-page-num" class="text-xs text-white">Page Number to Extract:</label>
            <input type="number" id="pdf2img-page-num" min="1" value="1" class="px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white text-xs w-24 text-center focus:border-amber-400 outline-none">
          </div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processPdfToImg()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="download" class="w-4 h-4"></i>
            <span>Extract Selected Page as JPG</span>
          </button>
        </div>
      `;
    } else if (this.activeTool === 'split') {
      ws.innerHTML = `
        <div class="space-y-4">
          <div id="pdf-drop-box" onclick="document.getElementById('splitPdfInput').click()" class="border-2 border-dashed border-amber-400/40 hover:border-amber-300 rounded-xl p-6 sm:p-8 text-center cursor-pointer bg-white/[0.02] transition">
            <i data-lucide="scissors" class="w-9 h-9 text-amber-300 mx-auto mb-2"></i>
            <p class="text-sm font-semibold text-white break-all" id="pdf-file-label">Select PDF to Split / Extract Pages</p>
            <p class="text-[11px] text-slate-400 mt-1">Extract specific pages (e.g., 1, 1-2, or 1,3-4) from a PDF</p>
            <input type="file" id="splitPdfInput" class="hidden" accept="application/pdf,.pdf" onchange="PDFSuite.handleFileSelect(event)">
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label for="split-page-range" class="text-xs text-white">Pages to Extract (e.g., 1 or 1-2):</label>
            <input type="text" id="split-page-range" value="1" class="px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white text-xs w-28 text-center focus:border-amber-400 outline-none">
          </div>
          <button type="button" id="pdf-process-btn" onclick="PDFSuite.processSplitPdf()" disabled class="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 font-extrabold text-xs cursor-not-allowed transition flex items-center justify-center space-x-2">
            <i data-lucide="file-minus" class="w-4 h-4"></i>
            <span>Extract Selected Pages</span>
          </button>
        </div>
      `;
    }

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
    this.uploadedFiles = files;
    this.invalidateCompression();

    const label = document.getElementById('pdf-file-label');
    if (label) {
      if (files.length === 1) {
        const sz = (files[0].size / 1024).toFixed(1);
        label.innerText = `Selected: ${files[0].name} (${sz} KB)`;
      } else {
        label.innerText = `Selected: ${files.length} Files ready to process`;
      }
    }

    const listEl = document.getElementById('pdf-file-list');
    if (listEl) {
      listEl.innerHTML = files.length > 1
        ? files.map((f, i) => `<div class="truncate">${i + 1}. ${f.name} (${(f.size / 1024).toFixed(1)} KB)</div>`).join('')
        : '';
    }

    const procBtn = document.getElementById('pdf-process-btn');
    if (procBtn) {
      procBtn.disabled = false;
      procBtn.className =
        'w-full py-3.5 rounded-xl luxury-action-btn text-black font-extrabold text-xs transition cursor-pointer flex items-center justify-center space-x-2';
    }

    if (inputEl) inputEl.value = '';
  },

  parsePageIndices(rangeStr, totalPages) {
    const raw = String(rangeStr || '').trim();
    if (!raw || totalPages < 1) return [];
    const chosen = new Set();

    raw.split(',').forEach(part => {
      const token = part.trim();
      if (!token) return;
      if (token.includes('-')) {
        const [aRaw, bRaw] = token.split('-').map(s => parseInt(s.trim(), 10));
        if (!Number.isInteger(aRaw) || !Number.isInteger(bRaw)) return;
        const start = Math.max(1, Math.min(aRaw, bRaw));
        const end = Math.min(totalPages, Math.max(aRaw, bRaw));
        for (let p = start; p <= end; p++) chosen.add(p - 1);
      } else {
        const pageNum = parseInt(token, 10);
        if (Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
          chosen.add(pageNum - 1);
        }
      }
    });

    return Array.from(chosen).sort((a, b) => a - b);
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
    if (isJpg) {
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
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
    const textPages = [];
    try {
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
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
    return { pageCount: pdf.numPages, textPages };
  },

  async processCompress() {
    if (!this.uploadedFiles[0] || !this.ensureLibs(true, true) || this.compressing) return;
    const file = this.uploadedFiles[0];
    const targetLimitKb = this.targetLimitKb;
    const requestId = ++this.compressionRequestId;
    const btn = document.getElementById('pdf-process-btn');
    if (!btn) return;
    this.compressing = true;
    this.clearDownloadResult();
    btn.disabled = true;
    btn.innerHTML = `<span>Checking &amp; Optimizing PDF...</span>`;

    try {
      const sourceBytes = new Uint8Array(await file.arrayBuffer());
      const sourcePdf = await PDFLib.PDFDocument.load(sourceBytes);
      const sourcePages = sourcePdf.getPages();
      if (!sourcePages.length) throw new Error('The PDF contains no pages.');
      if (requestId !== this.compressionRequestId) return;

      const originalBlob = new Blob([sourceBytes], { type: 'application/pdf' });
      let bestBlob = originalBlob;
      const alreadyWithinTarget = originalBlob.size <= targetLimitKb * 1024;

      if (!alreadyWithinTarget) {
        const sourceText = await this.extractPdfTextPages(sourceBytes);
        if (sourceText.pageCount !== sourcePages.length) {
          throw new Error('The source PDF page count could not be verified.');
        }
        if (requestId !== this.compressionRequestId) return;

        const optimizedBytes = await sourcePdf.save({ useObjectStreams: true });
        if (requestId !== this.compressionRequestId) return;
        if (!optimizedBytes.length || String.fromCharCode.apply(null, optimizedBytes.subarray(0, 5)) !== '%PDF-') {
          throw new Error('The optimized output is not a valid PDF.');
        }

        const optimizedPdf = await PDFLib.PDFDocument.load(optimizedBytes);
        const optimizedPages = optimizedPdf.getPages();
        if (optimizedPages.length !== sourcePages.length) {
          throw new Error('Lossless optimization changed the page count.');
        }
        sourcePages.forEach(function (page, index) {
          const originalSize = page.getSize();
          const optimizedSize = optimizedPages[index].getSize();
          const originalRotation = page.getRotation().angle;
          const optimizedRotation = optimizedPages[index].getRotation().angle;
          if (Math.abs(originalSize.width - optimizedSize.width) > 0.01
            || Math.abs(originalSize.height - optimizedSize.height) > 0.01
            || originalRotation !== optimizedRotation) {
            throw new Error(`Lossless optimization changed page ${index + 1} dimensions or orientation.`);
          }
        });
        if (requestId !== this.compressionRequestId) return;

        const optimizedText = await this.extractPdfTextPages(optimizedBytes);
        if (requestId !== this.compressionRequestId) return;
        if (optimizedText.pageCount !== sourceText.pageCount
          || optimizedText.textPages.some((text, index) => text !== sourceText.textPages[index])) {
          throw new Error('Lossless optimization did not preserve the page text.');
        }

        const optimizedBlob = new Blob([optimizedBytes], { type: 'application/pdf' });
        if (optimizedBlob.size < originalBlob.size) bestBlob = optimizedBlob;
      }

      if (requestId !== this.compressionRequestId) return;

      const finalKb = bestBlob.size / 1024;
      const metTarget = bestBlob.size <= targetLimitKb * 1024;
      const statusText = alreadyWithinTarget
        ? `Original PDF is already within the ${targetLimitKb} KB limit. Preserved without recompression (${finalKb.toFixed(1)} KB).`
        : metTarget
          ? `Losslessly optimized PDF: ${finalKb.toFixed(1)} KB of ${targetLimitKb} KB (${sourcePages.length} page(s)); text, page size, and page count verified.`
          : `The ${targetLimitKb} KB target cannot be met without reducing readability. Best readable alternative: ${finalKb.toFixed(1)} KB (${sourcePages.length} page(s)); original structure preserved.`;

      this.showDownloadResult(
        bestBlob,
        'examresizer.me_compress.pdf',
        statusText,
        metTarget ? 'Download Optimized PDF' : `Download Best Readable Alternative (${finalKb.toFixed(1)} KB)`
      );
    } catch (err) {
      console.error(err);
      if (requestId === this.compressionRequestId) {
        alert('Could not safely optimize this PDF. It may be invalid, password-protected, or unsupported.');
      }
    } finally {
      if (requestId === this.compressionRequestId) {
        this.compressing = false;
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4"></i><span>Optimize PDF for Maximum Size</span>`;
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
    btn.disabled = true;
    btn.innerHTML = `<span>Merging Documents...</span>`;

    try {
      const mergedPdf = await PDFLib.PDFDocument.create();
      let addedPages = 0;

      for (const file of this.uploadedFiles) {
        const fileBuffer = await file.arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(fileBuffer, { ignoreEncryption: true });
        const indices = pdf.getPageIndices();
        if (!indices.length) continue;
        const copiedPages = await mergedPdf.copyPages(pdf, indices);
        copiedPages.forEach(page => {
          mergedPdf.addPage(page);
          addedPages++;
        });
      }

      if (!addedPages) {
        alert('No readable pages found in selected PDFs.');
        return;
      }

      const mergedBytes = await mergedPdf.save({ useObjectStreams: true });
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      this.showDownloadResult(
        blob,
        'examresizer.me_merge.pdf',
        `Merged ${this.uploadedFiles.length} PDFs (${addedPages} pages)`
      );
    } catch (err) {
      console.error(err);
      alert('Error merging PDFs. Check that files are valid unlocked PDFs.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="layers" class="w-4 h-4"></i><span>Merge PDFs into Single File</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  async processImagesToPdf() {
    if (!this.uploadedFiles.length || !this.ensureLibs(true, false)) return;
    const btn = document.getElementById('pdf-process-btn');
    btn.disabled = true;
    btn.innerHTML = `<span>Generating A4 PDF...</span>`;

    try {
      const pdfDoc = await PDFLib.PDFDocument.create();
      for (const file of this.uploadedFiles) {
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
      this.showDownloadResult(
        blob,
        'examresizer.me_img2pdf.pdf',
        `Generated A4 PDF with ${this.uploadedFiles.length} page(s)`
      );
    } catch (err) {
      console.error(err);
      alert('Error creating PDF from images.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="file-check" class="w-4 h-4"></i><span>Convert Images into A4 PDF</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  async processPdfToImg() {
    if (!this.uploadedFiles[0] || !this.ensureLibs(false, true)) return;
    const pageInp = document.getElementById('pdf2img-page-num');
    const requestedPage = pageInp ? parseInt(pageInp.value, 10) : 1;
    const btn = document.getElementById('pdf-process-btn');
    btn.disabled = true;
    btn.innerHTML = `<span>Rendering Page to JPG...</span>`;

    try {
      const file = this.uploadedFiles[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
      const totalPages = pdf.numPages || 1;
      const targetPage = Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= totalPages
        ? requestedPage
        : 1;
      if (pageInp) pageInp.value = String(targetPage);

      const page = await pdf.getPage(targetPage);
      const viewport = page.getViewport({ scale: 2.0 });

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));

      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob = await this.canvasToBlobAsync(canvas, 'image/jpeg', 0.92);

      canvas.width = 0;
      canvas.height = 0;

      this.showDownloadResult(
        blob,
        `examresizer.me_pdf2img_page_${targetPage}.jpg`,
        `Extracted Page ${targetPage} of ${totalPages} as JPG (${Math.round(viewport.width)}x${Math.round(viewport.height)}px)`
      );
    } catch (err) {
      console.error(err);
      alert('Could not render PDF to JPG.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="download" class="w-4 h-4"></i><span>Extract Selected Page as JPG</span>`;
      if (window.lucide) lucide.createIcons();
    }
  },

  async processSplitPdf() {
    if (!this.uploadedFiles[0] || !this.ensureLibs(true, false)) return;
    const rangeInputEl = document.getElementById('split-page-range');
    const rangeInput = rangeInputEl ? rangeInputEl.value.trim() : '';
    const btn = document.getElementById('pdf-process-btn');
    btn.disabled = true;
    btn.innerHTML = `<span>Extracting Pages...</span>`;

    try {
      const file = this.uploadedFiles[0];
      const arrayBuffer = await file.arrayBuffer();
      const srcDoc = await PDFLib.PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const totalPages = srcDoc.getPageCount();
      const indices = this.parsePageIndices(rangeInput, totalPages);

      if (!indices.length) {
        alert(`Invalid page range. This PDF has ${totalPages} page(s).`);
        return;
      }

      const newPdf = await PDFLib.PDFDocument.create();
      const copiedPages = await newPdf.copyPages(srcDoc, indices);
      copiedPages.forEach(p => newPdf.addPage(p));

      const pdfBytes = await newPdf.save({ useObjectStreams: true });
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      this.showDownloadResult(
        blob,
        'examresizer.me_split.pdf',
        `Extracted ${indices.length} page(s)`
      );
    } catch (err) {
      console.error(err);
      alert('Error splitting PDF.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="file-minus" class="w-4 h-4"></i><span>Extract Selected Pages</span>`;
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
      if (downloadText) downloadText.innerText = downloadLabel || `Download ${filename}`;

      outputCard.classList.remove('hidden');
      outputCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => PDFSuite.init());
} else {
  PDFSuite.init();
}
