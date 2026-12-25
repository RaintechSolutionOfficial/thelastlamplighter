// src/game/art/pixel.ts
var TAU = Math.PI * 2;
var INK = "#120b16";
var INK32 = 4279634706;
var dye = null;
var tint = (p) => p && dye?.[p] || p;
function P(c, d, fill, line = 0, w = 1.2) {
  const f = tint(fill), s = tint(line), path = new Path2D(d);
  if (f) {
    c.fillStyle = f;
    c.fill(path);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.lineJoin = c.lineCap = "round";
    c.stroke(path);
  }
}
function E(c, x, y, a, b, fill, line = 0, w = 1.2, turn = 0) {
  const f = tint(fill), s = tint(line);
  c.beginPath();
  c.ellipse(x, y, Math.max(0, a), Math.max(0, b), turn, 0, TAU);
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.stroke();
  }
}
function limb(c, x0, y0, x1, y1, w, col) {
  const d = `M${x0} ${y0}L${x1} ${y1}`;
  P(c, d, 0, INK, w + 1.9);
  P(c, d, 0, col, w);
}
function at(c, x, y, turn, draw, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  if (turn)
    c.rotate(turn);
  if (sx !== 1 || sy !== 1)
    c.scale(sx, sy);
  draw();
  c.restore();
}
function canvas(w, h = w) {
  const e = document.createElement("canvas");
  e.width = w;
  e.height = h;
  return e;
}
function context(e, options) {
  const c = e.getContext("2d", options);
  if (!c)
    throw new Error("This browser cannot draw a 2D canvas.");
  return c;
}
var big = null;
function pix(w, h, k, ox, oy, fn) {
  big ??= canvas(16);
  if (big.width < w * 4)
    big.width = w * 4;
  if (big.height < h * 4)
    big.height = h * 4;
  const c = context(big, { willReadFrequently: true });
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.clearRect(0, 0, w * 4, h * 4);
  c.setTransform(k * 4, 0, 0, k * 4, ox * 4, oy * 4);
  c.save();
  c.beginPath();
  c.rect(-ox / k, -oy / k, w / k, h / k);
  c.clip();
  fn(c);
  c.restore();
  const src = new Uint32Array(c.getImageData(0, 0, w * 4, h * 4).data.buffer);
  const out = canvas(w, h), d = context(out), im = d.createImageData(w, h), dst = new Uint32Array(im.data.buffer);
  const row = w * 4, cols = new Uint32Array(16), cnt = new Float64Array(16);
  for (let y = 0;y < h; y++)
    for (let x = 0;x < w; x++) {
      let n = 0, clear = 0;
      for (let j = 0;j < 4; j++)
        for (let i = 0;i < 4; i++) {
          const v = src[(y * 4 + j) * row + x * 4 + i];
          if (v >>> 24 < 150) {
            clear++;
            continue;
          }
          let q = 0;
          while (q < n && cols[q] !== v)
            q++;
          if (q === n) {
            cols[n] = v;
            cnt[n++] = 0;
          }
          cnt[q] = cnt[q] + (v === INK32 ? 1.35 : 1);
        }
      if (clear < 9) {
        let b = 0;
        for (let q = 1;q < n; q++)
          if (cnt[q] > cnt[b])
            b = q;
        dst[y * w + x] = cols[b] | 4278190080;
      }
    }
  d.putImageData(im, 0, 0);
  return out;
}

