// =========================================================================
// 設定區：Google Apps Script 網頁應用程式網址
// =========================================================================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzKiaV5xQwpfv_BrDJFruVp9MJLbdntJgocj9v4kN8y6wpsBc4ln5FKm8HhGPntkiPA/exec";

// =========================================================================
// 分頁切換
// =========================================================================
const tabBtns = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => b.classList.remove("active"));
    tabPanels.forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "tab-lab") {
      drawSim();
      drawGraph();
    }
  });
});

// =========================================================================
// 分頁 1：兩種抑制劑特寫動畫（緊密互補 SVG）
// =========================================================================
const mechState = {
  mode: "normal",
  playing: true,
  slow: false,
  progress: 0,
  lastTime: performance.now(),
};

const mechCaptions = {
  normal: [
    "步驟 1：受質靠近酶的活性部位，兩者形狀大小緊密互補。",
    "步驟 2：受質順利嵌入活性部位並與酶結合。",
    "步驟 3：受質轉化為生成物並釋出，酶恢復原狀可重複使用。",
  ],
  block: [
    "步驟 1：抑制劑雖與受質形狀不同，但左端半圓部分與活性部位互補，因而進入並佔據活性部位。",
    "步驟 2：受質靠近活性部位，但入口已被抑制劑的方塊端擋住。",
    "步驟 3：抑制劑阻止受質進入活性部位，受質被彈開，無法形成生成物。",
  ],
  shape: [
    "步驟 1：抑制劑靠近並與酶的另一側結合。",
    "步驟 2：抑制劑結合後，令酶的活性部位形狀改變。",
    "步驟 3：受質靠近時因形狀不再互補而無法結合，無法形成生成物。",
  ],
};

const elEnzymeBody = document.getElementById("enzyme-body");
const elActiveRim = document.getElementById("active-site-rim");
const elSubGroup = document.getElementById("substrate-group");
const elProd1 = document.getElementById("product-1");
const elProd2 = document.getElementById("product-2");
const elInhBlock = document.getElementById("inh-block-group");
const elInhShape = document.getElementById("inh-shape-group");
const elReject = document.getElementById("reject-mark");
const elCaption = document.getElementById("mech-caption");
const stepBtns = document.querySelectorAll(".btn-step");

function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function buildEnzymePath(deformAmount) {
  const topLipY = lerp(116, 124, deformAmount);
  const botLipY = lerp(184, 176, deformAmount);
  const midX = lerp(251, 306, deformAmount);

  const c1x = lerp(266.2, 294, deformAmount);
  const c1y = lerp(116, 124, deformAmount);
  const c2x = lerp(251, 306, deformAmount);
  const c2y = lerp(131.2, 138, deformAmount);

  const c3x = lerp(251, 306, deformAmount);
  const c3y = lerp(168.8, 162, deformAmount);
  const c4x = lerp(266.2, 294, deformAmount);
  const c4y = lerp(184, 176, deformAmount);

  const bodyPath =
    `M 180 90 L 278 90 Q 285 90 285 97 L 285 ${topLipY} ` +
    `C ${c1x} ${c1y}, ${c2x} ${c2y}, ${midX} 150 ` +
    `C ${c3x} ${c3y}, ${c4x} ${c4y}, 285 ${botLipY} ` +
    `L 285 203 Q 285 210 278 210 L 234 210 L 216 184 L 198 210 L 180 210 ` +
    `C 136 210, 122 184, 122 150 C 122 116, 136 90, 180 90 Z`;

  const rimPath =
    `M 282 ${topLipY + 2} ` +
    `C ${c1x} ${c1y + 1}, ${c2x} ${c2y}, ${midX} 150 ` +
    `C ${c3x} ${c3y}, ${c4x} ${c4y - 1}, 282 ${botLipY - 2}`;

  return { bodyPath, rimPath };
}

