const root = document.documentElement;
const previewBg = document.getElementById('previewBg');
const cssOutput = document.getElementById('cssOutput');

const sliders = {
  blur:   { input: document.getElementById('blurInput'),   value: document.getElementById('blurValue') },
  sat:    { input: document.getElementById('satInput'),    value: document.getElementById('satValue') },
  alpha:  { input: document.getElementById('alphaInput'),  value: document.getElementById('alphaValue') },
  radius: { input: document.getElementById('radiusInput'), value: document.getElementById('radiusValue') },
  border: { input: document.getElementById('borderInput'), value: document.getElementById('borderValue') },
};

const stylePresets = {
  ios:     { blur: 20, sat: 180, alpha: 28, radius: 24, border: 35 },
  win11:   { blur: 30, sat: 120, alpha: 18, radius: 8,  border: 15 },
  music:   { blur: 16, sat: 200, alpha: 35, radius: 12, border: 25 },
  soft:    { blur: 8,  sat: 150, alpha: 15, radius: 32, border: 20 },
  frosted: { blur: 40, sat: 200, alpha: 40, radius: 16, border: 50 },
};

function updateGlass() {
  const blur   = sliders.blur.input.value;
  const sat    = sliders.sat.input.value;
  const alpha  = sliders.alpha.input.value;
  const radius = sliders.radius.input.value;
  const border = sliders.border.input.value;

  sliders.blur.value.textContent   = blur;
  sliders.sat.value.textContent    = sat;
  sliders.alpha.value.textContent  = alpha;
  sliders.radius.value.textContent = radius;
  sliders.border.value.textContent = border;

  root.style.setProperty('--glass-blur',         blur + 'px');
  root.style.setProperty('--glass-sat',          sat + '%');
  root.style.setProperty('--glass-alpha',        (alpha / 100).toFixed(2));
  root.style.setProperty('--glass-radius',       radius + 'px');
  root.style.setProperty('--glass-border-alpha', (border / 100).toFixed(2));

  cssOutput.textContent = `background: rgba(255, 255, 255, ${(alpha / 100).toFixed(2)});
border: 1px solid rgba(255, 255, 255, ${(border / 100).toFixed(2)});
border-radius: ${radius}px;
backdrop-filter: blur(${blur}px) saturate(${sat}%);
-webkit-backdrop-filter: blur(${blur}px) saturate(${sat}%);`;
}

Object.values(sliders).forEach(({ input }) => {
  input.addEventListener('input', updateGlass);
});

document.getElementById('bgPresetRow').addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  document.querySelectorAll('#bgPresetRow .chip').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  root.style.setProperty('--preview-bg', `var(--bg-${btn.dataset.bg})`);
  root.style.setProperty('--preview-bg-image', 'none');
});

document.getElementById('bgUpload').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    root.style.setProperty('--preview-bg-image', `url(${ev.target.result})`);
    document.querySelectorAll('#bgPresetRow .chip').forEach(b => b.classList.remove('active'));
  };
  reader.readAsDataURL(file);
});

document.getElementById('stylePresetRow').addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  const preset = stylePresets[btn.dataset.style];
  if (!preset) return;
  document.querySelectorAll('#stylePresetRow .chip').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  sliders.blur.input.value   = preset.blur;
  sliders.sat.input.value    = preset.sat;
  sliders.alpha.input.value  = preset.alpha;
  sliders.radius.input.value = preset.radius;
  sliders.border.input.value = preset.border;
  updateGlass();
});

const copyBtn = document.getElementById('copyBtn');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(cssOutput.textContent);
    copyBtn.textContent = 'コピーしました！';
    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.textContent = 'CSSをコピー';
      copyBtn.classList.remove('copied');
    }, 1600);
  } catch {
    copyBtn.textContent = 'コピー失敗（手動でどうぞ）';
    setTimeout(() => (copyBtn.textContent = 'CSSをコピー'), 1600);
  }
});

const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
});

document.getElementById('downloadBtn').addEventListener('click', async () => {
  const card = document.getElementById('glassCard');
  const bg = previewBg;
  const rect = bg.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);

  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  const bgImageVar = getComputedStyle(root).getPropertyValue('--preview-bg-image').trim();
  const bgGradient = getComputedStyle(root).getPropertyValue('--preview-bg').trim();

  if (bgImageVar && bgImageVar !== 'none') {
    const urlMatch = bgImageVar.match(/url\((['"]?)(.+?)\1\)/);
    if (urlMatch) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = urlMatch[2];
      }).catch(() => {});
      const scale = Math.max(w / img.width, h / img.height);
      const sw = w / scale;
      const sh = h / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    }
  } else {
    await drawGradientFromCss(ctx, bgGradient, w, h);
  }

  const cx = cardRect.left - rect.left;
  const cy = cardRect.top - rect.top;
  const cw = cardRect.width;
  const ch = cardRect.height;
  const radius = parseFloat(getComputedStyle(card).borderRadius) || 16;
  const blur = parseFloat(sliders.blur.input.value);
  const sat = parseFloat(sliders.sat.input.value);
  const alpha = parseFloat(sliders.alpha.input.value) / 100;
  const borderAlpha = parseFloat(sliders.border.input.value) / 100;

  ctx.save();
  ctx.filter = `blur(${blur}px) saturate(${sat}%)`;
  ctx.beginPath();
  roundedRect(ctx, cx, cy, cw, ch, radius);
  ctx.clip();
  ctx.drawImage(canvas, 0, 0, w * 2, h * 2, 0, 0, w, h);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  roundedRect(ctx, cx, cy, cw, ch, radius);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(255, 255, 255, ${borderAlpha})`;
  ctx.stroke();
  ctx.restore();

  const title = document.querySelector('.glass-title').textContent;
  const text = document.querySelector('.glass-text').textContent;
  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 1;
  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(title, cx + 32, cy + 32 + 28);
  ctx.font = '400 15px system-ui, -apple-system, sans-serif';
  ctx.globalAlpha = 0.9;
  ctx.fillText(text, cx + 32, cy + 32 + 28 + 28);
  ctx.restore();

  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'glassmorphism.png';
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
});

function roundedRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y,     x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x,     y + h, r);
  ctx.arcTo(x,     y + h, x,     y,     r);
  ctx.arcTo(x,     y,     x + w, y,     r);
  ctx.closePath();
}

async function drawGradientFromCss(ctx, gradientCss, w, h) {
  const gradientPresets = {
    purple:   [[0, '#667eea'], [1, '#764ba2']],
    sunset:   [[0, '#fa709a'], [1, '#fee140']],
    ocean:    [[0, '#0093e9'], [1, '#80d0c7']],
    forest:   [[0, '#134e5e'], [1, '#71b280']],
    abstract: [[0, '#8e2de2'], [0.5, '#4a00e0'], [1, '#00d2ff']],
  };
  const active = document.querySelector('#bgPresetRow .chip.active');
  const key = active ? active.dataset.bg : 'purple';
  const stops = gradientPresets[key] || gradientPresets.purple;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  stops.forEach(([pos, color]) => grad.addColorStop(pos, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

updateGlass();