// src/game/art/heroArt.ts
var ANIMS = {
  idle: { frames: 6, fps: 5, loop: true },
  walk: { frames: 6, fps: 10, loop: true },
  run: { frames: 6, fps: 14, loop: true },
  attack: { frames: 4, fps: 18, loop: false },
  cast: { frames: 5, fps: 11, loop: false },
  hurt: { frames: 2, fps: 9, loop: false },
  death: { frames: 7, fps: 6, loop: false },
  victory: { frames: 6, fps: 8, loop: true }
};
var HERO_W = 64;
var HERO_H = 60;
var HERO_X = 32;
var HERO_Y = 52;
function poseAt(anim, frame) {
  const n = ANIMS[anim].frames, f = Math.max(0, Math.min(n - 1, frame)), u = f / n, s = Math.sin(u * TAU), c = Math.cos(u * TAU);
  const p = { bob: 0, turn: 0, sx: 1, sy: 1, a: [0, 0], b: [0, 0], arm: 0.5, wep: 0.12, off: 1.3, sway: 0, shut: false, lamp: true, slide: 0, shout: false };
  switch (anim) {
    case "idle":
      p.bob = f > 2 ? 0 : 1;
      p.arm += f > 2 ? 0.06 : 0;
      p.off += f > 2 ? -0.05 : 0.03;
      p.sway = f > 3 ? 1 : 0;
      break;
    case "walk":
      p.a = [s * 3.6, Math.max(0, c) * 2.4];
      p.b = [-s * 3.6, Math.max(0, -c) * 2.4];
      p.bob = -Math.abs(c) * 1.2;
      p.arm = 0.5 - s * 0.35;
      p.off = 1.25 + s * 0.16;
      p.sway = 1.5 + s;
      p.wep = 0.16 + s * 0.08;
      break;
    case "run":
      p.a = [s * 5.4, Math.max(0, c) * 4];
      p.b = [-s * 5.4, Math.max(0, -c) * 4];
      p.bob = -Math.abs(c) * 2.4;
      p.turn = 0.14;
      p.arm = 0.8 - s * 0.6;
      p.off = 1.4 + s * 0.22;
      p.sway = 4 + s;
      p.wep = 0.55;
      break;
    case "attack": {
      const k = f;
      p.arm = [2.7, 2.1, 0.95, 0.5][k] ?? 0.5;
      p.wep = [-0.9, 0.35, 1.75, 1.2][k] ?? 0;
      p.turn = [-0.12, 0.06, 0.17, 0.08][k] ?? 0;
      p.a = [[-1, 0, 3, 3][k] ?? 0, 0];
      p.b = [-2, 0];
      p.bob = [0, -1, 1, 1][k] ?? 0;
      p.sway = [0, 2, 4, 2][k] ?? 0;
      p.shout = k === 1 || k === 2;
      break;
    }
    case "cast": {
      const k = f;
      p.off = [1.4, 2.4, 2.9, 2.9, 1.6][k] ?? 1;
      p.arm = [0.9, 1.5, 2.2, 2.2, 1][k] ?? 1;
      p.wep = [0.1, -0.2, -0.4, -0.4, 0][k] ?? 0;
      p.bob = [1, -1, -2, -2, 0][k] ?? 0;
      p.shut = k < 2;
      p.shout = k > 1 && k < 4;
      p.sway = [0, 2, 3, 4, 1][k] ?? 0;
      break;
    }
    case "hurt":
      p.turn = f ? -0.12 : -0.24;
      p.arm = 1.2;
      p.off = 1.4;
      p.shut = true;
      p.a = [2, 0];
      p.b = [-3, 0];
      p.bob = f ? 0 : 1;
      p.sway = -2;
      break;
    case "death": {
      const k = f;
      p.shut = true;
      p.turn = [-0.22, 0.1, 0.2, 0.75, 1.45, 1.52, 1.52][k] ?? 1.5;
      p.bob = [0, 3, 5, 3, 0, 0, 0][k] ?? 0;
      p.sy = [1, 0.92, 0.86, 0.95, 1, 1, 1][k] ?? 1;
      p.slide = [0, 0, 0, -6, -13, -14, -14][k] ?? 0;
      p.arm = [1.6, 0.8, 0.3, 0.2, 0.2, 0.1, 0.1][k] ?? 0;
      p.wep = [0.6, 0.9, 1.4, 1.2, 0.2, 0.1, 0.1][k] ?? 0;
      p.off = [1.5, 0.7, 0.4, 0.6, 0.3, 0.2, 0.2][k] ?? 0;
      p.lamp = k < 5;
      p.shout = k === 0;
      break;
    }
    case "victory":
      p.off = 2.95;
      p.arm = 2.5 + s * 0.25;
      p.wep = -0.5 + s * 0.3;
      p.bob = -Math.max(0, s) * 4;
      p.a = [1, Math.max(0, s) * 1.5];
      p.b = [-1, Math.max(0, s) * 1.5];
      p.sway = 2 + c * 2;
      p.shout = true;
      break;
  }
  return p;
}
var cloth = (base, dark, light) => [base, dark, light];
var WOOD = "#9a6b42";
var WOODD = "#6b4529";
var BRASS = "#d9a23f";
var BRASSL = "#ffe08a";
var STEEL = "#b9c4cc";
var RED = cloth("#e04a44", "#97283a", "#ff7f66");
var LEAF = cloth("#6f9f43", "#3f6630", "#a3cf62");
var ahead = (m, k) => m.d === "e" ? m.hw * k : 0;
var LOOKS = {
  wren: {
    skin: "#f0b98c",
    blush: "#d98b6a",
    leg: 5,
    tw: 5.2,
    th: 8,
    hw: 6.4,
    hh: 6,
    coat: RED,
    sleeve: "#c23b40",
    legs: "#4b3a4c",
    boots: "#5c3a2c",
    hem: 3,
    flare: 2,
    arm: 6.5,
    cape: RED,
    capeLen: 9,
    body(c, m) {
      if (m.d !== "n") {
        P(c, `M-4 ${m.top + 4}H4`, 0, "#7a2433", 1);
        E(c, ahead(m, 0.2), m.top + 1.6, 1.7, 1.7, BRASSL, INK, 1);
      }
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.25);
      P(c, `M${x - 5} ${m.hy - 1}Q${x - 4} ${m.hy - 6} ${x + 1} ${m.hy - 5}Q${x + 5} ${m.hy - 5} ${x + 4.6} ${m.hy - 1}Q${x + 2} ${m.hy - 4} ${x - 0.5} ${m.hy - 2}Q${x - 3} ${m.hy - 3} ${x - 5} ${m.hy - 1}Z`, "#7a4a2a", 0);
    },
    hat(c, m) {
      const { hy, hw, hh } = m, r = hw + 2.2, t = hy - hh - 3;
      if (m.d === "n") {
        P(c, `M${-r} ${hy + 6}Q${-r - 1} ${t + 3} -2 ${t}Q1 ${t - 5} 6 ${t - 7}Q5 ${t - 2} 4 ${t + 1}Q${r + 1} ${t + 4} ${r} ${hy + 6}Q0 ${hy + 9} ${-r} ${hy + 6}Z`, RED[0], INK, 1.3);
        P(c, `M${-r + 1} ${hy + 5}Q${-r} ${t + 5} -2 ${t + 2}Q-4 ${hy} -3 ${hy + 6}Z`, RED[1]);
        P(c, `M1 ${t + 3}Q2 ${hy} 1 ${hy + 6}`, 0, RED[1], 1);
        return;
      }
      if (m.d === "s") {
        P(c, `M${-r} ${hy + 6}Q${-r - 1.5} ${t + 3} -2 ${t}Q1 ${t - 5} 7 ${t - 6}Q5 ${t - 2} 4 ${t + 1}Q${r + 1.5} ${t + 4} ${r} ${hy + 6}Q${hw} ${hy + 8} ${hw - 1.6} ${hy + 4}Q${hw + 0.4} ${hy - 3} 0 ${hy - 5.4}Q${-hw - 0.4} ${hy - 3} ${-hw + 1.6} ${hy + 4}Q${-hw} ${hy + 8} ${-r} ${hy + 6}Z`, RED[0], INK, 1.3);
        P(c, `M${-r + 1} ${hy + 5}Q${-r - 0.4} ${t + 5} -3 ${t + 2}Q${-hw - 1} ${hy - 4} ${-hw + 0.4} ${hy + 5}Z`, RED[1]);
        P(c, `M3 ${t + 2.4}Q${r - 1} ${t + 5} ${r - 1} ${hy}`, 0, RED[2], 1.1);
        return;
      }
      P(c, `M${-r + 1} ${hy + 6}Q${-r - 1} ${t + 5} -4 ${t + 1}Q-9 ${t - 1} -12 ${t + 1 - m.sway * 0.4}Q-8 ${t - 5} 0 ${t - 1}Q6 ${t + 1} 6 ${hy - 4}Q1 ${hy - 4} .6 ${hy + 1}Q.6 ${hy + 4} 2 ${hy + 7}Q-4 ${hy + 9} ${-r + 1} ${hy + 6}Z`, RED[0], INK, 1.3);
      P(c, `M${-r + 2} ${hy + 5}Q${-r + 0.4} ${t + 6} -4 ${t + 3}Q-6 ${hy} -4 ${hy + 6}Z`, RED[1]);
      P(c, `M-1 ${t + 1.4}Q4 ${t + 2} 4.600 ${hy - 5}`, 0, RED[2], 1.1);
    },
    weapon(c) {
      limb(c, 0, 4, 0, -9, 1.6, BRASS);
      E(c, 0, -11, 2.4, 2.4, "#ff8a3d", INK, 1.1);
      E(c, 0, -11.4, 1, 1.2, "#fff2b8");
      P(c, "M-1.8 -7.400H1.800", 0, BRASSL, 1.4);
    }
  },
  bram: {
    skin: "#d99a6c",
    blush: "#b8704c",
    leg: 5,
    tw: 9,
    th: 10.5,
    hw: 6.8,
    hh: 6,
    coat: cloth("#c98f35", "#85571f", "#efc05f"),
    sleeve: "#4f6b78",
    legs: "#3f4a5a",
    boots: "#2f2a35",
    hem: 2.5,
    flare: 0,
    arm: 8,
    body(c, m) {
      if (m.d === "n") {
        P(c, `M-7 ${m.top + 1}L6 ${m.top + 10}`, 0, "#e8d8b0", 2);
        return;
      }
      P(c, `M${ahead(m, 0.4)} ${m.top + 1}V${-m.leg}`, 0, "#85571f", 1.1);
      for (const y of [4, 7.5])
        E(c, ahead(m, 0.4) + 2, m.top + y, 0.8, 0.8, BRASSL);
      P(c, `M-8 ${m.top + 2}Q0 ${m.top + 9} 8 ${m.top + 9}`, 0, INK, 3.4);
      P(c, `M-8 ${m.top + 2}Q0 ${m.top + 9} 8 ${m.top + 9}`, 0, "#e8d8b0", 1.7);
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.3), y = m.hy;
      P(c, `M${x - 6.4} ${y}Q${x - 3} ${y + 2.6} ${x} ${y + 1.8}Q${x + 3} ${y + 2.6} ${x + (m.d === "e" ? 4.6 : 6.4)} ${y}Q${x + 7} ${y + 7} ${x + 1} ${y + 11}Q${x - 7} ${y + 8} ${x - 6.4} ${y}Z`, "#8a4a26", INK, 1.1);
      P(c, `M${x - 3} ${y + 5}L${x - 1.5} ${y + 8}M${x + 2.4} ${y + 5}L${x + 1.4} ${y + 8}`, 0, "#b8693a", 1);
      P(c, `M${x - 1.6} ${y + 3.9}H${x + 1.6}`, 0, INK, 1);
    },
    hat(c, m) {
      const { hy, hw, hh } = m, y = hy - hh + 2.6, b = m.d === "e" ? -3 : 0;
      P(c, `M${-hw - 3 + b} ${y + 3}Q${-hw} ${y} 0 ${y - 0.6}Q${hw} ${y} ${hw + 2.4} ${y + 1.6}Q${hw} ${y + 3} 0 ${y + 2.4}Q${-hw} ${y + 4} ${-hw - 3 + b} ${y + 3}Z`, "#efc05f", INK, 1.2);
      P(c, `M${-hw + 0.6} ${y + 0.6}Q${-hw + 1} ${y - 7} 0 ${y - 7.4}Q${hw - 1} ${y - 7} ${hw - 0.6} ${y + 0.4}Q0 ${y - 1.6} ${-hw + 0.6} ${y + 0.6}Z`, "#c98f35", INK, 1.2);
      P(c, `M${-hw + 1.6} ${y - 1}Q${-hw + 2} ${y - 6} -1 ${y - 6.4}Q-3 ${y - 4} -3 ${y - 1.2}Z`, "#85571f");
    },
    weapon(c) {
      limb(c, 0, 13, 0, -15, 1.8, WOOD);
      P(c, "M-2.600 -14Q-3.600 -23 0 -25Q3.600 -23 2.600 -14Z", "#b98a5c", INK, 1.2);
      P(c, "M0 -16V-23", 0, WOODD, 1);
    }
  },
  hollis: {
    skin: "#a86f47",
    blush: "#85502f",
    leg: 8,
    tw: 5,
    th: 9,
    hw: 5.6,
    hh: 5.8,
    coat: LEAF,
    sleeve: "#e0d3a8",
    legs: "#7a6a4a",
    boots: "#4a3a2a",
    hem: 1,
    flare: 3.6,
    arm: 7,
    behind(c, m) {
      const x = m.d === "e" ? -8 : 0, y = m.top + 3;
      if (m.d === "s")
        return;
      P(c, `M${x - 3.6} ${y - 4}H${x + 3.6}V${y + 5}H${x - 3.6}Z`, "#bfe8d8", INK, 1.2);
      P(c, `M${x - 3.8} ${y - 5}H${x + 3.8}`, 0, WOODD, 2.2);
      E(c, x - 1, y - 0.6, 1.2, 1.2, "#ffe08a");
      E(c, x + 1.4, y + 2.4, 1.2, 1.2, "#fff8c8");
    },
    body(c, m) {
      P(c, `M${-m.tw - 3.6} ${-m.leg - 1}L${-m.tw - 1.4} ${-m.leg + 2.6}L-2.600 ${-m.leg}L0 ${-m.leg + 3}L2.600 ${-m.leg}L${m.tw + 1.4} ${-m.leg + 2.6}L${m.tw + 3.6} ${-m.leg - 1}`, LEAF[0], INK, 1);
      P(c, `M0 ${m.top + 2}V${-m.leg}M-4 ${m.top + 5}L0 ${m.top + 7}L4 ${m.top + 5}`, 0, LEAF[1], 1);
      if (m.d === "s")
        P(c, `M-4 ${m.top}L4 ${m.top + 4}`, 0, WOODD, 1.3);
    },
    hairBack(c, m) {
      P(c, `M${-m.hw - 0.6} ${m.hy - 2}V${m.hy + 5}Q0 ${m.hy + 7.4} ${m.d === "e" ? 0 : m.hw + 0.6} ${m.hy + 5}V${m.hy - 2}Z`, "#2f2226", INK, 1.1);
    },
    hat(c, m) {
      const y = m.hy - m.hh + 2.4;
      P(c, `M-13 ${y + 2}Q0 ${y - 5.4} 13 ${y + 2}Q0 ${y + 5} -13 ${y + 2}Z`, "#ecc768", INK, 1.3);
      P(c, `M-12 ${y + 2}Q-6 ${y - 1} -4 ${y + 3}Q-9 ${y + 3} -12 ${y + 2}Z`, "#b98d3a");
      P(c, `M-5 ${y - 1}Q-4 ${y - 8.4} 0 ${y - 8.6}Q4 ${y - 8.4} 5 ${y - 1}Q0 ${y + 0.8} -5 ${y - 1}Z`, "#ecc768", INK, 1.2);
      P(c, `M-4.600 ${y - 1.9}Q0 ${y - 0.4} 4.600 ${y - 1.9}`, 0, "#b8452f", 2);
      E(c, 5, y - 3, 1.3, 1.3, "#d9ff8a", INK, 0.9);
    },
    weapon(c) {
      limb(c, 0, 9, 0, -9, 1.5, WOOD);
      E(c, 0, -14, 5, 5, "#cfe8c022", INK, 2.6);
      E(c, 0, -14, 5, 5, 0, "#e8dcb0", 1.3);
      P(c, "M-4 -12Q-2 -5 5 -4Q3 -9 4 -12", "#e8f4dc88", "#b8c8a8", 0.9);
      E(c, 1, -13, 1.2, 1.2, "#ffe08a");
    }
  },
  ines: {
    skin: "#f4c9a4",
    blush: "#e08f74",
    leg: 5.5,
    tw: 5.6,
    th: 9,
    hw: 6.2,
    hh: 6,
    coat: cloth("#7f52b8", "#4e2f7c", "#ab84e0"),
    sleeve: "#e8ddcc",
    legs: "#4e2f7c",
    boots: "#3a2a30",
    glove: "#6b4a38",
    hem: 4.6,
    flare: 3,
    arm: 6.6,
    body(c, m) {
      if (m.d === "n") {
        P(c, `M-5 ${m.top + 5}H5M0 ${m.top + 5}L-2.500 ${m.top + 10}M0 ${m.top + 5}L2.500 ${m.top + 10}`, 0, "#e2c9a0", 1.5);
        return;
      }
      const x = ahead(m, 0.22);
      P(c, `M${x - 3.6} ${m.top + 2}H${x + 3.6}L${x + 4.6} 0H${x - 4.6}Z`, "#e2c9a0", INK, 1);
      P(c, `M${x - 3} ${-3.4}L${x - 0.4} ${-1.6}M${x + 2} ${m.top + 5}V${m.top + 7}`, 0, "#7a5a3a", 1.4);
      for (const [i, k] of [["#ff7a4d", -5], ["#8fe0a0", 0], ["#6fc8f0", 5]]) {
        E(c, x + k * 0.9, m.top + 7.6, 1.5, 1.9, i, INK, 0.9);
      }
    },
    hairBack(c, m) {
      P(c, `M${-m.hw - 1.2} ${m.hy + 3}Q${-m.hw - 2} ${m.hy - 8} 0 ${m.hy - 8}Q${m.hw + 2} ${m.hy - 8} ${m.d === "e" ? 2 : m.hw + 1.2} ${m.hy + 3}Z`, "#d9622c", INK, 1.2);
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.4);
      P(c, `M${x + 1.6} ${m.hy + 3}L${x + 3.4} ${m.hy + 1.6}`, 0, "#5a4038", 1.1);
    },
    hat(c, m) {
      const y = m.hy - m.hh, b = m.d === "e" ? -3 : m.d === "s" ? 1 : 0;
      E(c, b, y - 3.4, 4.4, 4, "#d9622c", INK, 1.2);
      P(c, `M${b - 2.6} ${y - 2.4}Q${b - 2} ${y - 5.6} ${b + 1} ${y - 5.6}`, 0, "#ff9a5c", 1.1);
      P(c, `M${b - 7} ${y - 6}L${b + 6} ${y - 1.6}`, 0, INK, 2.6);
      P(c, `M${b - 7} ${y - 6}L${b + 6} ${y - 1.6}`, 0, BRASSL, 1.1);
      if (m.d === "n") {
        P(c, `M${-m.hw} ${m.hy + 3}Q${-m.hw - 1.6} ${y} 0 ${y - 0.6}Q${m.hw + 1.6} ${y} ${m.hw} ${m.hy + 3}Q0 ${m.hy + 5} ${-m.hw} ${m.hy + 3}Z`, "#d9622c");
        P(c, `M-3 ${m.hy + 2}Q-3 ${y + 3} 0 ${y + 1}M3 ${m.hy + 2}Q3 ${y + 3} 1 ${y + 1}`, 0, "#a3441c", 1);
        return;
      }
      P(c, `M${-m.hw - 0.4} ${m.hy + 0.6}Q${-m.hw - 1} ${y - 1} 0 ${y - 1.2}Q${m.hw + 1} ${y - 1} ${m.hw + 0.4} ${m.hy - 0.6}Q${m.hw - 1} ${m.hy - 3.6} 1 ${m.hy - 3}Q-3 ${m.hy - 3.4} ${-m.hw - 0.4} ${m.hy + 0.6}Z`, "#d9622c", INK, 1.1);
    },
    weapon(c) {
      P(c, "M-1.800 -1V-5H1.800V-1Q6 1 5 6Q4 9.400 0 9.400Q-4 9.400 -5 6Q-6 1 -1.800 -1Z", "#bfe0d8", INK, 1.2);
      P(c, "M-4.400 4Q0 2.400 4.400 4Q4.600 8.400 0 8.400Q-4.600 8.400 -4.400 4Z", "#ff7a4d");
      P(c, "M-1.400 -5.600H1.400", 0, "#b98a5c", 2.2);
      P(c, "M0 -7Q3 -9 1 -12", 0, "#ffab2e", 1.6);
    }
  },
  odile: {
    skin: "#8a5636",
    blush: "#6b3d24",
    leg: 7,
    tw: 5,
    th: 8.6,
    hw: 6,
    hh: 5.8,
    coat: cloth("#3f86b8", "#24527c", "#7cc4e8"),
    legs: "#2c3448",
    boots: "#7a4a2e",
    glove: "#c9742a",
    hem: 0.6,
    flare: 0.6,
    arm: 6.6,
    behind(c, m) {
      const x = m.d === "e" ? -7 : m.d === "s" ? 5 : 0, y = m.top;
      P(c, `M${x - 3} ${y + 8}V${y}H${x + 3}V${y + 8}Z`, "#c9742a", INK, 1.2);
      limb(c, x, y, x, y - 13, 1.2, "#d98a4a");
      for (const j of [2, 5, 8])
        P(c, `M${x - 2.6} ${y - j}H${x + 2.6}`, 0, "#ffb870", 1.2);
      E(c, x, y - 15, 2, 2, "#c9f6ff", INK, 1);
      if (m.sway > 2)
        P(c, `M${x + 1} ${y - 16}L${x + 5} ${y - 19}L${x + 4} ${y - 16.5}L${x + 8} ${y - 18}`, 0, "#fff", 1);
    },
    body(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.3);
      P(c, `M${x - 4.4} ${m.top + 1}L${x} ${m.top + 6}L${x + 4.4} ${m.top + 1}`, 0, "#e8f4f8", 1.7);
      P(c, `M${x} ${m.top + 6}V${-m.leg}`, 0, "#24527c", 1);
      P(c, `M-5 ${-m.leg - 1.6}H5`, 0, "#7a4a2e", 1.9);
    },
    hat(c, m) {
      const { hy, hw, hh } = m, y = hy - hh, f = m.d === "e" ? 1 : 0;
      P(c, `M${-hw - 1} ${hy + (m.d === "n" ? 4 : 0)}L${-hw - 3.6} ${y + 2}L${-hw} ${y + 1.6}L${-hw - 1} ${y - 4}L-2.400 ${y - 0.6}L0 ${y - 6.6}L2.400 ${y - 1}L${hw + 1} ${y - 4.4}L${hw} ${y + 1}L${hw + 3.4} ${y + 1.6}L${hw + 1 - f} ${hy + (m.d === "n" ? 4 : -1)}Q${hw - 1} ${m.d === "n" ? hy + 5 : hy - 4} 0 ${m.d === "n" ? hy + 5.6 : hy - 4}Q${-hw + 1} ${m.d === "n" ? hy + 5 : hy - 4} ${-hw - 1} ${hy + (m.d === "n" ? 4 : 0)}Z`, "#eaf2f4", INK, 1.2);
      P(c, `M${-hw} ${y + 3}L-3 ${y + 1.6}M-1 ${y + 1}L.5 ${y - 3}`, 0, "#a8bcc8", 1.1);
      P(c, `M${-hw - 0.6} ${y + 5}Q0 ${y + 3.6} ${hw + 0.6} ${y + 5}`, 0, INK, 3.2);
      P(c, `M${-hw - 0.6} ${y + 5}Q0 ${y + 3.6} ${hw + 0.6} ${y + 5}`, 0, "#7a4a2e", 1.4);
      if (m.d === "n")
        return;
      for (const x of m.d === "e" ? [3.6] : [-2.8, 2.8]) {
        E(c, x, y + 4.6, 2.3, 2.2, "#c9742a", INK, 1);
        E(c, x, y + 4.6, 1.2, 1.2, "#c9f6ff");
      }
    },
    weapon(c) {
      limb(c, 0, 5, 0, -7, 1.4, "#c9742a");
      P(c, "M-3.400 -16H3.400V-7Q0 -5.400 -3.400 -7Z", "#2f5a72", INK, 1.2);
      P(c, "M-3.800 -16.600H3.800", 0, "#c9742a", 2);
      P(c, "M1.200 -14.400L-1.600 -11.400H1L-1 -8.400", 0, "#fff2a0", 1.2);
    }
  },
  posy: {
    skin: "#f7cfae",
    blush: "#f08f86",
    leg: 4,
    tw: 8,
    th: 9.5,
    hw: 7,
    hh: 6.2,
    coat: cloth("#e07f9f", "#a34c70", "#ffb3c8"),
    legs: "#a34c70",
    boots: "#6b3a4a",
    hem: 3.4,
    flare: 2.6,
    arm: 6,
    body(c, m) {
      if (m.d === "n") {
        P(c, `M-7 ${m.top + 5}H7`, 0, "#fff6ea", 1.6);
        P(c, `M0 ${m.top + 5}Q-6 ${m.top + 2} -5 ${m.top + 7}ZM0 ${m.top + 5}Q6 ${m.top + 2} 5 ${m.top + 7}Z`, "#fff6ea", INK, 0.9);
        return;
      }
      const x = ahead(m, 0.22);
      P(c, `M${x - 4} ${m.top + 1.6}H${x + 4}L${x + 6} -1.400Q${x} .6 ${x - 6} -1.400Z`, "#fff6ea", INK, 1);
      P(c, `M${x - 3} -5H${x + 3}V-2.600H${x - 3}Z`, 0, "#d8c4b4", 1);
      P(c, `M${x - 3.6} ${m.top + 5}H${x + 3.6}`, 0, "#d8c4b4", 1);
    },
    hairBack(c, m) {
      P(c, `M${-m.hw - 0.6} ${m.hy}V${m.hy + 5}Q0 ${m.hy + 7} ${m.d === "e" ? 0 : m.hw + 0.6} ${m.hy + 5}V${m.hy}Z`, "#8a5a34", INK, 1.1);
    },
    face(c, m) {
      if (m.d === "n")
        return;
      for (const s of m.d === "e" ? [1] : [-1, 1])
        E(c, s * m.hw * 0.62, m.hy + 2.6, 1.5, 1, "#f08f86");
    },
    hat(c, m) {
      const { hy, hw, hh } = m, y = hy - hh;
      if (m.d === "e")
        P(c, `M${-hw - 2} ${hy + 4}Q${-hw - 4} ${y - 3} 0 ${y - 3}Q${hw + 1} ${y - 2} ${hw + 2.6} ${hy - 4}Q2 ${hy - 5} 1 ${hy + 1}Q0 ${hy + 5} ${-hw - 2} ${hy + 4}Z`, "#fff6ea", INK, 1.3);
      else
        P(c, `M${-hw - 2} ${hy + 4}Q${-hw - 4} ${y - 3.6} 0 ${y - 3.6}Q${hw + 4} ${y - 3.6} ${hw + 2} ${hy + 4}${m.d === "n" ? `Q0 ${hy + 7}` : `Q${hw + 0.6} ${hy - 5} 0 ${hy - 5}Q${-hw - 0.6} ${hy - 5}`} ${-hw - 2} ${hy + 4}Z`, "#fff6ea", INK, 1.3);
      P(c, `M${-hw - 1} ${hy + 1}Q${-hw - 1.4} ${y} -3 ${y - 1.4}`, 0, "#d8c4b4", 1.4);
      for (const [x, q, k] of [[-5, -0.6, "#ff6a7a"], [-1, -2.6, "#ffd25c"], [3.6, -1.9, "#8fb8ff"], [7, 1, "#ff6a7a"]]) {
        E(c, x, y + q, 2, 2, k, INK, 0.9);
        E(c, x, y + q, 0.7, 0.7, "#fff8dc");
      }
      if (m.d === "s")
        P(c, `M-2.500 ${hy + 7}L0 ${hy + 8.4}L2.500 ${hy + 7}`, 0, "#ff6a7a", 1.7);
    },
    weapon(c) {
      limb(c, 0, 5, 0, -11, 1.5, STEEL);
      P(c, "M-4.600 -14.600H4.600Q4.600 -9 0 -9Q-4.600 -9 -4.600 -14.600Z", STEEL, INK, 1.2);
      P(c, "M-3 -13.400H3", 0, "#ffb45c", 1.6);
    }
  },
  fenn: {
    skin: "#e0b896",
    blush: "#c08a70",
    leg: 4,
    tw: 6,
    th: 9,
    hw: 5.6,
    hh: 5.4,
    coat: cloth("#7f8d9a", "#525e6c", "#b0bdc8"),
    legs: "#3f4854",
    boots: "#3a3036",
    hem: 4,
    flare: 2.4,
    arm: 6.6,
    bend: 0.16,
    body(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.3);
      P(c, `M${-m.tw} ${m.top + 8}H${m.tw}`, 0, "#7a5a3a", 1.9);
      E(c, x, m.top + 8, 1.3, 1.3, BRASSL);
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.4), y = m.hy;
      P(c, `M${x - 5} ${y + 0.6}Q${x - 2} ${y + 3} ${x} ${y + 2.2}Q${x + 2} ${y + 3} ${x + (m.d === "e" ? 3 : 5)} ${y + 0.6}Q${x + 5} ${y + 9} ${x + 1} ${y + 15 + m.sway * 0.3}Q${x - 5} ${y + 9} ${x - 5} ${y + 0.6}Z`, "#f4f1e6", INK, 1.1);
      P(c, `M${x - 2.6} ${y + 5}Q${x - 2} ${y + 9} ${x} ${y + 12}M${x + 2} ${y + 5}Q${x + 2} ${y + 8} ${x + 1} ${y + 10}`, 0, "#c4c8c4", 1);
      P(c, `M${x - 3.6} ${y - 1.7}L${x - 1.2} ${y - 1.2}M${x + 1.2} ${y - 1.2}L${x + 3.6} ${y - 1.7}`, 0, "#f4f1e6", 1.4);
    },
    hat(c, m) {
      const y = m.hy - m.hh + 2.4, s = m.d === "e" ? -1 : 1, q = m.sway * 0.5;
      P(c, `M-10 ${y + 2.4}Q0 ${y - 2} 10 ${y + 1.6}Q0 ${y + 4.6} -10 ${y + 2.4}Z`, "#525e6c", INK, 1.2);
      P(c, `M-5.600 ${y}Q-4 ${y - 9} ${s * 1} ${y - 15}Q${s * 5} ${y - 19} ${s * 10} ${y - 17 + q}Q${s * 6} ${y - 14} ${s * 4.6} ${y - 10}Q5.600 ${y - 5} 5.600 ${y}Q0 ${y + 1.6} -5.600 ${y}Z`, "#6b7884", INK, 1.3);
      P(c, `M-4.600 ${y - 0.6}Q-3 ${y - 8} 0 ${y - 13}Q-1 ${y - 5} -1.600 ${y}Z`, "#525e6c");
      P(c, `M-5.200 ${y - 1.5}Q0 ${y} 5.200 ${y - 1.5}`, 0, "#c9a45c", 1.7);
      P(c, `M1 ${y - 7}L4 ${y - 6}`, 0, "#8d9aa6", 1.2);
    },
    weapon(c) {
      limb(c, 0, 5, 0, -5, 1.6, WOOD);
      P(c, "M-.8 -5Q-2 -15 -10 -16Q-3 -20 3 -14Q6 -10 1.400 -4.600Z", "#dfe8ea", INK, 1.2);
      P(c, "M-7 -16.600Q0 -17 2.600 -11", 0, "#fff", 1);
    }
  },
  tock: {
    skin: "#c98d63",
    blush: "#a3664a",
    leg: 7.6,
    tw: 5.2,
    th: 9.6,
    hw: 5.6,
    hh: 5.8,
    coat: cloth("#2f8a7c", "#1a5550", "#62c0aa"),
    legs: "#3a3148",
    boots: "#241c28",
    glove: "#f4efe0",
    hem: 0,
    flare: 0,
    arm: 7,
    behind(c, m) {
      const y = -m.leg - 2;
      if (m.d === "s")
        return;
      const x = m.d === "e" ? -3 : 0;
      P(c, `M${x - 4.4} ${y}L${x - 5 - m.sway * 0.4} ${y + 7}L${x - 1} ${y + 5}L${x} ${y + 1}L${x + (m.d === "e" ? 0 : 1)} ${y + 5}L${x + (m.d === "e" ? 1 : 5)} ${y + 7}L${x + (m.d === "e" ? 2 : 4.4)} ${y}Z`, "#1a5550", INK, 1.1);
    },
    body(c, m) {
      if (m.d === "n") {
        P(c, `M0 ${m.top + 1}V${-m.leg}`, 0, "#1a5550", 1.1);
        return;
      }
      const x = ahead(m, 0.3);
      P(c, `M${x - 3} ${m.top}L${x} ${m.top + 6.6}L${x + 3} ${m.top}Z`, "#f4efe0", INK, 0.9);
      P(c, `M${x - 2} ${m.top + 1.4}L${x + 2} ${m.top + 3.4}M${x + 2} ${m.top + 1.4}L${x - 2} ${m.top + 3.4}`, 0, "#c23b40", 1.4);
      P(c, `M${x - 1} ${m.top + 8}Q${x + 2} ${m.top + 10} ${x + 4.6} ${m.top + 7}`, 0, BRASSL, 1);
      for (const s of m.d === "e" ? [-1] : [-1, 1]) {
        E(c, s * (m.tw + 0.6), m.top + 1.4, 2.6, 2.4, BRASS, INK, 1);
        E(c, s * (m.tw + 0.6), m.top + 1.4, 0.9, 0.9, "#7a5320");
      }
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.3), y = m.hy;
      P(c, `M${x} ${y + 2.4}Q${x - 2} ${y + 1.6} ${x - 4.4} ${y + 3.6}Q${x - 2} ${y + 4.4} ${x} ${y + 3.2}Q${x + 2} ${y + 4.4} ${x + 4.4} ${y + 3.6}Q${x + 2} ${y + 1.6} ${x} ${y + 2.4}Z`, "#3a2a26");
      const g = m.d === "e" ? 3 : 2.5;
      E(c, g, y + 0.3, 2.1, 2.3, "#dff6ff55", BRASSL, 1);
    },
    hairBack(c, m) {
      P(c, `M${-m.hw - 0.4} ${m.hy - 2}V${m.hy + 2.6}Q0 ${m.hy + 5} ${m.d === "e" ? -1 : m.hw + 0.4} ${m.hy + 2.6}V${m.hy - 2}Z`, "#3a2a26", INK, 1);
    },
    hat(c, m) {
      const y = m.hy - m.hh + 1.8;
      P(c, `M-9 ${y + 1.4}Q0 ${y - 1.4} 9 ${y + 1}Q0 ${y + 3.6} -9 ${y + 1.4}Z`, "#33283e", INK, 1.2);
      P(c, `M-5.400 ${y}L-6.400 ${y - 13}Q0 ${y - 15.4} 6.400 ${y - 13}L5.400 ${y}Q0 ${y + 1.4} -5.400 ${y}Z`, "#4a3a58", INK, 1.3);
      P(c, `M-4.600 ${y - 0.6}L-5.400 ${y - 12}H-2.600V${y - 0.2}Z`, "#33283e");
      P(c, `M-5.300 ${y - 1.7}Q0 ${y - 0.3} 5.300 ${y - 1.7}`, 0, "#c23b40", 1.9);
      if (m.d === "n")
        return;
      const x = m.d === "e" ? 2 : 0;
      E(c, x, y - 7.2, 3.9, 3.9, BRASS, INK, 1.1);
      E(c, x, y - 7.2, 2.7, 2.7, "#fff8e0");
      P(c, `M${x} ${y - 9}V${y - 7.2}H${x + 1.6}`, 0, INK, 1);
    },
    weapon(c) {
      limb(c, 0, 12, 0, -10, 1.5, "#4a4058");
      P(c, "M0 -21L3.600 -12.400L0 -9.600L-3.600 -12.400Z", "#5c5270", INK, 1.2);
      P(c, "M0 -19V-11", 0, "#a89cc8", 1);
      E(c, 0, -7.4, 2.2, 2.2, BRASS, INK, 1);
    }
  },
  sable: {
    skin: "#6b4128",
    blush: "#4f2c1a",
    leg: 7,
    tw: 5.4,
    th: 9.4,
    hw: 5.8,
    hh: 5.8,
    coat: cloth("#3c4488", "#23285a", "#6f7ad0"),
    legs: "#c9b48a",
    boots: "#33222a",
    hem: 4,
    flare: 2.6,
    arm: 6.8,
    body(c, m) {
      const g = "#e8bb4a";
      if (m.d === "n") {
        P(c, `M0 ${m.top + 6}V-3M-4 ${-m.leg - 2}H4`, 0, g, 1.1);
        return;
      }
      const x = ahead(m, 0.35);
      P(c, `M${x - 1.8} ${m.top}L${x - 2.4} -3.400M${x + 1.8} ${m.top}L${x + 2.4} -3.400`, 0, g, 1.2);
      P(c, `M${x - 1} ${m.top + 1}H${x + 1}V-4H${x - 1}Z`, "#f0e4cc");
      for (const y of [3, 6])
        for (const s of [-1, 1])
          E(c, x + s * 3.6, m.top + y, 0.7, 0.7, BRASSL);
      P(c, `M-6 ${-m.leg - 1.2}H6`, 0, "#7a2f3a", 2);
    },
    hairBack(c, m) {
      const y = m.hy;
      P(c, `M${-m.hw - 1} ${y - 3}Q${-m.hw - 3} ${y + 4} ${-m.hw - 0.4} ${y + 9 + m.sway * 0.2}L${-m.hw + 2} ${y + 8}V${y}Z`, "#251a20", INK, 1.1);
      if (m.d !== "e")
        P(c, `M${m.hw + 1} ${y - 3}Q${m.hw + 3} ${y + 4} ${m.hw + 0.4} ${y + 9}L${m.hw - 2} ${y + 8}V${y}Z`, "#251a20", INK, 1.1);
      for (const s of m.d === "e" ? [-1] : [-1, 1])
        E(c, s * (m.hw + 0.2), y + 8.6, 1, 1, BRASSL);
      if (m.d === "n")
        P(c, `M${-m.hw} ${y}Q0 ${y + 13} ${m.hw} ${y}Z`, "#251a20", INK, 1.1);
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.3);
      P(c, `M${x - 5.4} ${m.hy + 1.9}Q${x} ${m.hy + 3} ${x + (m.d === "e" ? 3.6 : 5.4)} ${m.hy + 1.9}Q${x + 4} ${m.hy + 6} ${x} ${m.hy + 7.6}Q${x - 4} ${m.hy + 6} ${x - 5.4} ${m.hy + 1.9}Z`, "#b8303c", INK, 1);
      P(c, `M${x - 2} ${m.hy + 4}L${x} ${m.hy + 5.6}`, 0, "#7a1f2c", 1);
    },
    hat(c, m) {
      const y = m.hy - m.hh + 1.8;
      P(c, `M-2 ${y - 5}Q-11 ${y - 6} -13 ${y - 14 - m.sway * 0.3}Q-5 ${y - 15} -.6 ${y - 7}Z`, "#e04a44", INK, 1.1);
      P(c, `M-10 ${y - 9}Q-6 ${y - 7} -3 ${y - 4}`, 0, "#ff9a86", 1);
      P(c, `M-11.500 ${y - 3.6}Q-6 ${y - 6} 0 ${y - 7.5}Q6 ${y - 6} 11.500 ${y - 3.6}Q8 ${y + 1.6} 0 ${y + 2.6}Q-8 ${y + 1.6} -11.500 ${y - 3.6}Z`, "#23285a", INK, 1.3);
      P(c, `M-10.400 ${y - 3}Q-5 ${y + 0.6} 0 ${y + 0.9}Q5 ${y + 0.6} 10.400 ${y - 3}`, 0, "#e8bb4a", 1.3);
      P(c, `M-5 ${y - 3}Q0 ${y - 5.4} 5 ${y - 3}`, 0, "#3c4488", 1.5);
    },
    weapon(c) {
      P(c, "M-1.600 3L-1 -3H2V3Z", "#7a4a2e", INK, 1.1);
      limb(c, 0.5, -3, 0.5, -10, 1.9, STEEL);
      P(c, "M-1.400 -10.600H2.400", 0, BRASSL, 1.7);
      P(c, "M-1.600 -3.600L-3.600 -5.600", 0, BRASS, 1.5);
    }
  },
  alder: {
    skin: "#dfe6d6",
    blush: "#b8c4ae",
    leg: 6,
    tw: 6,
    th: 10,
    hw: 6.2,
    hh: 7,
    coat: cloth("#c9d2c0", "#8a9a90", "#f2f6ea"),
    sleeve: "#7a6248",
    legs: "#8a9a90",
    boots: "#8a9a90",
    glove: "#7a6248",
    hem: 4,
    flare: 1.5,
    stand: "none",
    arm: 8,
    eyes: "#9ff0b0",
    behind(c, m) {
      const y = m.hy - m.hh + 2;
      for (const s of [-1, 1]) {
        const d = `M${s * 3} ${y}Q${s * 5} ${y - 7} ${s * 10} ${y - 9}M${s * 5} ${y - 5}Q${s * 4} ${y - 10} ${s * 6} ${y - 14}M${s * 8} ${y - 8}L${s * 13} ${y - 13}`;
        P(c, d, 0, INK, 3.4);
        P(c, d, 0, "#8a6a48", 1.5);
        for (const [x, q] of [[10, -9.5], [6, -14.5], [13, -13.5]])
          E(c, s * x, y + q, 1.9, 1.2, "#8fc46a", INK, 0.9, s * -0.5);
      }
    },
    body(c, m) {
      const x = ahead(m, 0.2);
      P(c, `M${x - 3} ${m.top + 2}Q${x} ${m.top + 5} ${x - 1} ${m.top + 10}M${x + 3} ${m.top + 3}Q${x + 2} ${m.top + 6} ${x + 3} ${m.top + 9}`, 0, "#8a9a90", 1);
      if (m.d !== "n") {
        E(c, x, m.top + 5.5, 2.4, 2.9, "#3f5a48", INK, 1);
        E(c, x, m.top + 5.5, 1.2, 1.7, "#bfffb8");
      }
      P(c, `M-7 ${m.top + 1.5}Q0 ${m.top + 4} 7 ${m.top + 1.5}`, 0, "#6f9f43", 2.2);
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.3);
      P(c, `M${x} ${m.hy - 6}L${x + 1} ${m.hy - 3}`, 0, "#8a9a90", 1);
      E(c, x, m.hy + 4, 1.3, 1.5, INK);
    },
    weapon(c) {
      P(c, "M0 8Q2 0 0 -7Q-2 -11 1 -15", 0, INK, 3.9);
      P(c, "M0 8Q2 0 0 -7Q-2 -11 1 -15", 0, "#8a6a48", 2);
      P(c, "M0 -7Q5 -8 6 -12M.6 -15Q-4 -15 -5 -18", 0, "#8a6a48", 1.5);
      E(c, 6, -13, 2, 1.4, "#8fc46a", INK, 0.9);
      E(c, -5, -19, 2, 1.4, "#8fc46a", INK, 0.9);
      E(c, 1.4, -17, 2, 2.2, "#d9ff9a", INK, 1);
    }
  },
  morrow: {
    skin: "#ece2cf",
    blush: "#c9b89c",
    leg: 7,
    tw: 7,
    th: 10,
    hw: 5.8,
    hh: 6,
    coat: cloth("#3a2030", "#22121e", "#6b3348"),
    sleeve: "#22121e",
    legs: "#22121e",
    boots: "#5c1f2c",
    glove: "#ece2cf",
    hem: 3.4,
    flare: 1.5,
    arm: 7.5,
    cape: cloth("#a3203a", "#661226", "#d8465a"),
    capeLen: 13,
    eyes: "#ff3d4a",
    body(c, m) {
      if (m.d !== "n") {
        const x = ahead(m, 0.25);
        for (const y of [2, 4.6, 7.2])
          P(c, `M${x - 4 + y * 0.2} ${m.top + y}Q${x} ${m.top + y + 1.8} ${x + 4 - y * 0.2} ${m.top + y}`, 0, "#d8cbb2", 1.2);
        P(c, `M-6 ${-m.leg - 0.6}H6`, 0, "#a3203a", 1.9);
      }
      for (const s of m.d === "e" ? [-1] : [-1, 1]) {
        P(c, `M${s * 3} ${m.top + 2.4}Q${s * 6} ${m.top - 3} ${s * 10} ${m.top + 2.6}Z`, "#7f8c98", INK, 1.2);
        P(c, `M${s * 6} ${m.top - 0.8}L${s * 8.6} ${m.top - 6}L${s * 8.8} ${m.top + 1}Z`, "#d8cbb2", INK, 1);
      }
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.35), y = m.hy;
      P(c, `M${x - 4.8} ${y - 3}Q${x} ${y - 5} ${x + 4.8} ${y - 3}L${x + 4} ${y + 2.5}L${x + 2} ${y + 3}L${x + 1.8} ${y + 6}H${x - 1.8}L${x - 2} ${y + 3}L${x - 4} ${y + 2.5}Z`, "#ece2cf", INK, 1);
      for (const s of m.d === "e" ? [0.7] : [-1, 1]) {
        E(c, x + s * 2.2, y + 0.2, 1.7, 1.9, INK);
        E(c, x + s * 2.2, y + 0.4, 0.9, 1, "#ff3d4a");
      }
      P(c, `M${x - 0.9} ${y + 4}V${y + 6}M${x + 0.9} ${y + 4}V${y + 6}`, 0, INK, 0.8);
    },
    hat(c, m) {
      const { hy, hw, hh } = m, r = hw + 2.2, t = hy - hh - 2;
      if (m.d === "n") {
        P(c, `M${-r} ${hy + 6}Q${-r - 1} ${t + 2} 0 ${t - 4}Q${r + 1} ${t + 2} ${r} ${hy + 6}Q0 ${hy + 9} ${-r} ${hy + 6}Z`, "#3a2030", INK, 1.3);
        P(c, `M0 ${t - 2}V${hy + 6}`, 0, "#22121e", 1.2);
        return;
      }
      if (m.d === "s") {
        P(c, `M${-r} ${hy + 6}Q${-r - 1.5} ${t + 2} 0 ${t - 5}Q${r + 1.5} ${t + 2} ${r} ${hy + 6}Q${hw} ${hy + 7} ${hw - 1} ${hy + 3}Q${hw} ${hy - 4} 0 ${hy - 6}Q${-hw} ${hy - 4} ${-hw + 1} ${hy + 3}Q${-hw} ${hy + 7} ${-r} ${hy + 6}Z`, "#3a2030", INK, 1.3);
        P(c, `M2 ${t - 1}Q${r - 0.6} ${t + 4} ${r - 1} ${hy + 1}`, 0, "#6b3348", 1.2);
        return;
      }
      P(c, `M${-r + 1} ${hy + 6}Q${-r - 1} ${t + 3} -2 ${t - 1}Q4 ${t - 4} 8 ${hy - 5}Q3 ${hy - 6} 1.200 ${hy - 1}Q.8 ${hy + 4} 1 ${hy + 7}Q-4 ${hy + 8} ${-r + 1} ${hy + 6}Z`, "#3a2030", INK, 1.3);
      P(c, `M0 ${t}Q4 ${t} 6 ${hy - 6}`, 0, "#6b3348", 1.2);
    },
    weapon(c) {
      limb(c, 0, 14, 0, -17, 1.7, "#5c4a42");
      P(c, "M-1.500 -16Q8 -21 16 -10Q8 -15 -1 -11.600Z", "#d8e0e4", INK, 1.3);
      P(c, "M1 -15Q8 -18 13 -13", 0, "#fff", 1);
      P(c, "M4 -13.400Q8 -14 11 -12", 0, "#e04a5c", 1.3);
      E(c, 0, -14, 1.9, 1.9, "#a3203a", INK, 1);
    }
  },
  corin: {
    skin: "#e8c8ae",
    blush: "#c79a84",
    leg: 8.6,
    tw: 5.6,
    th: 10.5,
    hw: 5.6,
    hh: 6,
    coat: cloth("#4a3568", "#2c1d42", "#7d62a8"),
    legs: "#2c1d42",
    boots: "#1f1628",
    glove: "#f1e6d6",
    hem: 6,
    flare: 2.4,
    arm: 7.6,
    cape: cloth("#2c1d42", "#1c1230", "#4a3568"),
    capeLen: 14,
    lantern: cloth("#e8bb4a", "#8a6424", "#fff2b8"),
    body(c, m) {
      const g = "#e0b04a";
      if (m.d === "n")
        return;
      const x = ahead(m, 0.3);
      P(c, `M${x} ${m.top + 1}V-3`, 0, g, 1.2);
      for (const y of [3, 6, 9])
        P(c, `M${x - 2.2} ${m.top + y}H${x + 2.2}`, 0, g, 1);
      P(c, `M-5.500 ${m.top + 1}Q0 ${m.top + 4.5} 5.500 ${m.top + 1}Q0 ${m.top - 2} -5.500 ${m.top + 1}Z`, "#c9a45c", INK, 1.1);
    },
    behind(c, m) {
      if (m.d === "s")
        return;
      const x = m.d === "e" ? -7 : 0, y = m.top + 3;
      P(c, `M${x - 5} ${y + 5}Q${x - 1.5} ${y + 1} ${x - 0.8} ${y - 6}H${x + 0.8}Q${x + 1.5} ${y + 1} ${x + 5} ${y + 5}Q${x} ${y + 7} ${x - 5} ${y + 5}Z`, "#c9a45c", INK, 1.2);
    },
    hairBack(c, m) {
      const y = m.hy;
      P(c, `M${-m.hw - 1} ${y - 3}Q${-m.hw - 2.5} ${y + 5} ${-m.hw} ${y + 10}Q0 ${y + (m.d === "n" ? 13 : 8)} ${m.d === "e" ? 0 : m.hw} ${y + 10}Q${m.d === "e" ? 1 : m.hw + 2.5} ${y + 5} ${m.hw + (m.d === "e" ? -2 : 1)} ${y - 3}Z`, "#d8d4dc", INK, 1.1);
    },
    face(c, m) {
      if (m.d === "n")
        return;
      const x = ahead(m, 0.4);
      P(c, `M${x - 3.9} ${m.hy + 2.4}L${x - 2.5} ${m.hy + 3.4}M${x + 2.5} ${m.hy + 3.4}L${x + (m.d === "e" ? 2.6 : 3.9)} ${m.hy + 2.4}`, 0, "#c79a84", 0.9);
      P(c, `M${x - 1.5} ${m.hy + 4.2}H${x + 1.5}`, 0, "#8a5a50", 1);
    },
    hat(c, m) {
      const { hy, hw, hh } = m, y = hy - hh;
      if (m.d === "n") {
        P(c, `M${-hw - 1} ${hy + 5}Q${-hw - 1.5} ${y - 1.6} 0 ${y - 1.9}Q${hw + 1.5} ${y - 1.6} ${hw + 1} ${hy + 5}Q0 ${hy + 9} ${-hw - 1} ${hy + 5}Z`, "#d8d4dc", INK, 1.1);
        P(c, `M-2 ${y + 1}Q-3 ${hy} -2 ${hy + 7}M2.500 ${y + 1}Q3 ${hy} 2 ${hy + 7}`, 0, "#a49cb0", 1);
        return;
      }
      P(c, `M${-hw - 0.8} ${hy + 2}Q${-hw - 1.5} ${y - 1.9} 0 ${y - 2}Q${hw + 1.5} ${y - 1.9} ${hw + 0.8} ${hy + (m.d === "e" ? -2 : 2)}Q${hw} ${hy - 3} 1.500 ${hy - 4.4}Q-3 ${hy - 3.4} ${-hw - 0.8} ${hy + 2}Z`, "#d8d4dc", INK, 1.1);
      P(c, `M-3 ${y + 1.6}Q-4.500 ${y + 3} ${-hw + 0.4} ${hy - 1}`, 0, "#a49cb0", 1);
      P(c, `M${-hw - 0.4} ${y + 2.4}Q0 ${y + 0.6} ${hw + 0.4} ${y + 2.4}`, 0, "#e0b04a", 1.3);
    },
    weapon(c) {
      limb(c, 0, 13, 0, -16, 1.5, "#3a3148");
      P(c, "M0 -16Q0 -20 4 -20", 0, INK, 3.2);
      P(c, "M0 -16Q0 -20 4 -20", 0, "#c9a45c", 1.5);
      P(c, "M1.800 -12.500Q3.500 -15 3.700 -18.500H4.600Q4.800 -15 6.500 -12.500Q4 -11.500 1.800 -12.500Z", "#c9a45c", INK, 1);
    }
  }
};
function lantern(c, tone, on) {
  P(c, "M0 0V2", 0, INK, 2);
  P(c, "M-2.600 3.400H2.600V9H-2.600Z", on ? "#ffe9a8" : "#4a5a60", INK, 1.2);
  if (on)
    E(c, 0, 6.4, 1.1, 1.7, "#ffffff");
  P(c, "M-3 3.200L0 .8L3 3.200Z", tone[0], INK, 1);
  P(c, "M-3 9.400H3", 0, tone[1], 1.4);
}
function held(p, d, anim) {
  if (d === "e" && (anim === "idle" || anim === "walk" || anim === "run")) {
    p.arm = -0.95 + (p.arm - 0.5) * 0.6;
    p.wep = anim === "run" ? -0.75 : -0.42;
    p.off += 0.1;
  }
  return p;
}
function drawHero(c, id, d, anim = "idle", frame = 0, armed = true) {
  const L = LOOKS[id], p = held(poseAt(anim, frame), d, anim), float = L.stand === "none" ? 3 + Math.sin(frame / ANIMS[anim].frames * TAU) * 1.5 : 0;
  c.save();
  c.translate(p.slide, 0);
  if (anim === "death" && d !== "e") {
    c.rotate(p.turn * (d === "s" ? 1 : -1));
  } else if (d === "e" || anim === "hurt")
    c.rotate(p.turn);
  if (L.bend && d === "e" && anim !== "death")
    c.transform(1, 0, -L.bend, 1, 0, 0);
  c.scale(p.sx, p.sy);
  const legs = Math.max(1.5, L.leg - Math.max(0, p.bob) * 0.5), up = p.bob - float;
  const m = { d, leg: L.leg, tw: L.tw, hw: L.hw, hh: L.hh, top: -(L.leg + L.th), hy: -(L.leg + L.th + L.hh - 1.5), sway: p.sway, p };
  const { tw } = m, side = d === "e", torso = side ? tw * 0.78 : tw;
  const leg = (f, x, dark) => {
    if (L.stand === "none")
      return;
    const fx = side ? f[0] : 0, fy = -f[1] + (side ? 0 : f[0] * 0.22), hip = -legs + Math.max(0, up);
    limb(c, x, hip, x + fx, fy - 2, 2.6, dark ? shade(L.legs) : L.legs);
    P(c, side ? `M${x + fx - 2} ${fy - 3}H${x + fx + 1.4}Q${x + fx + 4} ${fy - 2} ${x + fx + 3.8} ${fy}H${x + fx - 2}Z` : `M${x + fx - 2.2} ${fy - 3}H${x + fx + 2.2}L${x + fx + 2.7} ${fy}H${x + fx - 2.7}Z`, dark ? shade(L.boots) : L.boots, INK, 1.1);
  };
  const hipX = side ? 1 : Math.max(2.3, tw * 0.45);
  const shoulder = m.top + 2.2, arm = (sx, a, out, w, hold, dark = false) => {
    const x = sx + Math.sin(a) * L.arm * out, y = shoulder + Math.cos(a) * L.arm;
    const bx = (sx + x) / 2 + out * 0.8, by = (shoulder + y) / 2 + 0.6, col = L.sleeve ?? L.coat[0];
    if (!dark)
      hold?.call(null);
    P(c, `M${sx} ${shoulder}Q${bx} ${by} ${x} ${y}`, 0, INK, w + 1.9);
    P(c, `M${sx} ${shoulder}Q${bx} ${by} ${x} ${y}`, 0, dark ? shade(col) : col, w);
    if (dark)
      hold?.call(null);
    E(c, x, y, 1.7, 1.7, L.glove ?? L.skin, INK, 1);
  };
  const handAt = (sx, a, out) => [sx + Math.sin(a) * L.arm * out, shoulder + Math.cos(a) * L.arm];
  const weapon = (sx, out) => () => {
    if (!armed)
      return;
    const [x, y] = handAt(sx, p.arm, out);
    at(c, x, y, p.wep * out + (side ? 0.1 : 0), () => {
      if (out < 0)
        c.scale(-1, 1);
      L.weapon(c, p);
    });
  };
  const lamp = (sx, out) => () => {
    if (!armed)
      return;
    const [x, y] = handAt(sx, p.off, out);
    at(c, x, y, side ? -p.turn * 0.8 : 0, () => lantern(c, L.lantern ?? cloth(BRASS, "#6b4a3c", BRASSL), p.lamp));
  };
  const cape = (front) => {
    if (!L.cape)
      return;
    const [b, k] = L.cape, n = L.capeLen ?? 9, y0 = m.top + 0.6, y1 = Math.min(-1, m.top + n + 2), s = p.sway;
    if (side) {
      P(c, `M1 ${y0}Q${-tw - 1} ${y0 + 1} ${-tw - 2 - s} ${y1}L${-tw + 1 - s * 0.7} ${y1 - 1.5}L${-1 - s * 0.3} ${y1 + 0.6}Q1 ${y0 + 6} 1 ${y0}Z`, b, INK, 1.2);
      P(c, `M-1 ${y0 + 2}Q${-tw + 0.5} ${y0 + 3} ${-tw - s * 0.8} ${y1 - 1.5}L-2.500 ${y1 - 1.5}Z`, k);
      return;
    }
    const w = tw + 2.6 + s * 0.25;
    P(c, `M${-tw + 1} ${y0}Q${-w - 0.6} ${y0 + 4} ${-w} ${y1}L${-w * 0.5} ${y1 - 1.4}L0 ${y1 + 0.6}L${w * 0.5} ${y1 - 1.4}L${w} ${y1}Q${w + 0.6} ${y0 + 4} ${tw - 1} ${y0}Z`, front ? b : k, INK, 1.2);
    if (front)
      P(c, `M${-tw + 2} ${y0 + 2}Q${-w + 1.4} ${y0 + 5} ${-w + 1.5} ${y1 - 1.5}L${-w * 0.45} ${y1 - 2}L-2 ${y0 + 3}Z`, k);
  };
  c.save();
  c.translate(0, up);
  if (d !== "n") {
    L.behind?.(c, m);
    cape(false);
  }
  if (side)
    arm(-torso * 0.1, p.off, 1, 2.3, lamp(-torso * 0.1, 1), true);
  if (d === "n") {
    arm(tw - 0.6, p.arm, 1, 2.5, weapon(tw - 0.6, 1), true);
    arm(-tw + 0.6, p.off, -1, 2.5, lamp(-tw + 0.6, -1), true);
  }
  c.restore();
  leg(p.b, side ? hipX - 1.6 : hipX, side);
  leg(p.a, side ? hipX - 0.4 : -hipX, false);
  c.save();
  c.translate(0, up);
  if (d === "s")
    L.hairBack?.(c, m);
  const y0 = m.top, y1 = -L.leg + 1.5, y2 = y1 + L.hem, w1 = torso, w2 = torso + L.flare, k = side ? -p.sway * 0.5 : 0;
  const hem = L.stand === "none" ? `L${w2} ${y2 - 1}L${w2 * 0.62} ${y2 + 3}L${w2 * 0.3} ${y2}L0 ${y2 + 5}L${-w2 * 0.34} ${y2 + 0.6}L${-w2 * 0.66} ${y2 + 4}L${-w2 + k} ${y2 - 1}` : `L${w2} ${y2}Q0 ${y2 + 1.7} ${-w2 + k} ${y2}`;
  P(c, `M${-w1 + 1.5} ${y0}Q0 ${y0 - 1.6} ${w1 - 1.5} ${y0}Q${w1 + 0.8} ${y0 + 2} ${w1} ${y1 - 1.5}${hem}L${-w1} ${y1 - 1.5}Q${-w1 - 0.8} ${y0 + 2} ${-w1 + 1.5} ${y0}Z`, L.coat[0], INK, 1.3);
  P(c, `M${-w1 + 1.6} ${y0 + 1.2}Q${-w1 + 0.4} ${y0 + 3} ${-w1 + 0.8} ${y1 - 1.5}L${-w2 + 1 + k} ${y2 - 0.6}L${-w2 * 0.45 + k} ${y2}L${-w1 * 0.5} ${y1 - 1}Q${-w1 * 0.6} ${y0 + 3} ${-w1 + 1.6} ${y0 + 1.2}Z`, L.coat[1]);
  P(c, `M${w1 - 1.2} ${y0 + 1.8}Q${w1 - 0.4} ${y0 + 4} ${w1 - 0.9} ${y1 - 2}`, 0, L.coat[2], 1);
  L.body?.(c, m);
  if (d === "s")
    arm(tw - 0.6, p.off, 1, 2.5, lamp(tw - 0.6, 1));
  if (d === "n") {
    L.behind?.(c, m);
    cape(true);
  }
  c.save();
  if (p.shut && anim !== "cast")
    c.translate(side ? 1 : 0, 1);
  if (d !== "s")
    L.hairBack?.(c, m);
  if (d !== "n") {
    E(c, side ? 0.6 : 0, m.hy, L.hw, L.hh, L.skin, INK, 1.3);
    P(c, side ? `M${-L.hw + 1.5} ${m.hy + 2}Q0 ${m.hy + L.hh - 0.4} ${L.hw * 0.7} ${m.hy + L.hh * 0.6}Q0 ${m.hy + L.hh + 1} ${-L.hw + 1.5} ${m.hy + 2}Z` : `M${-L.hw + 0.9} ${m.hy + 1}Q${-L.hw * 0.5} ${m.hy + L.hh - 1.4} ${L.hw * 0.3} ${m.hy + L.hh - 0.8}Q${-L.hw * 0.8} ${m.hy + L.hh} ${-L.hw + 0.9} ${m.hy + 1}Z`, L.blush);
    if (side)
      E(c, L.hw + 0.7, m.hy + 1.5, 1.2, 1, L.skin, INK, 0.8);
    if (!L.eyes || id === "alder")
      for (const q of side ? [L.hw * 0.5] : [-L.hw * 0.42, L.hw * 0.42]) {
        if (p.shut)
          P(c, `M${q - 1.3} ${m.hy + 0.8}H${q + 1.3}`, 0, INK, 1.1);
        else {
          E(c, q, m.hy + 0.4, L.eyes ? 1.8 : 1.1, L.eyes ? 2.3 : 1.7, INK);
          E(c, q + 0.3, m.hy - (L.eyes ? 0 : 0.5), L.eyes ? 1 : 0.55, L.eyes ? 1.3 : 0.7, L.eyes ?? "#ffffff");
        }
      }
    if (p.shout && !p.shut && id !== "bram" && id !== "morrow")
      E(c, side ? L.hw * 0.55 : 0, m.hy + 3.7, 1.2, 1.3, "#5c1f2c");
  } else
    E(c, 0, m.hy, L.hw, L.hh, L.skin, INK, 1.3);
  L.face?.(c, m);
  L.hat?.(c, m);
  c.restore();
  if (d === "s")
    arm(-tw + 0.6, p.arm, -1, 2.5, weapon(-tw + 0.6, -1));
  if (side)
    arm(torso * 0.15, p.arm, 1, 2.5, weapon(torso * 0.15, 1));
  c.restore();
  c.restore();
}
var shades = new Map;
function shade(hex) {
  let v = shades.get(hex);
  if (!v) {
    v = "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.62).toString(16).padStart(2, "0")).join("");
    shades.set(hex, v);
  }
  return v;
}

