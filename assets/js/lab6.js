/* Lab 06 — cascade stages + FaceNet threshold */
(function () {
  "use strict";

  /* cascade viewer */
  const stages = [
    { img: "../assets/img/lab6-vj1.webp", count: 16422, note: "第一级 2 个弱分类器：几乎不拒绝，保留大量候选。" },
    { img: "../assets/img/lab6-vj2.webp", count: 1329, note: "第二级 10 个弱分类器：候选数下降约 92%。" },
    { img: "../assets/img/lab6-vj3.webp", count: 526, note: "第三级 25 个弱分类器：继续剔除背景，留下更少候选。" }
  ];
  const vjImage = document.getElementById("vjImage");
  const vjCount = document.getElementById("vjCount");
  const vjNote = document.getElementById("vjNote");
  const vjButtons = Array.from(document.querySelectorAll("[data-vj]"));
  function showStage(i) {
    const s = stages[i];
    if (!s || !vjImage) return;
    vjButtons.forEach((b) => b.classList.toggle("is-active", Number(b.dataset.vj) === i));
    vjImage.style.opacity = "0";
    const pre = new Image();
    pre.onload = () => {
      vjImage.src = s.img;
      vjImage.style.opacity = "1";
    };
    pre.src = s.img;
    if (vjCount) vjCount.textContent = s.count.toLocaleString("en-US");
    if (vjNote) vjNote.textContent = s.note;
  }
  if (vjButtons.length) {
    vjButtons.forEach((b) => b.addEventListener("click", () => showStage(Number(b.dataset.vj))));
    showStage(0);
  }

  /* FaceNet threshold */
  const threshold = document.getElementById("faceThreshold");
  const thresholdValue = document.getElementById("faceThresholdValue");
  const summary = document.getElementById("faceSummary");
  const rows = Array.from(document.querySelectorAll("[data-distance]"));
  const MAX = 1.6;

  function updateFace() {
    if (!threshold) return;
    const th = Number(threshold.value);
    if (thresholdValue) thresholdValue.textContent = th.toFixed(2);
    let correct = 0;
    rows.forEach((row) => {
      const d = Number(row.dataset.distance);
      const kind = row.dataset.kind;
      const predictedSame = d <= th;
      const actualSame = kind === "same";
      if (predictedSame === actualSame) correct++;
      const fill = row.querySelector(".gauge-fill");
      const mark = row.querySelector(".gauge-mark");
      const verdict = row.querySelector(".gauge-verdict");
      if (fill) {
        fill.style.width = Math.min(100, (d / MAX) * 100) + "%";
        fill.style.background = predictedSame ? "var(--chapter)" : "var(--faint)";
        fill.style.opacity = predictedSame ? "0.38" : "0.18";
      }
      if (mark) mark.style.left = Math.min(100, (th / MAX) * 100) + "%";
      if (verdict) {
        verdict.textContent = predictedSame ? "同一人" : "不同人";
        verdict.style.color = predictedSame ? "var(--chapter)" : "var(--muted)";
      }
    });
    if (summary) {
      summary.innerHTML = `判定正确 <b>${correct} / ${rows.length}</b> &nbsp;·&nbsp; 阈值 ${th.toFixed(2)} &nbsp;·&nbsp; 距离越小越像`;
    }
  }
  if (threshold) {
    threshold.addEventListener("input", updateFace);
    updateFace();
  }
})();
