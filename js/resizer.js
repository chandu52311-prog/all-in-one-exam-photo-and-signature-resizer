const MAX_SOURCE_DIM = 2200;
const railwaySignature = {sign:{minKb:30,maxKb:49,width:560,height:320}};
const EXAM_PRESETS = {
  ALP:railwaySignature, JE:railwaySignature, NTPCG:railwaySignature, NTPCUG:railwaySignature, LEVEL1:railwaySignature, TECH25:railwaySignature,
  KERALAPSC: {photo:{width:150,height:200,minKb:0,maxKb:30},sign:{width:150,height:100,minKb:0,maxKb:30}},
  SBIPO26: {photo:{width:200,height:230,minKb:20,maxKb:50},sign:{width:140,height:60,minKb:10,maxKb:20}},
  SBIJA26: {photo:{width:200,height:230,minKb:20,maxKb:50},sign:{width:140,height:60,minKb:10,maxKb:20}},
  SBIJA25: {photo:{width:200,height:230,minKb:20,maxKb:50},sign:{width:140,height:60,minKb:10,maxKb:20}},
  CSA16: {photo:{width:200,height:230,minKb:20,maxKb:50},sign:{width:140,height:60,minKb:10,maxKb:20}},
  RRB15: {photo:{width:200,height:230,minKb:20,maxKb:50},sign:{width:140,height:60,minKb:10,maxKb:20}},
  IBPS16: {photo:{width:200,height:230,minKb:20,maxKb:50},sign:{width:140,height:60,minKb:10,maxKb:20}},
  TNPSC: {photo:{width:130,height:170,minKb:20,maxKb:50},sign:{width:230,height:75,minKb:10,maxKb:20}},
  GATE: {
    photo: {minKb:5,maxKb:600,width:350,height:450},
    sign: {minKb:3,maxKb:300,width:480,height:150}
  }
};
let currentExam = 'GATE';
let currentMode = 'photo';
let rawImage = null;
let outputBlob = null;
let outputUrl = null;
let outputWarning = '';
let renderVersion = 0;
let fileVersion = 0;

const $ = (id) => document.getElementById(id);

function getActivePresetKey() {return currentExam;}
function selectedSpec() {
  if (currentExam !== 'CUSTOM') return EXAM_PRESETS[currentExam][currentMode];
  const [width,height,minKb,maxKb] = [...document.querySelectorAll('#customSpec input')].map(el=>el.valueAsNumber);
  if (![width,height,minKb,maxKb].every(Number.isInteger) || Math.min(width,height,maxKb)<1 ||
      Math.max(width,height)>4096 || minKb<0 || maxKb<minKb || maxKb>20000) return null;
  return {width,height,minKb,maxKb};
}
function updateDownloadBtn() {
  const btn = $('downloadBtn');
  if (btn) {
    btn.innerText = outputWarning ? '⚠️ Download Anyway — ' + outputWarning : '📥 Download Resized File';
    btn.style.background = outputWarning ? '#d97706' : '#10b981';
    btn.disabled = false;
  }
}

function triggerDownload() {
  if (!outputUrl || !outputBlob) return;
  const key = getActivePresetKey().toLowerCase();
  const ext = outputBlob.type === 'image/png' ? '.png' : '.jpg';
  const a = document.createElement('a');
  a.href = outputUrl;
  a.download = currentExam === 'TNPSC' ? (currentMode === 'photo' ? 'Photograph.jpg' : 'Signature.jpg') : `examresizer.me_${key}_${currentMode}${ext}`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a && a.parentNode) document.body.removeChild(a);
  }, 500);
  updateDownloadBtn();
}

function resetOutput() {
  const card = $('outputCard');
  if (card) card.style.display = 'none';
  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
    outputUrl = null;
  }
  outputBlob = null;
  outputWarning = '';
  $('outputImg').removeAttribute('src');
  $('downloadBtn').disabled = true;
  renderVersion++;
}