// dev/heroes.ts
var e = document.getElementById("c");
var c = context(e);
var ids = Object.keys(LOOKS);
var one = (id, d, a, f) => pix(HERO_W, HERO_H, 1, HERO_X, HERO_Y, (q) => drawHero(q, id, d, a, f));
var start = (w, h, z) => {
  e.width = w;
  e.height = h;
  e.style.width = w * z + "px";
  c.fillStyle = "#2a4a48";
  c.fillRect(0, 0, w, h);
};
var api = {
  cast(z = 2, from = 0, n = 6) {
    start(n * 3 * 44, 60, z);
    ids.slice(from, from + n).forEach((id, i) => ["s", "e", "n"].forEach((d, j) => c.drawImage(one(id, d, "idle", 0), (i * 3 + j) * 44 - 10, 0)));
  },
  grid(z = 3) {
    start(6 * 56, 2 * 58, z);
    ids.forEach((id, i) => c.drawImage(one(id, "s", "idle", 0), i % 6 * 56 - 4, Math.floor(i / 6) * 58));
  },
  dirs(from = 0, z = 3) {
    start(6 * 56, 3 * 58, z);
    ids.slice(from, from + 6).forEach((id, i) => ["s", "e", "n"].forEach((d, j) => c.drawImage(one(id, d, "idle", 0), i * 56 - 4, j * 58)));
  },
  anims(id, d = "e", z = 2) {
    const l = Object.keys(ANIMS);
    start(7 * 60, l.length * 50, z);
    l.forEach((a, j) => {
      for (let f = 0;f < ANIMS[a].frames; f++)
        c.drawImage(one(id, d, a, f), f * 60 - 2, j * 50 - 6);
    });
  }
};
Object.assign(window, { art: api, one });
api.dirs(0);
