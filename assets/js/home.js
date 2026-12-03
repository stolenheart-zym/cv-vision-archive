/* Home page: specimen viewer + pipeline story */
(function () {
  "use strict";

  const rootPath = document.body.dataset.root || "";
  const canvas = document.getElementById("heroCanvas");
  const stage = document.querySelector(".specimen-stage");
  const pixelBox = document.getElementById("heroPixel");
  const cross = document.getElementById("heroCross");
  const overlay = document.getElementById("heroOverlay");
  const modeButtons = Array.from(document.querySelectorAll("[data-hero-mode]"));

  const W = 900;
  const H = 900;
  const SRC = 640;
  let original = null;
  let detected = null;
  let sourceData = null;
  let pixelReady = true;
  let grayCanvas = null;
  let edgeCanvas = null;
  let currentMode = "rgb";

  function imageFrom(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawCover(ctx, img) {
    const s = Math.max(W / img.width, H / img.height);
    const w = img.width * s;
    const h = img.height * s;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }

  function makeGray() {
    if (!pixelReady) return null;
    if (grayCanvas) return grayCanvas;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    drawCover(ctx, original);
    const data = ctx.getImageData(0, 0, W, H);
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      d[i] = d[i + 1] = d[i + 2] = y;
    }
    ctx.putImageData(data, 0, 0);
    grayCanvas = c;
    return c;
  }

  function makeEdges() {
    if (!pixelReady) return null;
    if (edgeCanvas) return edgeCanvas;
    const gray = makeGray();
    const srcCtx = gray.getContext("2d", { willReadFrequently: true });
    const src = srcCtx.getImageData(0, 0, W, H).data;
    const out = document.createElement("canvas");
    out.width = W; out.height = H;
    const ctx = out.getContext("2d", { willReadFrequently: true });
    const img = ctx.createImageData(W, H);
    const d = img.data;
    const at = (x, y) => src[(y * W + x) * 4];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let mag = 0;
        if (x > 0 && x < W - 1 && y > 0 && y < H - 1) {
          const gx =
            -at(x - 1, y - 1) + at(x + 1, y - 1) +
            -2 * at(x - 1, y) + 2 * at(x + 1, y) +
            -at(x - 1, y + 1) + at(x + 1, y + 1);
          const gy =
            -at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1) +
            at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1);
          mag = Math.hypot(gx, gy);
        }
        const i = (y * W + x) * 4;
        if (mag > 62) {
          d[i] = 196; d[i + 1] = 223; d[i + 2] = 104; d[i + 3] = 255;
        } else {
          d[i] = 13; d[i + 1] = 17; d[i + 2] = 18; d[i + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    edgeCanvas = out;
    return out;
  }

  function render(mode) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!original || !detected) {
      ctx.fillStyle = "#151b1c";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#8d9188";
      ctx.font = "20px monospace";
      ctx.fillText("LOADING SPECIMEN ...", 40, 60);
      return;
    }
    ctx.clearRect(0, 0, W, H);
    if (mode === "gray") {
      const g = makeGray();
      if (!g) { drawCover(ctx, original); }
      else ctx.drawImage(g, 0, 0);
    } else if (mode === "edges") {
      const e = makeEdges();
      if (!e) { drawCover(ctx, original); }
      else ctx.drawImage(e, 0, 0);
    } else if (mode === "detect") {
      drawCover(ctx, detected);
    } else {
      drawCover(ctx, original);
    }
    const labels = {
      rgb: "RGB / 640 × 640 × 3",
      gray: "GRAY / 0.299R + 0.587G + 0.114B",
      edges: "SOBEL / 3 × 3 / THRESHOLD 62",
      detect: "FASTER R-CNN / 19 OBJECTS"
    };
    if (overlay) overlay.textContent = labels[mode] || labels.rgb;
    if (pixelBox && mode !== "detect") {
      pixelBox.innerHTML = "X <b>--</b> &nbsp; Y <b>--</b> &nbsp; R <b>--</b> G <b>--</b> B <b>--</b>";
    }
    currentMode = mode;
  }

  if (canvas) {
    Promise.all([
      imageFrom(rootPath + "assets/img/hero-kitchen-original.webp"),
      imageFrom(rootPath + "assets/img/hero-kitchen-detected.webp")
    ]).then(([a, b]) => {
      original = a;
      detected = b;
      const c = document.createElement("canvas");
      c.width = SRC; c.height = SRC;
      const cx = c.getContext("2d", { willReadFrequently: true });
      cx.drawImage(a, 0, 0, SRC, SRC);
      try {
        sourceData = cx.getImageData(0, 0, SRC, SRC).data;
      } catch (err) {
        pixelReady = false;
        sourceData = null;
      }
      render("rgb");
      if (!pixelReady) {
        modeButtons.forEach((btn) => {
          const m = btn.dataset.heroMode;
          if (m === "gray" || m === "edges") {
            btn.disabled = true;
            btn.title = "需要 HTTP 访问才能读取像素";
          }
        });
        if (pixelBox) pixelBox.innerHTML = "像素读取需要 HTTP 访问";
      }
    }).catch(() => render("rgb"));

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        modeButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        render(btn.dataset.heroMode);
      });
    });

    if (stage) {
      stage.addEventListener("pointermove", (e) => {
        if (!sourceData) return;
        const rect = canvas.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const sx = Math.min(SRC - 1, Math.floor(px * SRC));
        const sy = Math.min(SRC - 1, Math.floor(py * SRC));
        const i = (sy * SRC + sx) * 4;
        if (cross) {
          cross.style.left = (px * 100) + "%";
          cross.style.top = (py * 100) + "%";
        }
        if (pixelBox) {
          pixelBox.innerHTML = `X <b>${String(sx).padStart(3, "0")}</b> &nbsp; Y <b>${String(sy).padStart(3, "0")}</b> &nbsp; R <b>${sourceData[i]}</b> G <b>${sourceData[i + 1]}</b> B <b>${sourceData[i + 2]}</b>`;
        }
      });
      stage.addEventListener("pointerleave", () => {
        if (cross) cross.style.opacity = "0";
      });
      stage.addEventListener("pointerenter", () => {
        if (cross) cross.style.opacity = "1";
      });
    }
  }

  /* pipeline story */
  const pipeline = [
    {
      label: "01 / 采样",
      title: "一切从数字开始",
      text: "图像不是“图片”，而是一个三维数组：高度、宽度、通道。颜色、坐标、类型与取值范围，决定了后面每一步能做什么。",
      meta: "IMG 640 × 640 × 3 / uint8",
      img: "assets/img/lab1-channels.webp",
      href: "experiments/01-pixels.html"
    },
    {
      label: "02 / 滤波",
      title: "卷积在局部寻找秩序",
      text: "卷积核像一枚小小的透镜：平滑、锐化、求梯度。边缘不是画出来的，而是灰度变化在某个方向上足够剧烈。",
      meta: "KERNEL 3 × 3 / SOBEL",
      img: "assets/img/lab2-edges.webp",
      href: "experiments/02-filter-feature.html"
    },
    {
      label: "03 / 特征",
      title: "尺度、方向与可重复性",
      text: "SIFT 在尺度空间里找稳定的极值点，用梯度方向直方图生成 128 维描述子。匹配之后，还要用 RANSAC 把错误连线剔除。",
      meta: "SIFT 128-D / RANSAC",
      img: "assets/img/lab2-sift-keypoints.webp",
      href: "experiments/02-filter-feature.html"
    },
    {
      label: "04 / 学习",
      title: "让参数从数据中生长",
      text: "LeNet 把特征工程交给卷积层。权重共享、池化、softmax 与交叉熵，让一张 28×28 的图变成一个十维概率分布。",
      meta: "MNIST / 98.48% TEST ACC",
      img: "assets/img/lab3-curves.webp",
      href: "experiments/03-cnn.html"
    },
    {
      label: "05 / 分割",
      title: "把图像还给每一个像素",
      text: "语义分割不再回答“整张图是什么”，而是给每个像素分配类别。超像素、Canny、转置卷积与 FCN，是三种不同的切分方式。",
      meta: "PIXEL-WISE / FCN-32",
      img: "assets/img/lab4-slic-9.webp",
      href: "experiments/04-segmentation.html"
    },
    {
      label: "06 / 检测与识别",
      title: "从“有什么”到“是谁”",
      text: "检测给出框、类别与置信度；识别把人脸映射成向量，用距离判断身份。一个回答“在哪里”，一个回答“是不是同一个人”。",
      meta: "BOX + MASK + EMBEDDING",
      img: "assets/img/lab6-retina.webp",
      href: "experiments/06-face.html"
    }
  ];

  const stages = Array.from(document.querySelectorAll("[data-stage]"));
  if (stages.length) {
    const img = document.getElementById("pipeImage");
    const label = document.getElementById("pipeLabel");
    const title = document.getElementById("pipeTitle");
    const text = document.getElementById("pipeText");
    const meta = document.getElementById("pipeMeta");
    const link = document.getElementById("pipeLink");
    const apply = (i) => {
      const d = pipeline[i];
      if (!d) return;
      stages.forEach((s, j) => s.classList.toggle("is-active", i === j));
      if (img) {
        img.style.opacity = "0";
        setTimeout(() => {
          img.src = rootPath + d.img;
          img.onload = () => { img.style.opacity = "1"; };
        }, 140);
      }
      if (label) label.textContent = d.label;
      if (title) title.textContent = d.title;
      if (text) text.textContent = d.text;
      if (meta) meta.textContent = d.meta;
      if (link) link.href = d.href;
    };
    stages.forEach((s, i) => s.addEventListener("click", () => apply(i)));
    apply(0);
  }
})();