function updateUI() {

  const spec = selectedSpec();
  for (const note of document.querySelectorAll('[data-rule]')) note.hidden = note.dataset.rule !== currentExam;
  $('customSpec').hidden = currentExam !== 'CUSTOM';
  $('generateBtn').disabled = !spec;
  $('specInfo').textContent = spec ? spec.width+' × '+spec.height+' px · '+(spec.minKb ? spec.minKb+'–' : 'up to ')+spec.maxKb+' KB · JPEG' : 'Use whole pixels (1–4096) and a valid KB range up to 20000.';
  const modeLabel = currentMode === 'photo' ? 'Passport Photo' : 'Signature';

  const modeIcon = $('modeIcon');
  if (modeIcon) modeIcon.innerText = currentMode === 'photo' ? '📷' : '✍️';

  const uploadMainText = $('uploadMainText');
  if (uploadMainText) uploadMainText.innerText = 'Tap to Select ' + modeLabel;

  const genBtn = $('generateBtn');
  if (genBtn) genBtn.innerText = currentMode === 'photo' ? '⚡ Generate Your Photo' : '⚡ Generate Your Signature';

  document.querySelectorAll('.exam-btn').forEach((b) => {
    if (b.dataset.exam) {
      b.classList.toggle('active', b.dataset.exam === currentExam);
      b.setAttribute('aria-pressed',String(b.dataset.exam === currentExam));
    }
  });

  const tabPhoto = $('tabPhoto');
  const tabSign = $('tabSign');
  tabPhoto.setAttribute('aria-pressed',String(currentMode==='photo'));
  tabSign.setAttribute('aria-pressed',String(currentMode==='sign'));
  if (tabPhoto) tabPhoto.classList.toggle('active', currentMode === 'photo');
  if (tabSign) tabSign.classList.toggle('active', currentMode === 'sign');

  resetOutput();
}

function clearSelectedImage() {
  fileVersion++;
  if (rawImage instanceof HTMLCanvasElement) releaseCanvas(rawImage);
  rawImage = null;
  const prev = $('inputPreview');
  if (prev) {
    prev.style.display = 'none';
    prev.removeAttribute('src');
  }
  const prompt = $('uploadPrompt');
  if (prompt) prompt.style.display = 'flex';
  const fileInp = $('fileInput');
  if (fileInp) fileInp.value = '';
}

function setMode(mode) {
  if (mode !== currentMode) {
    clearSelectedImage();
    $('keepFullImage').checked = mode === 'sign';
  }
  currentMode = mode;
  updateUI();
}

function clampSourceImageIfHuge(img) {
  const maxSide = Math.max(img.width || 0, img.height || 0);
  if (maxSide <= MAX_SOURCE_DIM) return img;
  const ratio = MAX_SOURCE_DIM / maxSide;
  const tw = Math.max(1, Math.round(img.width * ratio));
  const th = Math.max(1, Math.round(img.height * ratio));
  const tmp = document.createElement('canvas');
  tmp.width = tw;
  tmp.height = th;
  const tctx = tmp.getContext('2d');
  tctx.imageSmoothingEnabled = true;
  tctx.imageSmoothingQuality = 'high';
  tctx.fillStyle = '#fff';
  tctx.fillRect(0, 0, tw, th);
  tctx.drawImage(img, 0, 0, tw, th);
  return tmp;
}

function drawToCanvas(img, w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const fit = $('keepFullImage').checked ? Math.min : Math.max;
  const scale = fit(w / img.width, h / img.height);
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return canvas;
}

function releaseCanvas(canvas) {
  if (canvas) {
    canvas.width = 0;
    canvas.height = 0;
  }
}

function toBlobAsync(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('toBlob failed'));
      },
      'image/jpeg',
      quality
    );
  });
}