function renderMechAnimation() {
  const p = mechState.progress;
  const mode = mechState.mode;
  const stepIdx = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;

  elCaption.textContent = mechCaptions[mode][stepIdx];
  stepBtns.forEach((b, i) => b.classList.toggle("active", i === stepIdx));

  const normalPaths = buildEnzymePath(0);
  elEnzymeBody.setAttribute("d", normalPaths.bodyPath);
  elActiveRim.setAttribute("d", normalPaths.rimPath);
  elEnzymeBody.setAttribute("fill", "#3b82f6");
  elActiveRim.setAttribute("stroke", "#bfdbfe");

  elInhBlock.setAttribute("opacity", "0");
  elInhShape.setAttribute("opacity", "0");
  elProd1.setAttribute("opacity", "0");
  elProd2.setAttribute("opacity", "0");
  elReject.setAttribute("opacity", "0");
  elSubGroup.setAttribute("opacity", "1");

  if (mode === "normal") {
    if (p < 0.34) {
      const t = p / 0.34;
      const sx = lerp(520, 355, t);
      elSubGroup.setAttribute("transform", `translate(${sx}, 150)`);
    } else if (p < 0.67) {
      const t = (p - 0.34) / 0.33;
      const sx = lerp(355, 285, Math.min(1, t * 1.55));
      elSubGroup.setAttribute("transform", `translate(${sx}, 150)`);
    } else {
      const t = (p - 0.67) / 0.33;
      elSubGroup.setAttribute("opacity", "0");
      elProd1.setAttribute("opacity", "1");
      elProd2.setAttribute("opacity", "1");
      elProd1.setAttribute("transform", `translate(${lerp(285, 480, t)}, ${lerp(148, 95, t)})`);
      elProd2.setAttribute("transform", `translate(${lerp(285, 480, t)}, ${lerp(152, 205, t)})`);
    }
  } else if (mode === "block") {
    elInhBlock.setAttribute("opacity", "1");
    if (p < 0.34) {
      const t = p / 0.34;
      elInhBlock.setAttribute("transform", `translate(${lerp(425, 285, t)}, ${lerp(62, 150, t)})`);
      elSubGroup.setAttribute("transform", `translate(545, 150)`);
    } else if (p < 0.67) {
      const t = (p - 0.34) / 0.33;
      elInhBlock.setAttribute("transform", `translate(285, 150)`);
      // 抑制劑方塊右緣在 285 + 50 = 335，受質半徑 32 -> 於 x = 368 碰撞彈開
      elSubGroup.setAttribute("transform", `translate(${lerp(545, 368, t)}, 150)`);
      if (t > 0.78) elReject.setAttribute("opacity", "1");
    } else {
      const t = (p - 0.67) / 0.33;
      elInhBlock.setAttribute("transform", `translate(285, 150)`);
      elSubGroup.setAttribute("transform", `translate(${lerp(368, 515, t)}, ${lerp(150, 205, t)})`);
      elReject.setAttribute("opacity", "1");
    }
  } else if (mode === "shape") {
    elInhShape.setAttribute("opacity", "1");
    if (p < 0.34) {
      const t = p / 0.34;
      elInhShape.setAttribute("transform", `translate(216, ${lerp(282, 210, t)})`);
      elSubGroup.setAttribute("transform", `translate(540, 150)`);
    } else if (p < 0.67) {
      const t = (p - 0.34) / 0.33;
      elInhShape.setAttribute("transform", `translate(216, 210)`);
      const morphed = buildEnzymePath(t);
      elEnzymeBody.setAttribute("d", morphed.bodyPath);
      elActiveRim.setAttribute("d", morphed.rimPath);
      elEnzymeBody.setAttribute("fill", t > 0.5 ? "#64748b" : "#3b82f6");
      elActiveRim.setAttribute("stroke", t > 0.5 ? "#cbd5e1" : "#bfdbfe");
      elSubGroup.setAttribute("transform", `translate(${lerp(540, 342, t)}, 150)`);
      if (t > 0.8) elReject.setAttribute("opacity", "1");
    } else {
      const t = (p - 0.67) / 0.33;
      elInhShape.setAttribute("transform", `translate(216, 210)`);
      const morphed = buildEnzymePath(1);
      elEnzymeBody.setAttribute("d", morphed.bodyPath);
      elActiveRim.setAttribute("d", morphed.rimPath);
      elEnzymeBody.setAttribute("fill", "#64748b");
      elActiveRim.setAttribute("stroke", "#cbd5e1");
      elSubGroup.setAttribute("transform", `translate(${lerp(342, 505, t)}, ${lerp(150, 205, t)})`);
      elReject.setAttribute("opacity", "1");
    }
  }
}

function tickMech(now) {
  const dt = (now - mechState.lastTime) / 1000;
  mechState.lastTime = now;
  if (mechState.playing) {
    const duration = mechState.slow ? 11.5 : 5.4;
    mechState.progress = (mechState.progress + dt / duration) % 1;
    renderMechAnimation();
  }
  requestAnimationFrame(tickMech);
}

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    mechState.mode = btn.dataset.mech;
    mechState.progress = 0;
    renderMechAnimation();
  });
});

const mechPlayBtn = document.getElementById("mech-play-btn");
mechPlayBtn.addEventListener("click", () => {
  mechState.playing = !mechState.playing;
  mechPlayBtn.textContent = mechState.playing ? "暫停" : "播放";
});

const mechSlowBtn = document.getElementById("mech-slow-btn");
mechSlowBtn.addEventListener("click", () => {
  mechState.slow = !mechState.slow;
  mechSlowBtn.textContent = mechState.slow ? "慢動作：開" : "慢動作：關";
  mechSlowBtn.classList.toggle("active-toggle", mechState.slow);
});

stepBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const step = Number(btn.dataset.step);
    mechState.playing = false;
    mechPlayBtn.textContent = "播放";
    mechState.progress = step === 0 ? 0.16 : step === 1 ? 0.56 : 0.88;
    renderMechAnimation();
  });
});

renderMechAnimation();
requestAnimationFrame(tickMech);

// =========================================================================
// 分頁 2：探究實驗室（T 形部分互補抑制劑 + 明顯反應速率差距 + 彈性碰撞）
// =========================================================================
const simCanvas = document.getElementById("sim-canvas");
const simCtx = simCanvas.getContext("2d");
const graphCanvas = document.getElementById("graph-canvas");
const graphCtx = graphCanvas.getContext("2d");

const SIM_W = 520;
const SIM_H = 300;
const ENZYME_COUNT = 12;
const INHIBITOR_COUNT = 24;
const PREBOUND_COUNT = 8; // 初始即有 8 粒酶被抑制劑佔據，確保起步斜率明顯下降

// 酶、受質與 T 形抑制劑的精準幾何常數
const ENZ_R = 19;       // 酶本體外圓半徑
const SITE_D = 18;      // 活性部位凹槽圓心離酶中心距離
const SITE_R = 8.5;     // 活性部位半圓凹槽半徑
const SUB_R = 7.5;      // 受質半徑（圓形）
const INH_TIP_R = 7.5;  // 抑制劑左端互補半圓半徑
const INH_SHIFT = 4.5;  // 抑制劑半圓圓心相對自身幾何中心的偏移量 (-4.5, 0)
const INH_COLL_R = 11.5;// 抑制劑自由移動時的碰撞半徑（包覆 T 形方塊端）
const PROD_R = 5.5;     // 淺色生成物半徑

const X_INT = (ENZ_R * ENZ_R - SITE_R * SITE_R + SITE_D * SITE_D) / (2 * SITE_D);
const Y_INT = Math.sqrt(ENZ_R * ENZ_R - X_INT * X_INT);
const ENZ_ALPHA = Math.atan2(Y_INT, X_INT);
const SITE_BETA = Math.atan2(Y_INT, X_INT - SITE_D);

