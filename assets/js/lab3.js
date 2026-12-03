/* Lab 03 — LeNet layers, training scrubber, size calculator */
(function () {
  "use strict";

  const layers = [
    { name: "INPUT", shape: "28 × 28 × 1", params: "0", note: "MNIST 灰度图。像素除以 255 归一化到 0—1，通道维补成 1。" },
    { name: "C1 / CONV", shape: "6 @ 28 × 28", params: "156", note: "5×5 卷积，same padding，tanh 激活。6 个核 → 6 张特征图；参数 6×(5×5×1)+6=156。" },
    { name: "S2 / POOL", shape: "6 @ 14 × 14", params: "0", note: "2×2 平均池化，stride=2。空间尺寸减半，没有可学习参数。" },
    { name: "C3 / CONV", shape: "16 @ 10 × 10", params: "2,416", note: "5×5 卷积，valid padding，tanh。14−5+1=10；参数 16×(5×5×6)+16=2,416。" },
    { name: "S4 / POOL", shape: "16 @ 5 × 5", params: "0", note: "再次 2×2 平均池化，10→5。到这里得到 16 张 5×5 的特征图。" },
    { name: "F5 / FC", shape: "120", params: "48,120", note: "展平 16×5×5=400，接 120 个神经元；参数 400×120+120=48,120。" },
    { name: "F6 / FC", shape: "84", params: "10,164", note: "120→84 的全连接层；参数 120×84+84=10,164。" },
    { name: "OUTPUT", shape: "10", params: "850", note: "84→10 的 softmax 输出，对应数字 0—9；参数 84×10+10=850。" }
  ];

  const layerButtons = Array.from(document.querySelectorAll("[data-layer]"));
  const layerInfo = document.getElementById("layerInfo");
  function showLayer(i) {
    const d = layers[i];
    if (!d || !layerInfo) return;
    layerButtons.forEach((b) => b.classList.toggle("is-active", Number(b.dataset.layer) === i));
    layerInfo.innerHTML = `<span class="label">${d.name}</span><p><b>${d.shape}</b> &nbsp;·&nbsp; 参数量 ${d.params}</p><p>${d.note}</p>`;
  }
  if (layerButtons.length) {
    layerButtons.forEach((b) => b.addEventListener("click", () => showLayer(Number(b.dataset.layer))));
    showLayer(1);
  }

  /* ---------- training chart ---------- */
  const chart = document.getElementById("trainChart");
  const epochInput = document.getElementById("epochInput");
  const epochValue = document.getElementById("epochValue");
  const epochAcc = document.getElementById("epochAcc");
  const epochLoss = document.getElementById("epochLoss");
  const acc = [92.87, 97.43, 98.23, 98.68, 98.91];
  const loss = [0.2341, 0.0853, 0.0581, 0.0432, 0.0340];

  function drawChart(active) {
    if (!chart) return;
    const ctx = chart.getContext("2d");
    const W = chart.width, H = chart.height;
    ctx.clearRect(0, 0, W, H);
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--surface").trim() || "#f8f5ed";
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#111516";
    const muted = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#686d66";
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const panels = [
      { x0: 48, w: W / 2 - 78, min: 90, max: 100, data: acc, color: "#f4512c", title: "ACCURACY / %", fmt: (v) => v.toFixed(2) },
      { x0: W / 2 + 22, w: W / 2 - 78, min: 0, max: 0.25, data: loss, color: "#8aa94a", title: "LOSS / CE", fmt: (v) => v.toFixed(4) }
    ];
    const top = 38, bottom = H - 34;
    ctx.font = "9px monospace";
    panels.forEach((p) => {
      ctx.strokeStyle = "rgba(120,125,118,0.28)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = top + (bottom - top) * i / 4;
        ctx.beginPath(); ctx.moveTo(p.x0, y); ctx.lineTo(p.x0 + p.w, y); ctx.stroke();
        const val = p.max - (p.max - p.min) * i / 4;
        ctx.fillStyle = muted;
        ctx.fillText(p.fmt(val), p.x0 - 40, y + 3);
      }
      ctx.fillStyle = p.color;
      ctx.fillText(p.title, p.x0, 20);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const x = p.x0 + (p.w * i) / 4;
        const y = top + (bottom - top) * (1 - (p.data[i] - p.min) / (p.max - p.min));
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const x = p.x0 + (p.w * i) / 4;
        const y = top + (bottom - top) * (1 - (p.data[i] - p.min) / (p.max - p.min));
        ctx.beginPath();
        ctx.fillStyle = i === active ? p.color : bg;
        ctx.strokeStyle = p.color;
        ctx.arc(x, y, i === active ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        if (i === active) {
          ctx.strokeStyle = "rgba(120,125,118,0.45)";
          ctx.setLineDash([3, 4]);
          ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.fillStyle = muted;
      ctx.fillText("1", p.x0, bottom + 18);
      ctx.fillText("5", p.x0 + p.w - 5, bottom + 18);
      ctx.fillText("EPOCH", p.x0 + p.w / 2 - 13, bottom + 18);
    });
    const e = active;
    if (epochValue) epochValue.textContent = String(e + 1).padStart(2, "0");
    if (epochAcc) epochAcc.textContent = acc[e].toFixed(2) + "%";
    if (epochLoss) epochLoss.textContent = loss[e].toFixed(4);
  }

  if (chart) {
    chart.width = 720;
    chart.height = 280;
    drawChart(4);
    if (epochInput) {
      epochInput.addEventListener("input", () => drawChart(Number(epochInput.value) - 1));
    }
  }

  /* ---------- conv output size calculator ---------- */
  const sizeW = document.getElementById("sizeW");
  const sizeK = document.getElementById("sizeK");
  const sizeP = document.getElementById("sizeP");
  const sizeS = document.getElementById("sizeS");
  const calcOut = document.getElementById("calcOut");
  const calcFormula = document.getElementById("calcFormula");

  function calc() {
    if (!sizeW || !calcOut) return;
    const W = Math.max(1, parseInt(sizeW.value || "28", 10));
    const K = Math.max(1, parseInt(sizeK.value || "5", 10));
    const P = Math.max(0, parseInt(sizeP.value || "0", 10));
    const S = Math.max(1, parseInt(sizeS.value || "1", 10));
    const out = Math.floor((W - K + 2 * P) / S) + 1;
    calcOut.textContent = out > 0 ? `${out} × ${out}` : "无效组合";
    if (calcFormula) calcFormula.textContent = `⌊(${W} − ${K} + 2×${P}) / ${S}⌋ + 1 = ${out > 0 ? out : "—"}`;
  }
  if (sizeW) {
    [sizeW, sizeK, sizeP, sizeS].forEach((el) => el && el.addEventListener("input", calc));
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.preset === "same") { sizeW.value = 28; sizeK.value = 5; sizeP.value = 2; sizeS.value = 1; }
        else { sizeW.value = 14; sizeK.value = 5; sizeP.value = 0; sizeS.value = 1; }
        calc();
      });
    });
    calc();
  }
})();