async function compressToTarget(img, spec) {
  const maxBytes = spec.maxKb * 1000;

  const w = spec.width;
  const h = spec.height;

  const canvas = drawToCanvas(img, w, h);
  try {
    const initialBlob = await toBlobAsync(canvas, 1.0);
    if (!initialBlob) return null;

    if (initialBlob.size <= maxBytes) {
      return { blob: initialBlob, w, h };
    }

    let lo = 0;
    let hi = 1;
    let bestUnderMax = null;
    let smallestSeen = initialBlob;

    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      const b = await toBlobAsync(canvas, mid);
      if (!b) continue;

      if (b.size < smallestSeen.size) {
        smallestSeen = b;
      }
      if (b.size <= maxBytes) {
        bestUnderMax = b;
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const chosen = bestUnderMax || smallestSeen;
    return { blob: chosen, w, h };
  } finally {
    releaseCanvas(canvas);
  }
}

function initResizerEngine() {
  document.querySelectorAll('.exam-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget || e.target.closest('.exam-btn');
      if (target && target.dataset.exam) {
        currentExam = target.dataset.exam;
        $('tabPhoto').disabled = EXAM_PRESETS[currentExam] === railwaySignature;
        setMode($('tabPhoto').disabled ? 'sign' : currentMode);
      }
    });
  });


  const tabP = $('tabPhoto');
  if (tabP) tabP.addEventListener('click', () => setMode('photo'));

  const tabS = $('tabSign');
  if (tabS) tabS.addEventListener('click', () => setMode('sign'));

  const uploadBox = $('uploadBox');
  if (uploadBox) uploadBox.addEventListener('click', () => $('fileInput').click());

  function selectImage(file) {
    if (!file) return;
    clearSelectedImage();
    updateUI();
    const request = fileVersion;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Please select a JPG, PNG or WebP image.');
      return;
    }
    const fail = () => {
      if (request === fileVersion) alert('Could not read this image. Please try another file.');
    };
    const reader = new FileReader();
    reader.onerror = fail;
    reader.onload = () => {
      if (request !== fileVersion) return;
      const img = new Image();
      img.onerror = fail;
      img.onload = () => {
        if (request !== fileVersion) return;
        try {
          rawImage = clampSourceImageIfHuge(img);
          $('inputPreview').src = reader.result;
          $('inputPreview').style.display = 'block';
          $('uploadPrompt').style.display = 'none';
        } catch {
          fail();
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  $('fileInput').addEventListener('change', e => selectImage(e.target.files[0]));
  uploadBox.addEventListener('dragover', e => e.preventDefault());
  uploadBox.addEventListener('drop', e => {
    e.preventDefault();
    selectImage(e.dataTransfer.files[0]);
  });
  $('keepFullImage').addEventListener('change', updateUI);
  $('customSpec').addEventListener('input', updateUI);

  const genBtn = $('generateBtn');
  if (genBtn) {
    genBtn.addEventListener('click', async () => {
      if (!rawImage) {
        alert('Please select an image first.');
        return;
      }
      resetOutput();
      const request = renderVersion;
      const originalText = genBtn.innerText;
      genBtn.disabled = true;
      genBtn.innerText = '⏳ Processing...';
      try {

        const spec = selectedSpec();
        if (!spec) return;
        const result = await compressToTarget(rawImage, spec);
        if (request !== renderVersion) return;
        if (!result || !result.blob) throw new Error('Compression failed');

        outputBlob = result.blob;
        const tooLarge = outputBlob.size > spec.maxKb * 1000;
        const tooSmall = outputBlob.size < spec.minKb * 1000;
        outputWarning = tooLarge ? 'Above Limit' : tooSmall ? 'Below Minimum' : '';
        outputUrl = URL.createObjectURL(outputBlob);
        const outImg = $('outputImg');
        if (outImg) outImg.src = outputUrl;

        const size = outputBlob.size + ' bytes · ' + result.w + '×' + result.h + ' px';
        const pill = $('verifiedPill');
        pill.className = outputWarning ? 'verified-pill warn' : 'verified-pill';
        pill.textContent = size + (tooLarge ? ' — above the ' + spec.maxKb + ' KB maximum. Try a simpler background.'
          : tooSmall ? ' — below the ' + spec.minKb + ' KB minimum. Try a sharper original.'
          : ' — within the selected size limits.');
        updateDownloadBtn();
        const card = $('outputCard');
        if (card) {
          card.style.display = 'flex';
          card.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
        }
      } catch (err) {
        if (request === renderVersion) alert('Something went wrong while resizing. Please try a different image.');
      } finally {
        if (request === renderVersion) {
          genBtn.disabled = !selectedSpec();
          genBtn.innerText = originalText;
        }
      }
    });
  }

  const downloadBtnEl = $('downloadBtn');
  if (downloadBtnEl) {
    downloadBtnEl.addEventListener('click', (e) => {
      if (e) e.preventDefault();
      triggerDownload();
    });
  }

  updateUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initResizerEngine);
} else {
  initResizerEngine();
}
