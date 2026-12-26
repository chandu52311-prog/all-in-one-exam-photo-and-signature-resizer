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
let outputExceedsMax = false;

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
    btn.innerText = outputExceedsMax ? '⚠️ Download Anyway — Above Limit' : '📥 Download Resized File';
    btn.style.background = outputExceedsMax ? '#d97706' : '#10b981';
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
  outputExceedsMax = false;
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
  if (mode !== currentMode) clearSelectedImage();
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
  tctx.drawImage(img, 0, 0, tw, th);
  const clamped = new Image();
  clamped.width = tw;
  clamped.height = th;
  clamped.src = tmp.toDataURL('image/jpeg', 0.95);
  tmp.width = 0;
  tmp.height = 0;
  return clamped;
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

  const srcRatio = img.width / img.height;
  const dstRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;

  if (srcRatio > dstRatio) {
    sw = img.height * dstRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dstRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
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

    let lo = 0.08;
    let hi = 0.98;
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
        if (EXAM_PRESETS[currentExam] === railwaySignature) currentMode = 'sign';
        updateUI();
      }
    });
  });


  const tabP = $('tabPhoto');
  if (tabP) tabP.addEventListener('click', () => setMode('photo'));

  const tabS = $('tabSign');
  if (tabS) tabS.addEventListener('click', () => setMode('sign'));

  const uploadBox = $('uploadBox');
  if (uploadBox) uploadBox.addEventListener('click', () => $('fileInput').click());

  const fileInput = $('fileInput');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (JPG, JPEG or PNG).');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          rawImage = clampSourceImageIfHuge(img);
          const prev = $('inputPreview');
          if (prev) {
            prev.src = ev.target.result;
            prev.style.display = 'block';
          }
          const prompt = $('uploadPrompt');
          if (prompt) prompt.style.display = 'none';
          resetOutput();
        };
        img.onerror = () => alert('Could not read this image. Please try another file.');
        img.src = ev.target.result;
      };
      reader.onerror = () => {
        alert(`Failed to read "${file.name}". Please try again.`);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
  }

  const genBtn = $('generateBtn');
  if (genBtn) {
    genBtn.addEventListener('click', async () => {
      if (!rawImage) {
        alert('Please select an image first.');
        return;
      }
      const originalText = genBtn.innerText;
      genBtn.disabled = true;
      genBtn.innerText = '⏳ Processing...';
      try {

        const spec = selectedSpec();
        if (!spec) return;
        const result = await compressToTarget(rawImage, spec);
        if (!result || !result.blob) throw new Error('Compression failed');

        resetOutput();
        outputBlob = result.blob;
        outputExceedsMax = outputBlob.size > spec.maxKb * 1000;
        outputUrl = URL.createObjectURL(outputBlob);
        const outImg = $('outputImg');
        if (outImg) outImg.src = outputUrl;

        const kb = (outputBlob.size / 1000).toFixed(1);
        const pill = $('verifiedPill');
        if (pill) {
          if (outputExceedsMax) {
            pill.className = 'verified-pill warn';
            pill.innerText = '⚠️ ' + kb + ' KB — above the ' + spec.maxKb + ' KB maximum. This file does not meet the selected size limit.';
          } else if (outputBlob.size < spec.minKb * 1000) {
            pill.className = 'verified-pill warn';
            pill.innerText = '⚠️ ' + kb + ' KB — below the ' + spec.minKb + ' KB minimum. Try a sharper source photo.';
          } else {
            pill.className = 'verified-pill';
            pill.innerText = '✅ ' + kb + ' KB | ' + result.w + '×' + result.h + ' px — Image Ready to Download';
          }
        }
        updateDownloadBtn();
        const card = $('outputCard');
        if (card) {
          card.style.display = 'flex';
          card.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
        }
      } catch (err) {
        alert('Something went wrong while resizing. Please try a different image.');
      } finally {
        genBtn.disabled = false;
        genBtn.innerText = originalText;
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

document.getElementById('customSpec').oninput = () => {resetOutput();updateUI();};