const labState = {
  type: "none",       // "none" | "block"
  substrateInit: 40,  // 20 | 40 | 60
  speed: 1,           // 1 | 2 | 4
  running: false,
  paused: false,
  finished: false,
  simTime: 0,
  sampleTimer: 0,
  enzymes: [],
  substrates: [],
  products: [],
  inhibitors: [],
  currentPoints: [],
  controlRecord: null,
  inhibitedRecord: null,
  highlightZone: null,
};

const elStatSub = document.getElementById("stat-substrate");
const elStatProd = document.getElementById("stat-product");
const elStatBlocked = document.getElementById("stat-blocked");
const elStatusBadge = document.getElementById("lab-status-badge");
const sliderSub = document.getElementById("slider-sub");
const valSub = document.getElementById("val-sub");
const btnStart = document.getElementById("lab-start-btn");
const btnPause = document.getElementById("lab-pause-btn");
const btnSpeed = document.getElementById("lab-speed-btn");

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function getActiveSitePos(enz) {
  return {
    x: enz.x + Math.cos(enz.angle) * SITE_D,
    y: enz.y + Math.sin(enz.angle) * SITE_D,
  };
}

function getBoundInhibitorPos(enz) {
  return {
    x: enz.x + Math.cos(enz.angle) * (SITE_D + INH_SHIFT),
    y: enz.y + Math.sin(enz.angle) * (SITE_D + INH_SHIFT),
  };
}

function randomVelocity(minSpeed, maxSpeed) {
  const angle = Math.random() * Math.PI * 2;
  const spd = randRange(minSpeed, maxSpeed);
  return { vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd };
}

function findNonOverlappingPos(r, existing) {
  const margin = r + 6;
  for (let attempt = 0; attempt < 90; attempt++) {
    const x = randRange(margin, SIM_W - margin);
    const y = randRange(margin, SIM_H - margin);
    let ok = true;
    for (const item of existing) {
      if (Math.hypot(x - item.x, y - item.y) < r + item.r + 3) {
        ok = false;
        break;
      }
    }
    if (ok) return { x, y };
  }
  return { x: randRange(margin, SIM_W - margin), y: randRange(margin, SIM_H - margin) };
}

function initParticles() {
  labState.enzymes = [];
  labState.substrates = [];
  labState.products = [];
  labState.inhibitors = [];
  labState.simTime = 0;
  labState.sampleTimer = 0;
  labState.currentPoints = [{ t: 0, y: 0 }];
  labState.finished = false;

  const placed = [];

  // 1. 建立 12 粒互不重疊的酶（4 欄 × 3 列）
  for (let i = 0; i < ENZYME_COUNT; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 68 + col * 126 + randRange(-10, 10);
    const y = 55 + row * 95 + randRange(-8, 8);
    const vel = randomVelocity(24, 44);
    const enz = {
      id: i,
      x,
      y,
      vx: vel.vx,
      vy: vel.vy,
      r: ENZ_R,
      mass: 6,
      angle: randRange(0, Math.PI * 2),
      vAngle: randRange(-0.42, 0.42),
      state: "free", // "free" | "catalyzing" | "blocked"
      timer: 0,
      maxTimer: 0.34,
      blockInhId: null,
    };
    labState.enzymes.push(enz);
    placed.push(enz);
  }

  // 2. 若為「有抑制劑」模式，先配置 T 形部分互補抑制劑（其中 8 粒於初始即佔據活性部位）
  if (labState.type === "block") {
    const preboundIndices = [...Array(ENZYME_COUNT).keys()]
      .sort(() => Math.random() - 0.5)
      .slice(0, PREBOUND_COUNT);

    for (let i = 0; i < INHIBITOR_COUNT; i++) {
      if (i < preboundIndices.length) {
        const enz = labState.enzymes[preboundIndices[i]];
        const pos = getBoundInhibitorPos(enz);
        const duration = randRange(2.2, 6.8);
        enz.state = "blocked";
        enz.timer = duration;
        enz.maxTimer = duration;
        enz.blockInhId = i;
        const inh = {
          id: i,
          x: pos.x,
          y: pos.y,
          vx: enz.vx,
          vy: enz.vy,
          r: INH_COLL_R,
          mass: 1.2,
          angle: enz.angle,
          vAngle: randRange(-1.6, 1.6),
          boundEnzymeId: enz.id,
          cooldown: 0,
        };
        labState.inhibitors.push(inh);
        placed.push(inh);
      } else {
        const pos = findNonOverlappingPos(INH_COLL_R, placed);
        const vel = randomVelocity(175, 225);
        const inh = {
          id: i,
          x: pos.x,
          y: pos.y,
          vx: vel.vx,
          vy: vel.vy,
          r: INH_COLL_R,
          mass: 1.2,
          angle: randRange(0, Math.PI * 2),
          vAngle: randRange(-1.8, 1.8),
          boundEnzymeId: null,
          cooldown: 0,
        };
        labState.inhibitors.push(inh);
        placed.push(inh);
      }
    }
  }

  // 3. 建立互不重疊的圓形受質
  for (let i = 0; i < labState.substrateInit; i++) {
    const pos = findNonOverlappingPos(SUB_R, placed);
    const vel = randomVelocity(165, 215);
    const sub = {
      x: pos.x,
      y: pos.y,
      vx: vel.vx,
      vy: vel.vy,
      r: SUB_R,
      mass: 1,
    };
    labState.substrates.push(sub);
    placed.push(sub);
  }

  updateLabStats();
  drawSim();
  drawGraph();
}

function updateLabStats() {
  const remainingSub = labState.substrates.length;
  const prodCount = labState.products.length;
  const blockedCount = labState.enzymes.filter((e) => e.state === "blocked").length;
  elStatSub.textContent = remainingSub;
  elStatProd.textContent = prodCount;
  elStatBlocked.textContent = `${blockedCount} / ${ENZYME_COUNT}`;
}

