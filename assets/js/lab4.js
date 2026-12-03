/* Lab 04 — mean shift replay + SLIC frame player */
(function () {
  "use strict";

  /* ---------- Mean Shift replay ---------- */
  const canvas = document.getElementById("msCanvas");
  const radiusInput = document.getElementById("msRadius");
  const stepBtn = document.getElementById("msStep");
  const resetBtn = document.getElementById("msReset");
  const info = document.getElementById("msInfo");
  const radiusValue = document.getElementById("msRadiusValue");
  const points = [
    [1, 2], [1.5, 1.8], [5, 8], [8, 8], [1, 0.6],
    [9, 11], [8, 2], [10, 2], [9, 3]
  ];
  const palette = ["#c4df68", "#f4512c", "#62b3a2", "#809be0", "#e5a53e", "#d983aa", "#f4f0e6"];
  let centers = [];
  let steps = 0;
  let converged = false;

  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function mean(arr) {
    return [
      arr.reduce((s, p) => s + p[0], 0) / arr.length,
      arr.reduce((s, p) => s + p[1], 0) / arr.length
    ];
  }
  function radius() { return radiusInput ? Number(radiusInput.value) : 4; }

  function reset() {
    centers = points.map((p) => p.slice());
    steps = 0;
    converged = false;
    draw();
  }

  function step() {
    if (converged) return;
    const r = radius();
    const next = centers.map((c) => {
      const inBand = points.filter((p) => dist(p, c) < r);
      return inBand.length ? mean(inBand) : c.slice();
    });
    const unique = [];
    next.forEach((c) => {
      if (!unique.some((u) => dist(u, c) < 0.02)) unique.push(c);
    });
    let movement = 0;
    centers.forEach((c) => {
      let best = Infinity;
      unique.forEach((u) => { best = Math.min(best, dist(c, u)); });
      movement = Math.max(movement, best);
    });
    centers = unique;
    steps++;
    converged = movement < 0.005 || steps > 60;
    draw();
  }

  function assign(p) {
    let best = 0, bestD = Infinity;
    centers.forEach((c, i) => {
      const d = dist(p, c);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  function draw() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const pad = 34;
    const mapX = (x) => pad + (x / 12) * (W - pad * 2);
    const mapY = (y) => H - pad - (y / 13) * (H - pad * 2);
    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(244,240,230,0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 12; x++) {
      ctx.beginPath(); ctx.moveTo(mapX(x), pad); ctx.lineTo(mapX(x), H - pad); ctx.stroke();
    }
    for (let y = 0; y <= 13; y++) {
      ctx.beginPath(); ctx.moveTo(pad, mapY(y)); ctx.lineTo(W - pad, mapY(y)); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(244,240,230,0.28)";
    ctx.beginPath();
    ctx.moveTo(pad, H - pad); ctx.lineTo(W - pad, H - pad);
    ctx.moveTo(pad, H - pad); ctx.lineTo(pad, pad);
    ctx.stroke();

    ctx.fillStyle = "rgba(244,240,230,0.45)";
    ctx.font = "9px monospace";
    for (let x = 0; x <= 12; x += 2) ctx.fillText(String(x), mapX(x) - 2, H - pad + 16);
    for (let y = 0; y <= 12; y += 2) ctx.fillText(String(y), 14, mapY(y) + 3);
    ctx.fillText("X", W - pad, H - pad + 16);
    ctx.fillText("Y", 14, pad - 10);

    // points, coloured by nearest centre
    points.forEach((p) => {
      const idx = centers.length ? assign(p) : 0;
      const col = palette[idx % palette.length];
      const x = mapX(p[0]), y = mapY(p[1]);
      ctx.beginPath();
      ctx.fillStyle = col;
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(13,17,18,0.6)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // centres — small and unlabelled at the initial state
    const cr = steps === 0 ? 5 : 10;
    centers.forEach((c, i) => {
      const x = mapX(c[0]), y = mapY(c[1]);
      const col = palette[i % palette.length];
      ctx.strokeStyle = col;
      ctx.lineWidth = steps === 0 ? 1 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x - cr, y); ctx.lineTo(x + cr, y);
      ctx.moveTo(x, y - cr); ctx.lineTo(x, y + cr);
      ctx.stroke();
      if (steps > 0) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = "9px monospace";
        ctx.fillText("C" + (i + 1), x + 13, y - 8);
      }
    });

    if (radiusValue) radiusValue.textContent = radius().toFixed(0);
    if (info) {
      info.innerHTML = `RADIUS <b>${radius()}</b> &nbsp;/&nbsp; CENTERS <b>${centers.length}</b> &nbsp;/&nbsp; STEPS <b>${steps}</b> &nbsp;/&nbsp; ${converged ? "CONVERGED" : "DRIFTING"}`;
    }
  }

  if (canvas) {
    canvas.width = 560;
    canvas.height = 440;
    reset();
    if (radiusInput) radiusInput.addEventListener("input", () => { reset(); });
    if (stepBtn) stepBtn.addEventListener("click", step);
    if (resetBtn) resetBtn.addEventListener("click", reset);
  }

  /* ---------- SLIC frame player ---------- */
  const slicInput = document.getElementById("slicInput");
  const slicImage = document.getElementById("slicImage");
  const slicValue = document.getElementById("slicValue");
  const slicValueOut = document.getElementById("slicValueOut");
  const slicNote = document.getElementById("slicNote");
  const frames = [];
  for (let i = 0; i < 10; i++) frames.push(`../assets/img/lab4-slic-${i}.webp`);
  let lastFrame = -1;
  function showSlic() {
    if (!slicInput || !slicImage) return;
    const i = Number(slicInput.value);
    if (i === lastFrame) return;
    lastFrame = i;
    slicImage.src = frames[i];
    const label = String(i).padStart(2, "0");
    if (slicValue) slicValue.textContent = label;
    if (slicValueOut) slicValueOut.textContent = label;
    if (slicNote) {
      slicNote.textContent = i === 0
        ? "初始化：网格中心刚落到图上，边界还很粗糙。"
        : i === 9
          ? "迭代 9 次：边界基本贴合颜色与边缘，超像素趋于稳定。"
          : `第 ${i} 次迭代：中心不断被更新，边界逐渐收敛。`;
    }
  }
  if (slicInput) {
    slicInput.addEventListener("input", showSlic);
    showSlic();
  }
})();
