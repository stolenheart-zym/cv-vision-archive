/* Lab 01 — pixels, channels, gamma, affine */
(function () {
  "use strict";
  const root = document.body.dataset.root || "";
  const img = new Image();
  img.src = root + "assets/img/lab1-lena.webp";

  let source = null;
  let off = null;
  let offCtx = null;

  img.onload = () => {
    off = document.createElement("canvas");
    off.width = img.width;
    off.height = img.height;
    offCtx = off.getContext("2d", { willReadFrequently: true });
    offCtx.drawImage(img, 0, 0);
    try {
      source = offCtx.getImageData(0, 0, img.width, img.height);
    } catch (err) {
      source = null;
    }
    initAffine();
    if (source) {
      initChannel();
      initGamma();
    } else {
      if (channelCanvas) {
        channelCanvas.width = img.width;
        channelCanvas.height = img.height;
        channelCanvas.getContext("2d").drawImage(img, 0, 0);
      }
      if (gammaCanvas) {
        gammaCanvas.width = img.width;
        gammaCanvas.height = img.height;
        gammaCanvas.getContext("2d").drawImage(img, 0, 0);
      }
      document.querySelectorAll("[data-channel]").forEach((b) => { b.disabled = true; });
      if (gammaInput) gammaInput.disabled = true;
      if (channelReadout) channelReadout.textContent = "像素读取需要 HTTP 访问";
      if (gammaNote) gammaNote.textContent = "伽马交互需要 HTTP 访问";
    }
  };

  /* ---------- channel viewer ---------- */
  const channelCanvas = document.getElementById("channelCanvas");
  const channelReadout = document.getElementById("channelReadout");
  let channelMode = "rgb";

  function renderChannel(mode) {
    if (!channelCanvas || !source) return;
    const ctx = channelCanvas.getContext("2d");
    const out = ctx.createImageData(source.width, source.height);
    const s = source.data;
    const d = out.data;
    for (let i = 0; i < s.length; i += 4) {
      const r = s[i], g = s[i + 1], b = s[i + 2];
      let v;
      if (mode === "r") { v = r; }
      else if (mode === "g") { v = g; }
      else if (mode === "b") { v = b; }
      else if (mode === "gray") { v = 0.299 * r + 0.587 * g + 0.114 * b; }
      else { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; continue; }
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    ctx.putImageData(out, 0, 0);
    channelMode = mode;
  }

  function initChannel() {
    if (!channelCanvas) return;
    channelCanvas.width = source.width;
    channelCanvas.height = source.height;
    renderChannel("rgb");
    const buttons = Array.from(document.querySelectorAll("[data-channel]"));
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderChannel(btn.dataset.channel);
      });
    });
    channelCanvas.addEventListener("pointermove", (e) => {
      if (!source || !channelReadout) return;
      const rect = channelCanvas.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const x = Math.min(source.width - 1, Math.floor(px * source.width));
      const y = Math.min(source.height - 1, Math.floor(py * source.height));
      const i = (y * source.width + x) * 4;
      channelReadout.innerHTML = `X <b>${x}</b> / Y <b>${y}</b> / R <b>${source.data[i]}</b> G <b>${source.data[i + 1]}</b> B <b>${source.data[i + 2]}</b>`;
    });
    channelCanvas.addEventListener("pointerleave", () => {
      if (channelReadout) channelReadout.innerHTML = "X <b>--</b> / Y <b>--</b> / R <b>--</b> G <b>--</b> B <b>--</b>";
    });
  }

  /* ---------- gamma + histogram ---------- */
  const gammaCanvas = document.getElementById("gammaCanvas");
  const gammaHist = document.getElementById("gammaHist");
  const gammaInput = document.getElementById("gammaInput");
  const gammaValue = document.getElementById("gammaValue");
  const gammaNote = document.getElementById("gammaNote");
  let gammaLut = null;

  function buildGamma(g) {
    const lut = new Uint8ClampedArray(256);
    for (let i = 0; i < 256; i++) lut[i] = 255 * Math.pow(i / 255, g);
    return lut;
  }

  function renderGamma() {
    if (!gammaCanvas || !source || !gammaInput) return;
    const g = parseFloat(gammaInput.value);
    gammaLut = buildGamma(g);
    const ctx = gammaCanvas.getContext("2d");
    const out = ctx.createImageData(source.width, source.height);
    const s = source.data, d = out.data;
    for (let i = 0; i < s.length; i += 4) {
      const gray = Math.round(0.299 * s[i] + 0.587 * s[i + 1] + 0.114 * s[i + 2]);
      const v = gammaLut[gray];
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    ctx.putImageData(out, 0, 0);
    if (gammaValue) gammaValue.textContent = g.toFixed(2);
    if (gammaNote) gammaNote.textContent = g < 1 ? "γ < 1：提亮暗部" : g > 1 ? "γ > 1：压暗亮部" : "γ = 1：恒等变换";
    drawHistogram(gammaLut);
  }

  function drawHistogram(lut) {
    if (!gammaHist || !source) return;
    const bins = new Array(64).fill(0);
    const s = source.data;
    for (let i = 0; i < s.length; i += 4) {
      const gray = Math.round(0.299 * s[i] + 0.587 * s[i + 1] + 0.114 * s[i + 2]);
      const v = lut[gray];
      bins[Math.min(63, Math.floor(v / 4))]++;
    }
    const max = Math.max(...bins);
    const ctx = gammaHist.getContext("2d");
    const W = gammaHist.width, H = gammaHist.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(244,240,230,0.1)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += W / 8) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    const bw = W / 64;
    ctx.fillStyle = "rgba(244,81,44,0.82)";
    bins.forEach((v, i) => {
      const h = (v / max) * (H - 8);
      ctx.fillRect(i * bw + 1, H - h, bw - 2, h);
    });
  }

  function initGamma() {
    if (!gammaCanvas) return;
    gammaCanvas.width = source.width;
    gammaCanvas.height = source.height;
    if (gammaHist) { gammaHist.width = 512; gammaHist.height = 96; }
    if (gammaInput) gammaInput.addEventListener("input", renderGamma);
    renderGamma();
  }

  /* ---------- affine playground ---------- */
  const affineCanvas = document.getElementById("affineCanvas");
  const angleInput = document.getElementById("angleInput");
  const scaleInput = document.getElementById("scaleInput");
  const angleValue = document.getElementById("angleValue");
  const scaleValue = document.getElementById("scaleValue");
  const affineReadout = document.getElementById("affineReadout");
  let flip = false;

  function renderAffine() {
    if (!affineCanvas || !img.complete) return;
    const ctx = affineCanvas.getContext("2d");
    const W = affineCanvas.width, H = affineCanvas.height;
    const a = parseFloat(angleInput.value) * Math.PI / 180;
    const s = parseFloat(scaleInput.value);
    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(244,240,230,0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(a);
    ctx.scale(s * (flip ? -1 : 1), s);
    ctx.drawImage(img, -180, -180, 360, 360);
    ctx.restore();
    ctx.strokeStyle = "rgba(196,223,104,0.5)";
    ctx.beginPath();
    ctx.moveTo(W / 2 - 12, H / 2); ctx.lineTo(W / 2 + 12, H / 2);
    ctx.moveTo(W / 2, H / 2 - 12); ctx.lineTo(W / 2, H / 2 + 12);
    ctx.stroke();
    if (angleValue) angleValue.textContent = parseFloat(angleInput.value).toFixed(0) + "°";
    if (scaleValue) scaleValue.textContent = s.toFixed(2) + "×";
    if (affineReadout) {
      const c = (s * Math.cos(a)).toFixed(2);
      const sn = (s * Math.sin(a)).toFixed(2);
      affineReadout.textContent = `[ ${c}  ${(-s * Math.sin(a)).toFixed(2)} ]   [ ${sn}  ${c} ]`;
    }
  }

  function initAffine() {
    if (!affineCanvas) return;
    affineCanvas.width = 520;
    affineCanvas.height = 520;
    [angleInput, scaleInput].forEach((el) => { if (el) el.addEventListener("input", renderAffine); });
    const reset = document.querySelector("[data-affine-reset]");
    if (reset) reset.addEventListener("click", () => {
      angleInput.value = 0; scaleInput.value = 1; flip = false; renderAffine();
    });
    const flipBtn = document.querySelector("[data-affine-flip]");
    if (flipBtn) flipBtn.addEventListener("click", () => {
      flip = !flip;
      flipBtn.classList.toggle("is-active", flip);
      renderAffine();
    });
    renderAffine();
  }
})();