function clampToWalls(obj, extraPad = 2) {
  const pad = obj.r + extraPad;
  if (obj.x < pad) { obj.x = pad; obj.vx = Math.abs(obj.vx); }
  if (obj.x > SIM_W - pad) { obj.x = SIM_W - pad; obj.vx = -Math.abs(obj.vx); }
  if (obj.y < pad) { obj.y = pad; obj.vy = Math.abs(obj.vy); }
  if (obj.y > SIM_H - pad) { obj.y = SIM_H - pad; obj.vy = -Math.abs(obj.vy); }
}

function resolveElasticCollision(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let dist = Math.hypot(dx, dy);
  const minDist = a.r + b.r;
  if (dist >= minDist) return false;

  let nx = 1;
  let ny = 0;
  if (dist > 0.0001) {
    nx = dx / dist;
    ny = dy / dist;
  } else {
    dist = 0.0001;
  }

  const invA = 1 / a.mass;
  const invB = 1 / b.mass;
  const totalInv = invA + invB;

  const overlap = minDist - dist;
  a.x -= nx * overlap * (invA / totalInv);
  a.y -= ny * overlap * (invA / totalInv);
  b.x += nx * overlap * (invB / totalInv);
  b.y += ny * overlap * (invB / totalInv);

  const rvx = b.vx - a.vx;
  const rvy = b.vy - a.vy;
  const velAlongNormal = rvx * nx + rvy * ny;
  if (velAlongNormal < 0) {
    const impulse = -(2 * velAlongNormal) / totalInv;
    a.vx -= impulse * invA * nx;
    a.vy -= impulse * invA * ny;
    b.vx += impulse * invB * nx;
    b.vy += impulse * invB * ny;
  }
  return true;
}

function keepSpeedInRange(obj, minSpd, maxSpd) {
  const spd = Math.hypot(obj.vx, obj.vy);
  if (spd < 0.001) {
    const v = randomVelocity(minSpd, maxSpd);
    obj.vx = v.vx;
    obj.vy = v.vy;
  } else if (spd < minSpd) {
    obj.vx = (obj.vx / spd) * minSpd;
    obj.vy = (obj.vy / spd) * minSpd;
  } else if (spd > maxSpd) {
    obj.vx = (obj.vx / spd) * maxSpd;
    obj.vy = (obj.vy / spd) * maxSpd;
  }
}

function isHittingActiveSite(enz, particle, maxAngle, extraDist) {
  const angleToP = Math.atan2(particle.y - enz.y, particle.x - enz.x);
  const angleDiff = Math.abs(normalizeAngle(angleToP - enz.angle));
  if (angleDiff > maxAngle) return false;
  const site = getActiveSitePos(enz);
  return Math.hypot(particle.x - site.x, particle.y - site.y) < SITE_R + particle.r + extraDist;
}

