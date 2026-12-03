/* Atlas — 33 entries, searchable by chapter and keyword */
(function () {
  "use strict";

  const entries = [
    {
      ch: "01", chName: "表示", name: "图像 I/O 与 ROI", en: "IMAGE I/O / ROI",
      desc: "把图像读成数组，取通道、取区域、改像素。OpenCV 默认 BGR，索引顺序是 [y, x]。",
      formula: "roi = img[y1:y2, x1:x2]"
    },
    {
      ch: "01", chName: "表示", name: "色彩空间与通道", en: "BGR / RGB / HSV",
      desc: "颜色是多个分量的组合。BGR 与 RGB 顺序不同；灰度化把三通道压成一个亮度值。",
      formula: "Gray = 0.299R + 0.587G + 0.114B"
    },
    {
      ch: "01", chName: "表示", name: "灰度与伽马", en: "GRAY / GAMMA",
      desc: "灰度化压缩颜色信息；伽马变换 s=r^γ 搬移亮度分布，γ<1 提亮暗部，γ>1 压暗亮部。",
      formula: "s = r^γ"
    },
    {
      ch: "01", chName: "表示", name: "几何变换与插值", en: "AFFINE / RESAMPLE",
      desc: "平移、旋转、缩放、剪切都可以写成矩阵；重采样决定非整数坐标取哪个像素。",
      formula: "p' = A · p + t"
    },
    {
      ch: "01", chName: "表示", name: "图像融合", en: "IMAGE BLENDING",
      desc: "逐像素加权组合两张图。权重越大，对应图像越显眼；权重和为 1 时整体亮度更稳定。",
      formula: "I = αA + (1−α)B"
    },
    {
      ch: "02", chName: "滤波", name: "二维卷积", en: "2-D CONVOLUTION",
      desc: "用一个小核在图上滑动，把邻域加权和写回中心。平滑、锐化、求梯度都是不同的核。",
      formula: "g(x,y) = Σ f(x+i,y+j)·h(i,j)"
    },
    {
      ch: "02", chName: "滤波", name: "均值 / 高斯滤波", en: "MEAN / GAUSSIAN",
      desc: "均值核等权平均；高斯核中心权重最大、越往外越小。两者都是低通，高斯更保边缘。",
      formula: "G(x,y) = (1/2πσ²)e^(−(x²+y²)/2σ²)"
    },
    {
      ch: "02", chName: "滤波", name: "中值滤波", en: "MEDIAN FILTER",
      desc: "邻域排序后取中位数。对椒盐噪声最有效，因为孤立的极端值会被直接排除。",
      formula: "g(x,y) = median{ f(x+i,y+j) }"
    },
    {
      ch: "02", chName: "滤波", name: "梯度算子", en: "ROBERTS / PREWITT / SOBEL / LAPLACIAN",
      desc: "用差分近似微分。Roberts 是 2×2 对角差分，Prewitt 均匀，Sobel 加权，Laplacian 是二阶。",
      formula: "|∇I| = sqrt(Ix² + Iy²)"
    },
    {
      ch: "02", chName: "滤波", name: "Canny 边缘检测", en: "CANNY",
      desc: "高斯平滑 → 梯度 → 非极大值抑制 → 双阈值 → 滞后连接。把粗边缘细化成单像素线。",
      formula: "NMS + hysteresis(Th, Tl)"
    },
    {
      ch: "02", chName: "特征", name: "SIFT", en: "SCALE-INVARIANT FEATURE TRANSFORM",
      desc: "在尺度空间找 DoG 极值，分配主方向，生成 128 维描述子；对尺度、旋转与一定视角变化稳定。",
      formula: "DoG = G(kσ) − G(σ), descriptor ∈ R¹²⁸"
    },
    {
      ch: "02", chName: "特征", name: "特征匹配与比值检验", en: "MATCHING / RATIO TEST",
      desc: "用描述子距离找最近邻；只有最近邻明显优于次近邻时才保留，过滤歧义匹配。",
      formula: "d₁ < 0.7 · d₂"
    },
    {
      ch: "02", chName: "特征", name: "RANSAC 与单应性", en: "RANSAC / HOMOGRAPHY",
      desc: "随机采样最小点集拟合模型，统计内点，迭代选最优。单应性描述两个平面的投影关系。",
      formula: "x' ~ Hx, H ∈ R³ˣ³"
    },
    {
      ch: "02", chName: "特征", name: "图像拼接", en: "IMAGE STITCHING",
      desc: "检测匹配 → 估计单应性 → 透视变换到同一画布 → 重叠区融合。关键是几何一致。",
      formula: "I(x) = warp(I₂, H) ⊕ I₁"
    },
    {
      ch: "03", chName: "分类", name: "LeNet-5", en: "LENET-5",
      desc: "两次卷积 + 平均池化，再接全连接与 softmax。MNIST 上 61,706 参数即可达到 98% 以上。",
      formula: "28×28 → C1 → S2 → C3 → S4 → F5 → F6 → 10"
    },
    {
      ch: "03", chName: "分类", name: "卷积与池化", en: "CONV / POOLING",
      desc: "卷积做局部特征提取与权重共享；池化降低空间分辨率、提供小范围平移容忍。",
      formula: "Hout = ⌊(H − K + 2P)/S⌋ + 1"
    },
    {
      ch: "03", chName: "分类", name: "Softmax 与交叉熵", en: "SOFTMAX / CROSS-ENTROPY",
      desc: "把 10 个得分变成概率分布；交叉熵衡量预测分布与真实类别的差距。",
      formula: "p_i = e^{z_i} / Σ_j e^{z_j},  L = −log p_y"
    },
    {
      ch: "03", chName: "分类", name: "混淆矩阵与独立测试", en: "CONFUSION / HOLDOUT",
      desc: "混淆矩阵展示每一类被分到哪一类；独立测试集才是泛化成绩，验证集重叠会让指标虚高。",
      formula: "Acc = 正确数 / 总数"
    },
    {
      ch: "04", chName: "分割", name: "Mean Shift", en: "MEAN SHIFT",
      desc: "中心不断移向邻域均值，最终停在密度峰。不需要预先指定簇数，但带宽 R 仍需选择。",
      formula: "m(x) = (1/|N(x)|) Σ_{x_i∈N(x)} x_i"
    },
    {
      ch: "04", chName: "分割", name: "SLIC 超像素", en: "SLIC SUPERPIXELS",
      desc: "在 Lab 颜色 + 空间坐标的五维空间里做局部聚类，得到紧凑、贴合边界的超像素。",
      formula: "D = sqrt(Dc²/M² + Ds²/S²)"
    },
    {
      ch: "04", chName: "分割", name: "转置卷积", en: "TRANSPOSED CONVOLUTION",
      desc: "先插零再卷积，把特征图放大。它不是“逆卷积”，不恢复原始信息，只学习上采样。",
      formula: "Hout = (Hin − 1)·S − 2P + K"
    },
    {
      ch: "04", chName: "分割", name: "FCN", en: "FULLY CONVOLUTIONAL NETWORK",
      desc: "把全连接层换成卷积层，输出 H×W×C 的逐像素得分；跳跃连接融合浅层细节。",
      formula: "Y = argmax_c S(x,y,c)"
    },
    {
      ch: "04", chName: "分割", name: "语义分割指标", en: "PIXEL ACC / mIoU",
      desc: "像素准确率会被背景支配；mIoU 对每个类别计算交并比再平均，更能暴露小目标问题。",
      formula: "IoU_c = TP / (TP+FP+FN)"
    },
    {
      ch: "05", chName: "检测", name: "Faster R-CNN", en: "FASTER R-CNN",
      desc: "RPN 提出候选区域，RoIAlign 对齐特征，再分类与框回归。两阶段，精度优先。",
      formula: "RPN → RoIAlign → cls + bbox"
    },
    {
      ch: "05", chName: "检测", name: "Mask R-CNN", en: "MASK R-CNN",
      desc: "在 Faster 上增加 mask 分支，输出每个实例的像素掩码；可区分同类不同个体。",
      formula: "L = L_cls + L_box + L_mask"
    },
    {
      ch: "05", chName: "检测", name: "YOLO v3", en: "YOLO V3",
      desc: "单阶段检测：网格直接预测框、置信度与类别，一次前向完成；Darknet-53 + 多尺度。",
      formula: "S × S × [B·(5+C)]"
    },
    {
      ch: "05", chName: "检测", name: "Anchor", en: "ANCHOR BOX",
      desc: "在特征图每个位置预先放不同大小与长宽比的参考框，模型学习偏移量与置信度。",
      formula: "t = (g − a) / a"
    },
    {
      ch: "05", chName: "检测", name: "IoU 与 NMS", en: "IOU / NON-MAX SUPPRESSION",
      desc: "IoU 衡量框重合度；NMS 按分数排序，抑制与已保留框重合过高的重复框。",
      formula: "IoU = |A∩B| / |A∪B|"
    },
    {
      ch: "06", chName: "识别", name: "HOG + SVM", en: "HOG / LINEAR SVM",
      desc: "HOG 统计局部梯度方向，SVM 在特征空间里找最大间隔超平面。轻量、可解释。",
      formula: "f(x) = sign(w·φ(x) + b)"
    },
    {
      ch: "06", chName: "识别", name: "滑动窗口与热力图", en: "SLIDING WINDOW / HEATMAP",
      desc: "多尺度扫描图像，对每个窗口分类；把重叠窗口的响应累积成热力图，再阈值化合并。",
      formula: "heat(x,y) += score(window)"
    },
    {
      ch: "06", chName: "识别", name: "Viola-Jones", en: "HAAR + ADABOOST + CASCADE",
      desc: "Haar-like 特征 + 积分图 O(1) 求和 + AdaBoost 选弱分类器 + 级联快速拒绝背景。",
      formula: "F = Σ α_t h_t(x), cascade(F)"
    },
    {
      ch: "06", chName: "识别", name: "MTCNN + FaceNet", en: "DETECT / EMBED",
      desc: "MTCNN 检测并对齐人脸，FaceNet 把脸映射成嵌入向量，用距离判断是否同一人。",
      formula: "d = ||f(x₁) − f(x₂)||₂"
    },
    {
      ch: "06", chName: "识别", name: "RetinaFace", en: "RETINAFACE",
      desc: "单阶段人脸检测：FPN 多尺度 + SSH 上下文，同时输出框、置信度与五点关键点。",
      formula: "box + score + 5 landmarks"
    }
  ];

  const grid = document.getElementById("algoGrid");
  const empty = document.getElementById("algoEmpty");
  const count = document.getElementById("algoCount");
  const search = document.getElementById("algoSearch");
  const chips = Array.from(document.querySelectorAll("[data-filter]"));
  let currentCh = "all";

  const esc = (s) => String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  if (!grid) return;
  grid.innerHTML = entries.map((e) => {
    const searchText = `${e.name} ${e.en} ${e.desc} ${e.formula} ${e.chName}`.toLowerCase();
    return `<article class="algo-card ch-${e.ch}" data-ch="${e.ch}" data-search="${esc(searchText)}">
      <div class="algo-top"><span class="algo-ch">CH ${e.ch} / ${esc(e.chName)}</span><span class="algo-en">${esc(e.en)}</span></div>
      <h3>${esc(e.name)}</h3>
      <p>${esc(e.desc)}</p>
      <div class="algo-formula">${esc(e.formula)}</div>
    </article>`;
  }).join("");

  const cards = Array.from(grid.querySelectorAll(".algo-card"));
  function apply() {
    const q = (search ? search.value : "").trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const okCh = currentCh === "all" || card.dataset.ch === currentCh;
      const okQ = !q || card.dataset.search.includes(q);
      const show = okCh && okQ;
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    if (empty) empty.classList.toggle("is-visible", visible === 0);
    if (count) count.textContent = `${visible} / ${entries.length} ENTRIES`;
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      currentCh = chip.dataset.filter;
      chips.forEach((c) => c.classList.toggle("is-active", c === chip));
      apply();
    });
  });
  if (search) search.addEventListener("input", apply);
  apply();
})();
