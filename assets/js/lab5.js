/* Lab 05 — IoU / NMS playground */
(function () {
  "use strict";
  const canvas = document.getElementById("iouCanvas");
  const offsetInput = document.getElementById("iouOffset");
  const thresholdInput = document.getElementById("nmsThreshold");
  const iouValue = document.getElementById("iouValue");
  const iouVerdict = document.getElementById("iouVerdict");
  const offsetValue = document.getElementById("iouOffsetValue");
  const thresholdValue = document.getElementById("nmsThresholdValue");
  if (!canvas) return;

  const W = 560, H = 340;
  canvas.width = W;
  canvas.height = H;

  function draw() {
    const ctx = canvas.getContext("2d");
    const off = Number(offsetInput.value);
    const th = Number(thresholdInput.value);
    const A = { x: 90, y: 80, w: 230, h: 160 };
    const B = { x: 90 + off, y: 108, w: 190, h: 135 };

    const ix1 = Math.max(A.x, B.x);
    const iy1 = Math.max(A.y, B.y);
    const ix2 = Math.min(A.x + A.w, B.x + B.w);
    const iy2 = Math.min(A.y + A.h, B.y + B.h);
    const iw = Math.max(0, ix2 - ix1);
    const ih = Math.max(0, iy2 - iy1);
    const inter = iw * ih;
    const union = A.w * A.h + B.w * B.h - inter;
    const iou = union > 0 ? inter / union : 0;
    const suppress = iou > th;

    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(244,240,230,0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // intersection
    if (iw > 0 && ih > 0) {
      ctx.fillStyle = "rgba(196,223,104,0.22)";
      ctx.fillRect(ix1, iy1, iw, ih);
      ctx.strokeStyle = "rgba(196,223,104,0.65)";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(ix1, iy1, iw, ih);
      ctx.setLineDash([]);
    }

    // box A
    ctx.fillStyle = "rgba(244,81,44,0.08)";
    ctx.fillRect(A.x, A.y, A.w, A.h);
    ctx.strokeStyle = "#f4512c";
    ctx.lineWidth = 2;
    ctx.strokeRect(A.x, A.y, A.w, A.h);
    ctx.fillStyle = "#f4512c";
    ctx.font = "10px monospace";
    ctx.fillText("A  person 0.95", A.x + 6, A.y - 8);

    // box B
    ctx.fillStyle = "rgba(196,223,104,0.06)";
    ctx.fillRect(B.x, B.y, B.w, B.h);
    ctx.strokeStyle = suppress ? "#6f756d" : "#c4df68";
    ctx.lineWidth = suppress ? 1.3 : 2;
    ctx.strokeRect(B.x, B.y, B.w, B.h);
    ctx.fillStyle = suppress ? "#9b9f96" : "#c4df68";
    ctx.fillText("B  person 0.88", B.x + 6, B.y + B.h + 16);

    // labels
    ctx.fillStyle = "rgba(244,240,230,0.55)";
    ctx.font = "9px monospace";
    ctx.fillText("IoU = intersection / union", 16, 24);
    ctx.fillText("NMS threshold = " + th.toFixed(2), W - 170, 24);

    if (iouValue) iouValue.textContent = iou.toFixed(3);
    if (offsetValue) offsetValue.textContent = off + " px";
    if (thresholdValue) thresholdValue.textContent = th.toFixed(2);
    if (iouVerdict) {
      iouVerdict.textContent = suppress ? "IoU > 阈值：抑制 B，保留 A" : "IoU ≤ 阈值：两个框都保留";
      iouVerdict.style.color = suppress ? "var(--muted)" : "var(--chapter)";
    }
  }

  [offsetInput, thresholdInput].forEach((el) => el && el.addEventListener("input", draw));
  draw();
})();