function stepSimulation(dt) {
  labState.simTime += dt;
  labState.sampleTimer += dt;

  // 1. 移動酶、旋轉並處理計時器（釋出淺色生成物／鬆脫 T 形抑制劑）
  labState.enzymes.forEach((enz) => {
    enz.x += enz.vx * dt;
    enz.y += enz.vy * dt;
    enz.angle = normalizeAngle(enz.angle + enz.vAngle * dt);
    clampToWalls(enz, enz.state === "blocked" ? 16 : enz.state === "catalyzing" ? 9 : 3);

    if (enz.state === "catalyzing") {
      enz.timer -= dt;
      if (enz.timer <= 0) {
        enz.state = "free";
        const spawnDist = ENZ_R + PROD_R + 5;
        const outAngle = enz.angle + randRange(-0.35, 0.35);
        const prod = {
          x: Math.max(PROD_R + 3, Math.min(SIM_W - PROD_R - 3, enz.x + Math.cos(enz.angle) * spawnDist)),
          y: Math.max(PROD_R + 3, Math.min(SIM_H - PROD_R - 3, enz.y + Math.sin(enz.angle) * spawnDist)),
          vx: Math.cos(outAngle) * randRange(65, 95),
          vy: Math.sin(outAngle) * randRange(65, 95),
          r: PROD_R,
          mass: 0.8,
        };
        labState.products.push(prod);
      }
    } else if (enz.state === "blocked") {
      enz.timer -= dt;
      if (enz.timer <= 0) {
        const inh = labState.inhibitors.find((x) => x.id === enz.blockInhId);
        if (inh) {
          inh.boundEnzymeId = null;
          inh.cooldown = 0.28;
          const outDist = ENZ_R + INH_COLL_R + 6;
          const outAngle = enz.angle + randRange(-0.38, 0.38);
          inh.x = Math.max(INH_COLL_R + 3, Math.min(SIM_W - INH_COLL_R - 3, enz.x + Math.cos(enz.angle) * outDist));
          inh.y = Math.max(INH_COLL_R + 3, Math.min(SIM_H - INH_COLL_R - 3, enz.y + Math.sin(enz.angle) * outDist));
          inh.vx = Math.cos(outAngle) * randRange(175, 220);
          inh.vy = Math.sin(outAngle) * randRange(175, 220);
        }
        enz.blockInhId = null;
        enz.state = "free";
      }
    }
  });

  // 2. 移動自由受質、抑制劑與生成物
  labState.substrates.forEach((s) => {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    clampToWalls(s);
  });

  labState.inhibitors.forEach((inh) => {
    if (inh.cooldown > 0) inh.cooldown -= dt;
    if (inh.boundEnzymeId === null) {
      inh.x += inh.vx * dt;
      inh.y += inh.vy * dt;
      inh.angle = normalizeAngle(inh.angle + inh.vAngle * dt);
      clampToWalls(inh, 2);
    }
  });

  labState.products.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    clampToWalls(p);
  });

  // 3. 酶與酶之間彈性碰撞（不重疊）
  for (let i = 0; i < labState.enzymes.length; i++) {
    for (let j = i + 1; j < labState.enzymes.length; j++) {
      resolveElasticCollision(labState.enzymes[i], labState.enzymes[j]);
    }
  }

  // 4. T 形抑制劑與酶互動：撞入空置的活性部位即卡住一段較長時間，其餘位置彈開
  labState.inhibitors.forEach((inh) => {
    if (inh.boundEnzymeId !== null) return;
    for (const enz of labState.enzymes) {
      if (enz.state === "free" && inh.cooldown <= 0 && isHittingActiveSite(enz, inh, 0.9, 3.5)) {
        const duration = randRange(6.2, 8.2);
        enz.state = "blocked";
        enz.timer = duration;
        enz.maxTimer = duration;
        enz.blockInhId = inh.id;
        inh.boundEnzymeId = enz.id;
        inh.angle = enz.angle;
        break;
      }
      if (enz.state !== "free") {
        const plugPos = enz.state === "blocked" ? getBoundInhibitorPos(enz) : getActiveSitePos(enz);
        const plug = {
          x: plugPos.x,
          y: plugPos.y,
          vx: enz.vx,
          vy: enz.vy,
          r: enz.state === "blocked" ? INH_COLL_R : SUB_R,
          mass: enz.mass,
        };
        if (resolveElasticCollision(plug, inh)) {
          enz.vx = plug.vx;
          enz.vy = plug.vy;
        }
      }
      resolveElasticCollision(enz, inh);
    }
  });

  // 5. 受質與酶互動：必須撞入空置的「活性部位」才能反應；撞到酶背面或被 T 形抑制劑擋住時皆彈開
  for (let i = labState.substrates.length - 1; i >= 0; i--) {
    const sub = labState.substrates[i];
    let bound = false;

    for (const enz of labState.enzymes) {
      if (enz.state === "free" && isHittingActiveSite(enz, sub, 0.72, 1.8)) {
        enz.state = "catalyzing";
        enz.timer = 0.32;
        enz.maxTimer = 0.32;
        labState.substrates.splice(i, 1);
        bound = true;
        break;
      }

      if (enz.state !== "free") {
        const plugPos = enz.state === "blocked" ? getBoundInhibitorPos(enz) : getActiveSitePos(enz);
        const plug = {
          x: plugPos.x,
          y: plugPos.y,
          vx: enz.vx,
          vy: enz.vy,
          r: enz.state === "blocked" ? INH_COLL_R + 0.5 : SUB_R,
          mass: enz.mass,
        };
        if (resolveElasticCollision(plug, sub)) {
          enz.vx = plug.vx;
          enz.vy = plug.vy;
        }
      }
      resolveElasticCollision(enz, sub);
    }
    if (bound) continue;
  }

  // 6. 生成物與酶之間彈性碰撞
  labState.products.forEach((p) => {
    labState.enzymes.forEach((enz) => {
      resolveElasticCollision(enz, p);
    });
  });

  // 7. 所有自由小粒子兩兩彈性碰撞防重疊
  const freeSmall = [
    ...labState.substrates,
    ...labState.inhibitors.filter((inh) => inh.boundEnzymeId === null),
    ...labState.products,
  ];
  for (let i = 0; i < freeSmall.length; i++) {
    for (let j = i + 1; j < freeSmall.length; j++) {
      resolveElasticCollision(freeSmall[i], freeSmall[j]);
    }
  }

  // 8. 速度範圍維護、牆壁修整與同步已結合抑制劑位置角度
  labState.enzymes.forEach((enz) => {
    keepSpeedInRange(enz, 20, 48);
    clampToWalls(enz, enz.state === "blocked" ? 16 : enz.state === "catalyzing" ? 9 : 3);
  });

  labState.inhibitors.forEach((inh) => {
    if (inh.boundEnzymeId !== null) {
      const enz = labState.enzymes[inh.boundEnzymeId];
      const pos = getBoundInhibitorPos(enz);
      inh.x = pos.x;
      inh.y = pos.y;
      inh.angle = enz.angle;
    } else {
      keepSpeedInRange(inh, 165, 230);
      clampToWalls(inh, 2);
    }
  });

  labState.substrates.forEach((s) => {
    keepSpeedInRange(s, 155, 220);
    clampToWalls(s);
  });

  labState.products.forEach((p) => {
    keepSpeedInRange(p, 45, 100);
    clampToWalls(p);
  });

  // 9. 記錄曲線數據
  if (labState.sampleTimer >= 0.12) {
    labState.sampleTimer = 0;
    labState.currentPoints.push({ t: labState.simTime, y: labState.products.length });
    saveCurrentCurve();
  }

  // 10. 檢查全部受質是否已轉化完畢
  const anyCatalyzing = labState.enzymes.some((e) => e.state === "catalyzing");
  if (labState.substrates.length === 0 && !anyCatalyzing) {
    labState.currentPoints.push({ t: labState.simTime, y: labState.products.length });
    saveCurrentCurve();
    labState.running = false;
    labState.finished = true;
    btnStart.disabled = false;
    btnPause.disabled = true;
    btnStart.textContent = "重新開始";
    elStatusBadge.textContent =
      labState.type === "none"
        ? "虛線對照完成！現在可切換「有抑制劑（阻止進入）」比較"
        : "實驗完成！可點擊下方三個按鈕查看曲線解析";
  }

  updateLabStats();
}

function saveCurrentCurve() {
  const copy = labState.currentPoints.map((pt) => ({ t: pt.t, y: pt.y }));
  if (labState.type === "none") {
    labState.controlRecord = {
      points: copy,
      maxSub: labState.substrateInit,
      finished: labState.finished,
    };
  } else {
    labState.inhibitedRecord = {
      points: copy,
      maxSub: labState.substrateInit,
      finished: labState.finished,
    };
  }
}

