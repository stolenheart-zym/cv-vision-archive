/* Lab 02 — convolution workbench */
(function () {
  "use strict";
  const root = document.body.dataset.root || "";
  const srcCanvas = document.getElementById("convInput");
  const outCanvas = document.getElementById("convOutput");
  const kernelEl = document.getElementById("kernelGrid");
  const kernelNote = document.getElementById("kernelNote");
  const outputLabel = document.getElementById("convLabel");
  if (!srcCanvas || !outCanvas) return;

  const SIZE = 320;
  const kernels = {
    mean: {
      name: "均值滤波",
      desc: "3×3 邻域求平均。低通、去细节，但对椒盐噪声会把噪点抹成斑块。",
      m: [1/9,1/9,1/9, 1/9,1/9,1/9, 1/9,1/9,1/9]
    },
    gaussian: {
      name: "高斯滤波",
      desc: "中心权重最大，越往外越小。比均值更保边缘，常用于去高斯噪声。",
      m: [1/16,2/16,1/16, 2/16,4/16,2/16, 1/16,2/16,1/16]
    },
    sharpen: {
      name: "锐化",
      desc: "中心加强、四周相减。把拉普拉斯的高频细节加回原图，边缘会更“硬”。",
      m: [0,-1,0, -1,5,-1, 0,-1,0]
    },
    sobelX: {
      name: "Sobel X",
      desc: "沿 x 方向求一阶差分，响应竖直边缘。结果取绝对值显示。",
      m: [-1,0,1, -2,0,2, -1,0,1]
    },
    sobelY: {
      name: "Sobel Y",
      desc: "沿 y 方向求一阶差分，响应水平边缘。结果取绝对值显示。",
      m: [-1,-2,-1, 0,0,0, 1,2,1]
    },
    laplacian: {
      name: "Laplacian",
      desc: "二阶微分，对噪声敏感，常出现双像素边界；更多用于锐化而不是直接检测。",
      m: [0,1,0, 1,-4,1, 0,1,0]
    }
  };

  const img = new Image();
  img.src = root + "assets/img/lab1-lena.webp";
  let gray = null;
  let pixelReady = true;
  let current = "mean";

  function fmt(v) {
    if (Math.abs(v) < 0.001) return "0";
    if (Math.abs(v - Math.round(v)) < 0.001) return String(Math.round(v));
    return v.toFixed(2).replace(/0$/, "");
  }

  function drawSource() {
    srcCanvas.width = SIZE;
    srcCanvas.height = SIZE;
    const ctx = srcCanvas.getContext("2d", { willReadFrequently: true });
    const s = Math.max(SIZE / img.width, SIZE / img.height);
    const w = img.width * s, h = img.height * s;
    ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
    try {
      const image = ctx.getImageData(0, 0, SIZE, SIZE);
      const data = image.data;
      gray = new Uint8ClampedArray(SIZE * SIZE);
      for (let i = 0, j = 0; i < data.length; i += 4, j++) {
        const v = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        gray[j] = v;
        data[i] = data[i + 1] = data[i + 2] = v;
      }
      ctx.putImageData(image, 0, 0);
    } catch (err) {
      pixelReady = false;
      gray = null;
      document.querySelectorAll("[data-kernel]").forEach((b) => { b.disabled = true; });
      if (kernelNote) kernelNote.textContent = "像素读取需要 HTTP 访问；请用本地服务器或线上地址打开。";
      if (outputLabel) outputLabel.textContent = "HTTP REQUIRED";
      const octx = outCanvas.getContext("2d");
      octx.fillStyle = "#0d1112";
      octx.fillRect(0, 0, SIZE, SIZE);
      octx.fillStyle = "rgba(244,240,230,0.55)";
      octx.font = "12px monospace";
      octx.fillText("LOCAL SERVER REQUIRED", 16, 28);
      return;
    }
    renderKernel(current);
  }

  function convolve(kernel, absolute) {
    const out = new Uint8ClampedArray(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          const yy = Math.max(0, Math.min(SIZE - 1, y + ky));
          for (let kx = -1; kx <= 1; kx++) {
            const xx = Math.max(0, Math.min(SIZE - 1, x + kx));
            sum += gray[yy * SIZE + xx] * kernel[(ky + 1) * 3 + (kx + 1)];
          }
        }
        out[y * SIZE + x] = absolute ? Math.min(255, Math.abs(sum)) : Math.max(0, Math.min(255, sum));
      }
    }
    return out;
  }

  function renderKernel(key) {
    current = key;
    const k = kernels[key];
    if (!pixelReady || !k || !gray) return;
    const absolute = key === "sobelX" || key === "sobelY" || key === "laplacian";
    const data = convolve(k.m, absolute);
    outCanvas.width = SIZE;
    outCanvas.height = SIZE;
    const ctx = outCanvas.getContext("2d");
    const id = ctx.createImageData(SIZE, SIZE);
    for (let i = 0; i < data.length; i++) {
      const v = data[i];
      id.data[i * 4] = v;
      id.data[i * 4 + 1] = v;
      id.data[i * 4 + 2] = v;
      id.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(id, 0, 0);
    if (kernelEl) {
      kernelEl.innerHTML = k.m.map((v) => `<span>${fmt(v)}</span>`).join("");
    }
    if (kernelNote) kernelNote.textContent = k.desc;
    if (outputLabel) outputLabel.textContent = k.name + (absolute ? " / |·|" : " / OUTPUT");
    document.querySelectorAll("[data-kernel]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.kernel === key);
    });
  }

  img.onload = () => {
    drawSource();
    document.querySelectorAll("[data-kernel]").forEach((btn) => {
      btn.addEventListener("click", () => renderKernel(btn.dataset.kernel));
    });
  };
})();
