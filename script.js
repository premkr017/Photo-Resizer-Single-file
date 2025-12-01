const fileInput = document.getElementById('fileInput');
const previewImg = document.getElementById('previewImg');
const canvas = document.getElementById('canvas');
const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const keepAspect = document.getElementById('keepAspect');
const scaleRange = document.getElementById('scaleRange');
const scaleVal = document.getElementById('scaleVal');
const formatSelect = document.getElementById('formatSelect');
const qualityRange = document.getElementById('qualityRange');
const qualityVal = document.getElementById('qualityVal');
const resizeBtn = document.getElementById('resizeBtn');
const resetBtn = document.getElementById('resetBtn');
const metaOriginal = document.getElementById('metaOriginal');
const metaResized = document.getElementById('metaResized');
const dropzone = document.getElementById('dropzone');

let img = new Image();
let originalWidth=0, originalHeight=0;

function readFile(file){
  if (!file) return;
  const url = URL.createObjectURL(file);
  img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    originalWidth = img.naturalWidth;
    originalHeight = img.naturalHeight;
    previewImg.src = url; // will show temporary while we set sizes
    previewImg.style.display = '';
    canvas.style.display = 'none';
    widthInput.value = originalWidth;
    heightInput.value = originalHeight;
    scaleRange.value = 100;
    scaleVal.textContent = '100%';
    qualityRange.value = 90;
    qualityVal.textContent = '90';
    metaOriginal.textContent = `Filename: ${file.name} — ${originalWidth}×${originalHeight} — ${(file.size/1024).toFixed(1)} KB`;
    metaResized.textContent = 'No result yet';
  };
  img.src = url;
}

fileInput.addEventListener('change', e=>{
  const f = e.target.files[0];
  if (!f) return;
  readFile(f);
});

// drag & drop
dropzone.addEventListener('dragover', e=>{e.preventDefault();dropzone.style.borderColor='rgba(255,255,255,0.14)'});
dropzone.addEventListener('dragleave', e=>{dropzone.style.borderColor=''});
dropzone.addEventListener('drop', e=>{
  e.preventDefault();dropzone.style.borderColor='';
  const f = e.dataTransfer.files[0];
  if (f) { fileInput.files = e.dataTransfer.files; readFile(f); }
});

// keep aspect behavior
widthInput.addEventListener('input', ()=>{
  if (keepAspect.checked && originalWidth) {
    const w = Number(widthInput.value) || 0;
    const h = Math.round(w * (originalHeight / originalWidth));
    heightInput.value = h;
  }
  updateScaleFromWH();
});
heightInput.addEventListener('input', ()=>{
  if (keepAspect.checked && originalHeight) {
    const h = Number(heightInput.value) || 0;
    const w = Math.round(h * (originalWidth / originalHeight));
    widthInput.value = w;
  }
  updateScaleFromWH();
});

function updateScaleFromWH(){
  if (!originalWidth) return;
  const w = Number(widthInput.value) || 0;
  const pct = Math.round((w / originalWidth) * 100);
  if (!isNaN(pct) && pct>0) { scaleRange.value = Math.min(Math.max(pct,1),200); scaleVal.textContent = scaleRange.value + '%'; }
}

scaleRange.addEventListener('input', ()=>{
  scaleVal.textContent = scaleRange.value + '%';
  if (originalWidth) {
    const newW = Math.round(originalWidth * (scaleRange.value/100));
    const newH = Math.round(originalHeight * (scaleRange.value/100));
    widthInput.value = newW;
    heightInput.value = newH;
  }
});

qualityRange.addEventListener('input', ()=>{qualityVal.textContent = qualityRange.value});

resizeBtn.addEventListener('click', async ()=>{
  if (!img || !originalWidth) {alert('Pehle image upload karo'); return}
  const outW = Math.max(1, Math.floor(Number(widthInput.value) || originalWidth));
  const outH = Math.max(1, Math.floor(Number(heightInput.value) || originalHeight));
  canvas.width = outW; canvas.height = outH;
  const ctx = canvas.getContext('2d');
  // preserve smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // draw
  ctx.clearRect(0,0,outW,outH);
  ctx.drawImage(img, 0, 0, outW, outH);

  // show small preview from canvas
  previewImg.style.display = 'none';
  canvas.style.display = '';

  const mime = formatSelect.value;
  const quality = (mime === 'image/png') ? undefined : (Number(qualityRange.value)/100);

  // toBlob for download
  canvas.toBlob((blob)=>{
    if (!blob) { alert('Failed to create image'); return }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const ext = mime === 'image/png' ? 'png' : (mime === 'image/webp' ? 'webp' : 'jpg');
    a.href = url;
    a.download = `resized-${outW}x${outH}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    metaResized.textContent = `Resized: ${outW}×${outH} — Format: ${ext.toUpperCase()} — Quality: ${qualityRange.value}`;
  }, mime, quality);
});

resetBtn.addEventListener('click', ()=>{
  fileInput.value = '';
  previewImg.src = '';
  previewImg.style.display = 'none';
  canvas.style.display = 'none';
  widthInput.value = '';
  heightInput.value = '';
  metaOriginal.textContent = 'No image';
  metaResized.textContent = 'No result yet';
});