function drawSim() {
  simCtx.clearRect(0, 0, SIM_W, SIM_H);
  simCtx.fillStyle = "#f8fafc";
  simCtx.fillRect(0, 0, SIM_W, SIM_H);

  // 1. 淺色生成物（置於底層，減少視覺雜亂）
  labState.products.forEach((p) => {
    simCtx.beginPath();
    simCtx.fillStyle = "rgba(253, 224, 71, 0.34)";
    simCtx.strokeStyle = "rgba(202, 138, 4, 0.30)";
    simCtx.lineWidth = 1.2;
    simCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    simCtx.fill();
    simCtx.stroke();
  });

  // 2. 酶（含精準半圓凹槽活性部位與亮邊提示）
  labState.enzymes.forEach((enz) => {
    simCtx.save();
    simCtx.translate(enz.x, enz.y);
    simCtx.rotate(enz.angle);

    simCtx.beginPath();
    simCtx.arc(0, 0, ENZ_R, ENZ_ALPHA, Math.PI * 2 - ENZ_ALPHA, false);
    simCtx.arc(SITE_D, 0, SITE_R, -SITE_BETA, SITE_BETA, true);
    simCtx.closePath();
    simCtx.fillStyle = enz.state === "catalyzing" ? "#2563eb" : "#3b82f6";
    simCtx.strokeStyle = "#1d4ed8";
    simCtx.lineWidth = 2;
    simCtx.fill();
    simCtx.stroke();

    simCtx.beginPath();
    simCtx.arc(SITE_D, 0, SITE_R, -SITE_BETA - 0.14, SITE_BETA + 0.14, true);
    simCtx.strokeStyle = enz.state === "catalyzing" ? "#fde047" : "#bfdbfe";
    simCtx.lineWidth = 2.8;
    simCtx.lineCap = "round";
    simCtx.stroke();

    // 催化中：受質精準嵌合在凹槽內轉化為淺黃生成物
    if (enz.state === "catalyzing") {
      const progress = 1 - Math.max(0, enz.timer / enz.maxTimer);
      simCtx.beginPath();
      simCtx.arc(SITE_D, 0, SUB_R, 0, Math.PI * 2);
      simCtx.fillStyle = progress < 0.65 ? "#10b981" : "#fde047";
      simCtx.strokeStyle = progress < 0.65 ? "#047857" : "#ca8a04";
      simCtx.lineWidth = 1.6;
      simCtx.fill();
      simCtx.stroke();
    }

    simCtx.restore();
  });

  // 3. 受質（鮮明綠色圓形）
  labState.substrates.forEach((s) => {
    simCtx.beginPath();
    simCtx.fillStyle = "#10b981";
    simCtx.strokeStyle = "#047857";
    simCtx.lineWidth = 1.6;
    simCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    simCtx.fill();
    simCtx.stroke();
  });

  // 4. T 形部分互補抑制劑（左端半圓與活性部位互補，右端寬大方塊與受質明顯不同）
  labState.inhibitors.forEach((inh) => {
    simCtx.save();
    simCtx.translate(inh.x, inh.y);
    simCtx.rotate(inh.angle);

    // 整體外輪廓（左半圓圓心在 -INH_SHIFT, 0；右方塊從 x = -1 到 +10.5，高度 ±10.5）
    simCtx.beginPath();
    simCtx.arc(-INH_SHIFT, 0, INH_TIP_R, Math.PI / 2, Math.PI * 1.5, false);
    simCtx.lineTo(-1, -INH_TIP_R);
    simCtx.lineTo(-1, -10.5);
    simCtx.lineTo(10.5, -10.5);
    simCtx.lineTo(10.5, 10.5);
    simCtx.lineTo(-1, 10.5);
    simCtx.lineTo(-1, INH_TIP_R);
    simCtx.closePath();
    simCtx.fillStyle = "#f97316";
    simCtx.fill();

    // 右側寬大方塊加上略深橙色，強化「只有左端半圓互補」的視覺區別
    simCtx.fillStyle = "#ea580c";
    simCtx.fillRect(-1, -10.5, 11.5, 21);

    // 淺色分界線與深橙外框
    simCtx.beginPath();
    simCtx.moveTo(-1, -INH_TIP_R + 1);
    simCtx.lineTo(-1, INH_TIP_R - 1);
    simCtx.strokeStyle = "#fed7aa";
    simCtx.lineWidth = 1.4;
    simCtx.stroke();

    simCtx.beginPath();
    simCtx.arc(-INH_SHIFT, 0, INH_TIP_R, Math.PI / 2, Math.PI * 1.5, false);
    simCtx.lineTo(-1, -INH_TIP_R);
    simCtx.lineTo(-1, -10.5);
    simCtx.lineTo(10.5, -10.5);
    simCtx.lineTo(10.5, 10.5);
    simCtx.lineTo(-1, 10.5);
    simCtx.lineTo(-1, INH_TIP_R);
    simCtx.closePath();
    simCtx.strokeStyle = "#9a3412";
    simCtx.lineWidth = 1.8;
    simCtx.lineJoin = "round";
    simCtx.stroke();

    simCtx.restore();
  });
}

function drawGraph() {
  const W = graphCanvas.width;
  const H = graphCanvas.height;
  const pad = { top: 28, right: 26, bottom: 48, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  graphCtx.clearRect(0, 0, W, H);
  graphCtx.fillStyle = "#ffffff";
  graphCtx.fillRect(0, 0, W, H);

  let maxT = 14;
  let maxY = Math.max(40, labState.substrateInit);

  [labState.controlRecord, labState.inhibitedRecord].forEach((rec) => {
    if (rec && rec.points.length > 0) {
      const lastT = rec.points[rec.points.length - 1].t;
      if (lastT > maxT) maxT = lastT * 1.08;
      if (rec.maxSub > maxY) maxY = rec.maxSub;
    }
  });
  const yCeiling = maxY + 8;

  const toX = (t) => pad.left + (t / maxT) * plotW;
  const toY = (y) => pad.top + plotH - (y / yCeiling) * plotH;

  if (labState.highlightZone) {
    graphCtx.save();
    graphCtx.fillStyle = "rgba(251, 191, 36, 0.22)";
    graphCtx.strokeStyle = "#f59e0b";
    graphCtx.lineWidth = 1.5;
    if (labState.highlightZone === "start") {
      graphCtx.fillRect(pad.left, pad.top, plotW * 0.28, plotH);
      graphCtx.strokeRect(pad.left, pad.top, plotW * 0.28, plotH);
    } else if (labState.highlightZone === "middle") {
      graphCtx.fillRect(pad.left + plotW * 0.28, pad.top, plotW * 0.36, plotH);
      graphCtx.strokeRect(pad.left + plotW * 0.28, pad.top, plotW * 0.36, plotH);
    } else if (labState.highlightZone === "plateau") {
      const yLine = toY(maxY);
      graphCtx.fillRect(pad.left + plotW * 0.55, yLine - 22, plotW * 0.45, 44);
      graphCtx.strokeRect(pad.left + plotW * 0.55, yLine - 22, plotW * 0.45, 44);
    }
    graphCtx.restore();
  }

  graphCtx.strokeStyle = "#e2e8f0";
  graphCtx.lineWidth = 1;
  graphCtx.fillStyle = "#64748b";
  graphCtx.font = "12px sans-serif";
  graphCtx.textAlign = "right";
  for (let y = 0; y <= maxY; y += 20) {
    const py = toY(y);
    graphCtx.beginPath();
    graphCtx.moveTo(pad.left, py);
    graphCtx.lineTo(W - pad.right, py);
    graphCtx.stroke();
    graphCtx.fillText(String(y), pad.left - 8, py + 4);
  }

  graphCtx.strokeStyle = "#334155";
  graphCtx.lineWidth = 2;
  graphCtx.beginPath();
  graphCtx.moveTo(pad.left, pad.top);
  graphCtx.lineTo(pad.left, H - pad.bottom);
  graphCtx.lineTo(W - pad.right, H - pad.bottom);
  graphCtx.stroke();

  graphCtx.fillStyle = "#1e293b";
  graphCtx.font = "bold 14px sans-serif";
  graphCtx.textAlign = "center";
  graphCtx.fillText("時間", pad.left + plotW / 2, H - 14);

  graphCtx.save();
  graphCtx.translate(18, pad.top + plotH / 2);
  graphCtx.rotate(-Math.PI / 2);
  graphCtx.fillText("生成物的產量", 0, 0);
  graphCtx.restore();

  function renderSeries(rec, color, dashed) {
    if (!rec || rec.points.length < 2) return;
    graphCtx.save();
    graphCtx.strokeStyle = color;
    graphCtx.lineWidth = 3;
    if (dashed) graphCtx.setLineDash([8, 6]);
    graphCtx.beginPath();
    rec.points.forEach((pt, idx) => {
      const px = toX(pt.t);
      const py = toY(pt.y);
      if (idx === 0) graphCtx.moveTo(px, py);
      else graphCtx.lineTo(px, py);
    });
    const lastPt = rec.points[rec.points.length - 1];
    if (lastPt.y >= rec.maxSub && lastPt.t < maxT) {
      graphCtx.lineTo(toX(maxT), toY(lastPt.y));
    }
    graphCtx.stroke();
    graphCtx.restore();
  }

  renderSeries(labState.controlRecord, "#334155", true);
  renderSeries(labState.inhibitedRecord, "#2563eb", false);
}

let labLastFrame = performance.now();
function tickLab(now) {
  const realDt = Math.min(0.032, (now - labLastFrame) / 1000);
  labLastFrame = now;
  if (labState.running && !labState.paused) {
    const subSteps = labState.speed * 2;
    const stepDt = (realDt * labState.speed) / subSteps;
    for (let s = 0; s < subSteps; s++) {
      if (labState.running) stepSimulation(stepDt);
    }
    drawSim();
    drawGraph();
  }
  requestAnimationFrame(tickLab);
}
requestAnimationFrame(tickLab);

document.querySelectorAll("#lab-type-selector .pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#lab-type-selector .pill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    labState.type = btn.dataset.type;

    labState.running = false;
    labState.paused = false;
    btnStart.disabled = false;
    btnStart.textContent = "開始實驗";
    btnPause.disabled = true;
    btnPause.textContent = "暫停";
    initParticles();
  });
});

sliderSub.addEventListener("input", () => {
  labState.substrateInit = Number(sliderSub.value);
  valSub.textContent = `${labState.substrateInit} 個`;
  if (!labState.running) initParticles();
});

btnStart.addEventListener("click", () => {
  initParticles();
  labState.running = true;
  labState.paused = false;
  btnStart.disabled = true;
  btnPause.disabled = false;
  btnPause.textContent = "暫停";
  elStatusBadge.textContent =
    labState.type === "none" ? "正在進行：沒有抑制劑（繪製虛線）" : "正在進行：有抑制劑（繪製實線）";
});

btnPause.addEventListener("click", () => {
  if (!labState.running) return;
  labState.paused = !labState.paused;
  btnPause.textContent = labState.paused ? "繼續" : "暫停";
});

document.getElementById("lab-reset-btn").addEventListener("click", () => {
  labState.running = false;
  labState.paused = false;
  btnStart.disabled = false;
  btnStart.textContent = "開始實驗";
  btnPause.disabled = true;
  btnPause.textContent = "暫停";
  initParticles();
});

btnSpeed.addEventListener("click", () => {
  labState.speed = labState.speed === 1 ? 2 : labState.speed === 2 ? 4 : 1;
  btnSpeed.textContent = `速度：${labState.speed}×`;
});

document.getElementById("lab-clear-ref-btn").addEventListener("click", () => {
  labState.controlRecord = null;
  labState.inhibitedRecord = null;
  labState.highlightZone = null;
  document.querySelectorAll(".btn-insight").forEach((b) => b.classList.remove("active"));
  elStatusBadge.textContent = "圖表紀錄已清除，可重新開始對照";
  drawGraph();
});

const insightTexts = {
  start:
    "【起步階段斜率】沒有抑制劑（虛線）時，全部酶的活性部位都空著，受質碰撞並成功結合的機會最高，每秒產出最多生成物，曲線最陡峭；加入抑制劑（實線）後，大部分活性部位被抑制劑佔據並擋住受質，反應速率大幅減慢，斜率明顯平緩得多。",
  middle:
    "【中段彎曲變慢】隨著反應進行，容器內剩餘的受質越來越少，受質剛好撞入酶活性部位的機會下降，所以不論有沒有抑制劑，生成速率都會逐漸放慢，曲線慢慢彎平。",
  plateau:
    "【最終水平高度相同】生成物的總產量只取決於「初始受質數量」。抑制劑只會暫時阻擋活性部位並令過程變慢，只要時間夠長，所有受質最終仍會被轉化為生成物，因此兩條線最後高度相同。",
};

document.querySelectorAll(".btn-insight").forEach((btn) => {
  btn.addEventListener("click", () => {
    const zone = btn.dataset.zone;
    if (labState.highlightZone === zone) {
      labState.highlightZone = null;
      btn.classList.remove("active");
    } else {
      labState.highlightZone = zone;
      document.querySelectorAll(".btn-insight").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("insight-box").textContent = insightTexts[zone];
    }
    drawGraph();
  });
});

initParticles();

// =========================================================================
// 分頁 3：隨堂小測驗與 Google Sheets 紀錄
// =========================================================================
const stuNoSelect = document.getElementById("stu-no");
for (let i = 1; i <= 40; i++) {
  const opt = document.createElement("option");
  opt.value = String(i);
  opt.textContent = String(i);
  stuNoSelect.appendChild(opt);
}

const quizForm = document.getElementById("quiz-form");
const submitBtn = document.getElementById("quiz-submit-btn");
const retryBtn = document.getElementById("quiz-retry-btn");
const resultBanner = document.getElementById("quiz-result-banner");

const answerKey = {
  q1: { type: "mc", correct: "B", explain: "正確答案是 B。抑制劑會減慢酶反應的生成速率。" },
  q2: { type: "mc", correct: "C", explain: "正確答案是 C。一種阻止受質進入活性部位，另一種與酶結合並改變活性部位的形狀。" },
  q3: { type: "blank", accepted: ["活性部位"], explain: "正確答案是「活性部位」。" },
  q4: { type: "mc", correct: "B", explain: "正確答案是 B。斜率代表反應速率，抑制劑令受質較難進入活性部位，因此起步較平緩。" },
  q5: { type: "blank", accepted: ["相同", "一樣", "一致"], explain: "正確答案是「相同」。只要初始受質數量一樣，最終生成物總產量相同。" },
  q6: { type: "mc", correct: "A", explain: "正確答案是 A。最終生成物的總產量由初始受質數量決定。" },
};

quizForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const stuClass = document.getElementById("stu-class").value;
  const stuNo = document.getElementById("stu-no").value;

  if (!stuClass || !stuNo) {
    alert("請先選擇班別及學號！");
    return;
  }

  const formData = new FormData(quizForm);
  const answers = {
    q1: formData.get("q1") || "",
    q2: formData.get("q2") || "",
    q3: (formData.get("q3") || "").trim(),
    q4: formData.get("q4") || "",
    q5: (formData.get("q5") || "").trim(),
    q6: formData.get("q6") || "",
  };

  const unanswered = Object.keys(answers).filter((k) => !answers[k]);
  if (unanswered.length > 0) {
    alert("尚有題目未作答，請完成全部 6 題後再提交！");
    return;
  }

  let score = 0;
  Object.keys(answerKey).forEach((qKey) => {
    const rule = answerKey[qKey];
    const userAns = answers[qKey];
    const isCorrect =
      rule.type === "mc"
        ? userAns === rule.correct
        : rule.accepted.includes(userAns.replace(/\s+/g, ""));

    if (isCorrect) score++;

    const fb = document.getElementById(`fb-${qKey}`);
    fb.className = `q-feedback ${isCorrect ? "correct" : "wrong"}`;
    fb.textContent = isCorrect ? `✓ 答對了！${rule.explain}` : `✕ 答錯了。${rule.explain}`;
  });

  submitBtn.disabled = true;
  submitBtn.textContent = "正在傳送紀錄...";

  const payload = {
    timestamp: new Date().toLocaleString("zh-HK", { hour12: false }),
    stuClass,
    stuNo,
    stuName: "",
    score: `${score} / 6`,
    q1: answers.q1,
    q2: answers.q2,
    q3: answers.q3,
    q4: answers.q4,
    q5: answers.q5,
    q6: answers.q6,
  };

  resultBanner.style.display = "block";

  if (!GOOGLE_SCRIPT_URL) {
    resultBanner.className = "result-banner warn";
    resultBanner.textContent = `你的得分：${score} / 6 分！（提示：老師尚未設定 Google Sheets 連結，本次僅作本地批改）`;
  } else {
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      resultBanner.className = "result-banner success";
      resultBanner.textContent = `提交成功！${stuClass}（${stuNo} 號），你的得分是 ${score} / 6 分，所有答案已紀錄至老師的 Google Sheet。`;
    } catch (err) {
      resultBanner.className = "result-banner warn";
      resultBanner.textContent = `你的得分：${score} / 6 分，但網絡傳送失敗，請截圖交給老師或稍後再試。`;
    }
  }

  submitBtn.textContent = "已提交";
  retryBtn.style.display = "inline-block";
});

retryBtn.addEventListener("click", () => {
  quizForm.reset();
  document.querySelectorAll(".q-feedback").forEach((fb) => {
    fb.className = "q-feedback";
    fb.textContent = "";
  });
  resultBanner.style.display = "none";
  submitBtn.disabled = false;
  submitBtn.textContent = "提交答案並紀錄";
  retryBtn.style.display = "none";
});
