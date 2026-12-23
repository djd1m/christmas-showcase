// Orthographic winter diorama. Geometry lives in world coordinates (x, z, height).
// Opaque objects are painted back to front, with hidden walls culled by their normals.
// A cached projection keeps the idle snow layer cheap, including on devices without WebGL.
const TAU = Math.PI * 2;
const { sin, cos, abs, min, max, PI, hypot } = Math;
const clamp = (v, a, b) => max(a, min(v, b));
const palettes = [
  ['#bf4243', '#853849', '#ff8061', '#ffac8f', '#fbdfbd', '#d69b89'],
  ['#3169b4', '#314c88', '#64acff', '#a3daff', '#d6e5ff', '#849fce'],
  ['#157562', '#185264', '#46c99a', '#98edc3', '#d7ecd8', '#79adac'],
];
const district = [
  [5, 1, 6, 7],
  [2, 3, 8, 9],
  [4, 10],
  [0, 12, 13, 11],
  [14, 15, 16, 17],
];
// Six basic building profiles, with local details for each landmark.
const profiles = [0, 1, 3, 4, 2, 5, 3, 0, 4, 3, 5, 1, 1, 0, 5, 2, 2, 4];
const lots = district.flatMap((row, r) =>
  row.map((id, n) => ({
    id,
    x: (row.length === 2 ? n * 3 - 1.5 : n - 1.5) * 4.65,
    z: (r - 2) * 4.45,
  })),
);
function randoms(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5,
      d = r * (i % 2 ? 0.47 : 1);
    ctx.lineTo(x + d * sin(a), y - d * cos(a));
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function mountCity(container, { selected = 0, lit = [], onSelect } = {}) {
  const canvas = document.createElement('canvas'),
    cached = document.createElement('canvas');
  canvas.style.cssText =
    'display:block;width:100%;height:100%;touch-action:none;cursor:grab;user-select:none';
  canvas.tabIndex = 0;
  canvas.setAttribute(
    'aria-label',
    'Заснеженный город. Стрелки поворачивают город, плюс и минус меняют масштаб. Выберите здание касанием или кнопкой с номером.',
  );
  container.append(canvas);
  const ctx = cached.getContext('2d', { alpha: false }),
    out = canvas.getContext('2d', { alpha: false });
  const open = new Set(lit),
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = -0.43,
    pitch = 0.715,
    zoom = 1,
    scale,
    w,
    h,
    dpr,
    frame,
    dirty = true,
    previous = -1000;
  let ca,
    sa,
    cp,
    sp,
    origin,
    targets = [],
    marker;
  const rng = randoms(213);
  const flakes = Array.from({ length: 125 }, () => [rng(), rng(), rng(), rng()]);
  const scene = [...lots.map((lot) => ({ ...lot })), { x: 0, z: 0, tree: 5.7, festive: true }];
  for (const [x, z] of [
    [-2.8, 0.72],
    [3.1, -0.38],
    [-3.4, 11.67],
    [9.9, -4.55],
  ]) {
    scene.push({ x, z, snowman: true });
  }
  // Pines hug the shoreline, but leave gaps for the entrances to the streets.
  for (let i = 0; i < 56; i++) {
    const a = (TAU * (i + rng() * 0.45)) / 56,
      x = 13.42 * cos(a),
      z = 13.42 * sin(a);
    if (abs(x) < 0.95 || abs(z) < 0.95) continue;
    scene.push({ x, z, tree: 1.55 + rng() * 1.7 });
    if (i % 3 === 0) scene.push({ x: x * 0.928, z: z * 0.928, tree: 1.12 + rng() * 0.75 });
  }
  for (const x of [-4.65, 0, 4.65]) {
    for (const z of [-11.1, -6.675, -2.225, 2.225, 6.675, 11.1]) {
      if (x === 0 && abs(z) < 3) continue;
      scene.push({ x: x + 0.63, z: z - 0.59, lamp: true });
      if (x !== 0) scene.push({ x: x - 0.61, z: z + 0.64, tree: 1.45 + 1.15 * rng() });
    }
  }
  for (const x of [-10.45, 10.45]) {
    for (const z of [-6.4, -3.3, 0, 3.3, 6.4]) scene.push({ x, z, tree: 1.6 + rng() * 1.35 });
    for (const z of [-2.25, 2.25]) scene.push({ x: x * 0.91, z, lamp: true });
  }
  function project(x, z, y = 0) {
    return [
      origin[0] + (x * ca - z * sa) * scale,
      origin[1] + ((x * sa + z * ca) * sp - y * cp) * scale,
    ];
  }
  function poly(color, pts, stroke, width = 1) {
    ctx.beginPath();
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function line(color, width, ...pts) {
    ctx.beginPath();
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function ellipse(color, pt, rx, ry = rx) {
    ctx.beginPath();
    ctx.ellipse(...pt, rx, ry, 0, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function light(pt, r, color) {
    const g = ctx.createRadialGradient(...pt, 0, ...pt, r);
    g.addColorStop(0, color);
    g.addColorStop(1, '#ffb64300');
    ellipse(g, pt, r);
  }
  function floor(color, x, z, r, y = 0) {
    ellipse(color, project(x, z, y), scale * r, scale * r * sp);
  }
  function gradient(top, bottom, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  }
  function island() {
    const center = origin[1],
      R = 14.52 * scale;
    ctx.fillStyle = gradient('#0d1b3d', '#13465b', 0, h);
    ctx.fillRect(0, 0, w, h);
    const gleam = ctx.createRadialGradient(w * 0.52, h * 0.25, 0, w * 0.45, h * 0.6, w * 0.6);
    gleam.addColorStop(0, '#1c8195');
    gleam.addColorStop(1, '#2fb3ce00');
    ctx.fillStyle = gleam;
    ctx.fillRect(0, 0, w, h);
    for (const [x, z, r] of flakes) ellipse('#b5efff88', [x * w, z * h], r * 1.35);
    floor('#05122f66', 0, 0, 14.93, -1.7);
    floor('#143359', 0, 0, 14.5, -1.45);
    floor('#245784', 0, 0, 14.53, -1.1);
    floor('#7bacca', 0, 0, 14.53, -0.68);
    floor('#c4ecff', 0, 0, 14.58, -0.3);
    floor(gradient('#aacdea', '#e4f5ff', center - R * sp, center + R * sp), 0, 0, 14.55);
    const seeded = randoms(31);
    for (let i = 0; i < 360; i++) {
      const a = seeded() * TAU,
        r = Math.sqrt(seeded()) * 14.1;
      floor(i % 2 ? '#ffffff66' : '#799acc44', r * cos(a), r * sin(a), 0.035 + seeded() * 0.08);
    }
    for (const x of [-9.3, -4.65, 0, 4.65, 9.3]) {
      const l = Math.sqrt(13.75 ** 2 - x * x);
      road([x, -l], [x, l], x === 0 ? 1.32 : 0.78);
    }
    for (const z of [-11.125, -6.675, -2.225, 2.225, 6.675, 11.125]) {
      const l = Math.sqrt(13.75 ** 2 - z * z);
      road([-l, z], [l, z], 0.82);
    }
    floor('#8aa8cf', 0, 0, 2.55);
    floor('#f9faf9', 0, 0, 2.4);
    floor('#6095c9', 0, 0, 2.24);
    floor('#86cee2', 0, 0, 2.08);
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24;
      floor('#ffe290', cos(a) * 2.34, sin(a) * 2.34, 0.08);
    }
    for (const obj of scene) {
      const { x, z, tree, lamp, id } = obj;
      const r = tree ? tree * 0.39 : lamp ? 0.3 : obj.snowman ? 0.48 : 2;
      floor('#25496f1a', x + 0.31, z - 0.2, r * 1.15);
      floor('#2d4d7e35', x + 0.08, z, r * 0.95);
      if (lamp) floor('#ffdb9288', x, z, 0.71);
      if (id != null) {
        const color = palettes[Math.floor(id / 6)][0];
        floor(color + '55', x, z, 1.79);
        if (id === selected) {
          floor('#f29533', x, z, 2.16);
          floor('#fffbbf', x, z, 2.04);
          floor('#ffca4b', x, z, 1.89);
        }
      }
    }
  }
  function road(start, end, width) {
    const a = project(...start),
      b = project(...end);
    line('#6c99bf4d', scale * width, a, b);
    line('#edf7ff80', scale * width * 0.85, a, b);
    ctx.setLineDash([0.15 * scale, 0.28 * scale]);
    line('#638bb544', scale * 0.075, a, b);
    ctx.setLineDash([]);
  }
  function pine({ x, z, tree: t, festive }) {
    const r = t * scale;
    const [u, v] = project(x, z);
    line('#614c48', r * 0.088, [u, v], [u, v - r * 0.36 * cp]);
    const n = festive ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const base = project(x, z, t * (0.13 + i * (0.65 / n))),
        top = project(x, z, t * (0.13 + (i * 0.65) / n + 0.35));
      const a = (1 - (0.63 * i) / (n - 1)) * r * 0.31,
        b = a * sp;
      const dark = festive ? '#14495a' : '#16485b';
      ellipse(dark, base, a, b);
      const p = [base[0] - a, base[1]],
        q = [base[0] + a, base[1]];
      poly(festive ? '#127657' : '#1c6673', [p, top, q]);
      poly(festive ? '#0c5045' : '#1c5269', [top, [u, base[1] + b], q]);
      const snowY = base[1] - 0.072 * r * cp;
      const snowA = a * 0.85,
        snowB = b * 0.84;
      const col = festive ? '#defff8' : '#ebfaff';
      ellipse('#aed5e9', [u, snowY], snowA, snowB);
      poly(col, [[u - snowA, snowY], top, [u + snowA, snowY]]);
      ellipse(col, [u, snowY], snowA, snowB * 0.65);
      if (!festive && i < 2 && t > 2.65) {
        ellipse(i ? '#ffcd56' : '#ff7169', [u + a * 0.41, base[1] + b * 0.57], 0.027 * r);
        ellipse(i ? '#ff6756' : '#fff496', [u - a * 0.44, base[1] + b * 0.64], 0.025 * r);
      }
      if (festive) {
        const pts = [];
        for (let k = 0; k <= 14; k++) {
          const angle = (k * PI) / 14;
          const pt = [u - a * cos(angle), base[1] + b * sin(angle) - 0.03 * r];
          pts.push(pt);
        }
        line('#ffc44f', 1.25, ...pts);
        for (let k = 1; k < 14; k += 2) {
          const pt = pts[k];
          ellipse(
            ['#ff4855', '#fff5a4', '#fe9c43', '#8affff'][(i + (k - 1) / 2) % 4],
            pt,
            0.018 * r,
          );
          ellipse('#fffade', [pt[0] - 1, pt[1] - 1], 0.007 * r);
        }
      }
    }
    if (festive) {
      const pt = project(x, z, t * 1.07);
      light(pt, 0.23 * r, '#ffbc38ea');
      star(ctx, ...pt, 0.092 * r, '#ffba3d');
      star(ctx, ...pt, 0.073 * r, '#fff6b8');
    }
  }
  function snowman({ x, z }) {
    const pt = project(x, z, 0.97);
    const a = scale;
    const foot = project(x, z, 0.43);
    line('#6c4352', a * 0.056, [foot[0] - 0.56 * a, foot[1] - 0.34 * a], foot, [
      foot[0] + 0.59 * a,
      foot[1] - 0.22 * a,
    ]);
    for (const [center, r] of [
      [foot, 0.42],
      [pt, 0.33],
    ]) {
      const radius = a * r;
      ellipse(
        gradient('#ffffff', '#92c5ef', center[1] - 0.5 * radius, center[1] + radius),
        center,
        radius,
      );
    }
    ellipse('#3089a7', [foot[0], foot[1] + 0.125 * a], a * 0.05);
    line(
      '#ef4053',
      a * 0.125,
      [pt[0] + 0.22 * a, pt[1] + 0.2 * a],
      [pt[0] - 0.18 * a, pt[1] + 0.2 * a],
      [pt[0] - 0.11 * a, pt[1] + 0.49 * a],
    );
    for (const dir of [-1, 1])
      ellipse('#2d3f66', [pt[0] + dir * 0.13 * a, pt[1] - 0.055 * a], 0.041 * a);
    poly('#fa8d1d', [
      [pt[0], pt[1]],
      [pt[0] + 0.25 * a, pt[1] + 0.05 * a],
      [pt[0], pt[1] + 0.1 * a],
    ]);
    line(
      '#254870',
      a * 0.11,
      [pt[0] - 0.32 * a, pt[1] - 0.22 * a],
      [pt[0] + 0.32 * a, pt[1] - 0.22 * a],
    );
    line('#203559', a * 0.37, [pt[0], pt[1] - 0.38 * a], [pt[0], pt[1] - 0.42 * a]);
  }
  function lantern({ x, z }) {
    const point = project(x, z, 1.29);
    line('#344266', scale * 0.085, project(x, z), point);
    ellipse('#263a5b', point, 0.17 * scale, 0.23 * scale);
    light(point, scale * 0.76, '#ffc946bf');
    ellipse('#fff7ab', point, 0.113 * scale, 0.164 * scale);
    ellipse('#dffaff', project(x, z, 1.52), 0.15 * scale, 0.07 * scale);
  }
  function house({ x, z, id }) {
    const k = profiles[id],
      group = Math.floor(id / 6),
      active = selected === id,
      warm = open.has(id);
    const c = palettes[group],
      roofColor = c[0],
      shade = c[1];
    const glass = warm ? '#fff5a2' : '#a0d4ed';
    const baseHeight = [2.6, 2.1, 2.24, 2.95, 1.82, 1.67][k];
    const height =
      baseHeight +
      (group === 1 ? 0.23 : 0) +
      (id === 9 ? -0.59 : id === 16 ? 0.57 : id === 3 ? 0.17 : 0);
    const halfWidth = [1.23, 1.33, 1.14, 1.3, 1.06, 1.34][k],
      depth = [1.04, 1.16, 1.1, 1.04, 1.25, 1.16][k];
    const highRoof =
      [1.25, 1.08, 1.06, 0.86, 1.37, 1.12][k] + (id === 9 ? 0.3 : id === 6 ? -0.31 : 0);
    const pt = (a, b, h) => project(x + a, z + b, h);
    const seeFront = ca >= 0 ? 1 : -1,
      seeSide = sa >= 0 ? 1 : -1;
    const corners = [];
    function wall(side, bottom, top, a, b, style = 'main') {
      const norm = side ? seeSide : seeFront;
      const face = (u, v, offset = 0) =>
        side ? pt(norm * (b + offset), -norm * u, v) : pt(norm * u, norm * (b + offset), v);
      const patch = (color, x1, y1, x2, y2, offset = 0) =>
        poly(color, [
          face(x1, y1, offset),
          face(x2, y1, offset),
          face(x2, y2, offset),
          face(x1, y2, offset),
        ]);
      const front = side ? sa * norm : ca * norm;
      const bright = side ? norm < 0 : norm > 0;
      const fill =
        style === 'tower' ? c[2] : k === 0 || k === 4 ? c[bright ? 2 : 0] : c[bright ? 4 : 5];
      patch(fill, -a, bottom, a, top);

      if (style === 'tower') {
        patch(shade, -a, bottom, a, bottom + 0.135);
        patch(shade, -a, top - 0.11, a, top);
        if (front > 0.35) {
          if (id === 15) {
            const o = face(0, bottom + 0.48);
            patch(shade, -0.33, bottom + 0.21, 0.33, top - 0.21);
            ellipse('#ffbc4c', o, scale * 0.21 * front, 0.24 * scale * cp);
            patch('#ffdb64', -0.27, bottom + 0.26, 0.27, bottom + 0.36);
            ellipse('#fbe0ad', face(0, bottom + 0.22), scale * 0.055);
            return;
          }
          const center = face(0, (top + bottom) / 2);
          ellipse(shade, center, scale * 0.33 * front, 0.33 * scale * cp);
          ellipse('#fff2c7', center, scale * 0.26 * front, 0.26 * scale * cp);
          line(
            '#303347',
            0.075 * scale,
            face(0.01, bottom + 0.72),
            center,
            face(-0.17, bottom + 0.47),
          );
        }
        return;
      }
      const ledge = warm ? '#fff1c8' : '#dceafa';
      patch(shade, -a, bottom, a, bottom + 0.17);
      patch(shade, -a, top - 0.18, a, top);
      for (const sign of [-1, 1]) {
        patch(ledge, sign * a, bottom + 0.16, sign * (a - 0.09), top - 0.18);
      }
      corners.push(face(-a, bottom), face(a, bottom), face(-a, top), face(a, top));
      if (front < 0.12) return;
      function windowPanel(u, v, width, height, door = false) {
        const l = u - width / 2,
          r = u + width / 2,
          t = v + height;
        patch(door ? shade : '#4e4158', l - 0.065, v - 0.055, r + 0.065, t + 0.055);
        patch(door ? roofColor : glass, l, v, r, t);
        if (door) {
          patch(glass, l + 0.08, v + height * 0.48, r - 0.08, t - 0.08);
          ellipse('#ffdf9a', face(r - 0.065, v + height * 0.37), 0.045 * scale);
        }
        if (!door) {
          patch(shade, u - 0.024, v, u + 0.024, t);
          patch(shade, l, v + height * 0.52 - 0.018, r, v + height * 0.52 + 0.018);
          patch(ledge, l - 0.09, v - 0.09, r + 0.09, v - 0.025);
        }
        if (warm) light(face(u, (t + v) / 2), width * scale, '#ffb63183');
        else if (!door) patch('#ffffff66', l, v + height * 0.67, l + width * 0.47, t);
      }
      const isStore = k === 1 || k === 5;
      if (side) {
        windowPanel(-a * 0.47, bottom + 0.4, 0.49, 0.51);
        windowPanel(a * 0.47, bottom + 0.4, 0.49, 0.51);
      } else {
        windowPanel(0, bottom + 0.09, 0.49, 0.96, true);
        windowPanel(-a * 0.62, bottom + 0.36, isStore ? 0.63 : 0.45, isStore ? 0.66 : 0.5);
        windowPanel(a * 0.62, bottom + 0.36, isStore ? 0.63 : 0.45, isStore ? 0.66 : 0.5);
        patch('#f4fbff', -0.39, bottom, 0.39, bottom + 0.1, 0.08);
      }
      if (top - bottom > 2.13) {
        const count = k === 3 ? 4 : 3;
        for (let i = 0; i < count; i++)
          windowPanel(
            (a * (i - (count - 1) / 2) * 1.57) / count,
            top - 0.92 + (!side && id === 0 ? 0.18 : 0),
            0.36,
            0.48,
          );
      } else if (isStore) {
        for (let i = 0; i < 9; i++) {
          const l = a * (i / 4.5 - 1) * 0.92,
            r = a * ((i + 1) / 4.5 - 1) * 0.92;
          poly(i % 2 === 0 ? roofColor : '#fff2d6', [
            face(l, 1.43),
            face(r, 1.43),
            face(r, 1.21, 0.26),
            face(l, 1.21, 0.26),
          ]);
          patch(i % 2 === 0 ? shade : '#ffdfb4', l, 1.1, r, 1.21, 0.26);
        }
      }
      if (!side && (id === 9 || id === 16)) {
        for (const v of [-0.94, -0.36, 0.36, 0.94]) {
          patch('#f2f7ff', v - 0.052, 0.09, v + 0.052, top - 0.16);
          patch('#f7feff', v - 0.098, 0.08, v + 0.098, 0.25);
          patch('#f7feff', v - 0.098, top - 0.3, v + 0.098, top - 0.16);
        }
        patch('#f7feff', -a, 0.09, a, 0.23);
      }
      if (!side && id === 0) {
        patch('#551e39', -0.67, 1.18, 0.67, 1.78, 0.06);
        poly('#ffdaa1', [
          face(-0.16, 1.29, 0.06),
          face(-0.16, 1.68, 0.06),
          face(0.18, 1.48, 0.06),
        ]);
        for (let i = 0; i < 7; i++) {
          ellipse('#ffdd93', face((i - 3) * 0.19, 1.19, 0.06), 0.039 * scale);
          ellipse('#ffdd93', face((i - 3) * 0.19, 1.77, 0.06), 0.039 * scale);
        }
      }
      if (warm) {
        const points = [];
        for (let i = 0; i <= 8; i++)
          points.push(face(a * (i / 4 - 1), top - 0.16 - 0.1 * sin((i * PI) / 8)));
        line('#634546', scale * 0.03, ...points);
        points.forEach((v, i) =>
          ellipse(['#ffffb3', '#ffc974', '#fff5a1', '#ff6f54'][i % 4], v, scale * 0.05),
        );
      }
    }
    wall(false, 0, height, halfWidth, depth);
    wall(true, 0, height, depth, halfWidth);
    function gable() {
      const w = halfWidth + 0.17,
        d = depth + 0.19,
        ridge = height + highRoof;
      const triangle = (u, y, v) => pt(seeFront * u, seeFront * v, y);
      const peak = triangle(0, ridge, d);
      corners.push(peak, triangle(0, ridge, -d));
      poly(roofColor, [triangle(-w, height, d), peak, triangle(w, height, d)]);
      const attic = triangle(0, height + highRoof * 0.35, d);
      ellipse(shade, attic, 0.245 * scale * abs(ca), 0.245 * scale * cp);
      ellipse(glass, attic, 0.168 * scale * abs(ca), 0.165 * scale * cp);
      if (id === 14) {
        const sign = (xx, yy) => triangle(xx, height + highRoof * 0.35 + yy, d + 0.004);
        poly('#ffedc3', [
          sign(-0.36, -0.21),
          sign(0.36, -0.21),
          sign(0.36, 0.21),
          sign(-0.36, 0.21),
        ]);
        line('#974442', 0.047 * scale, sign(-0.35, 0.2), sign(0, -0.057), sign(0.35, 0.2));
      }
      if (abs(ca) > 0.25 && warm) light(attic, 0.36 * scale, '#ffc54081');
      for (const sign of [-seeSide, seeSide]) {
        if (sign * sa * cp * highRoof + sp * w <= 0) continue;
        const dx = w * sign;
        const quadr = (d1, d2, t1, t2, extra = 0) => {
          const get = (r, v) => pt(dx * r, v, ridge - r * highRoof + extra);
          return [get(t1, d1), get(t1, d2), get(t2, d2), get(t2, d1)];
        };
        poly(sign === 1 ? shade : roofColor, quadr(-d, d, 0, 1));
        for (let i = 1; i <= 5; i++) {
          const a = -d + (2 * d * i) / 6;
          line('#ffffff28', 0.035 * scale, pt(0, a, ridge), pt(dx, a, height));
        }
        const col = sign === 1 ? '#c5e1fa' : '#f3fcff';
        poly(col, quadr(-d, d, 0, 0.24, 0.055));
        poly(col, quadr(-d, d, 0.84, 1, 0.055));
        poly(col, quadr(-d, -d + 0.17, 0, 1, 0.055));
        poly(col, quadr(d - 0.17, d, 0, 1, 0.055));
        line(
          '#f4ffff',
          0.12 * scale,
          pt(0, seeFront * d, ridge + 0.015),
          pt(dx, seeFront * d, height + 0.015),
        );
        line('#b0d8ef', 0.095 * scale, pt(dx, -d, height - 0.04), pt(dx, d, height - 0.04));
        for (let j = 0; j < 4; j++) {
          const zz = (j - 1.6) * d * 0.55;
          ellipse(
            col,
            pt(dx * 0.85, zz, height + highRoof * 0.13 + 0.04),
            scale * (0.088 + (j % 2) * 0.042),
            scale * 0.09,
          );
        }
      }
      if (id === 8) {
        const o = pt(0, 0, ridge + 0.08),
          peak = pt(0, 0, ridge + 1.03);
        line('#29466e', scale * 0.082, o, peak);
        const arm = scale * 0.4;
        line(
          '#40759d',
          scale * 0.072,
          [peak[0] - arm, peak[1] + arm / 2],
          [peak[0] + arm, peak[1] + arm / 2],
        );
        ellipse('#ff8477', peak, 0.112 * scale);
        light(peak, 0.36 * scale, '#ff974cb8');
        corners.push(peak);
      } else if (id === 17) {
        for (let j = 0; j < 12; j++) {
          const v = -d + ((j + 0.5) * d) / 6;
          poly('#bdedff', [
            pt(w * seeSide, v - 0.09, height),
            pt(w * seeSide, v + 0.08, height),
            pt(w * seeSide, v, height - 0.2 - 0.28 * (0.5 + 0.5 * cos(j * 2.7))),
          ]);
        }
      } else if (k === 0 || k === 4) {
        const center = pt(0.65 * seeSide, -0.43 * seeFront, ridge + 0.18);
        const foot = pt(0.65 * seeSide, -0.43 * seeFront, ridge - 0.4);
        line('#954743', 0.33 * scale, foot, center);
        const cap = [center[0], center[1] - 0.08 * scale];
        ellipse('#84323b', center, 0.23 * scale, 0.11 * scale);
        ellipse('#edffff', cap, 0.23 * scale, 0.11 * scale);
        ellipse('#793440', cap, 0.113 * scale, 0.05 * scale);
        if (warm)
          for (let i = 0; i < 3; i++)
            ellipse(
              '#f5fcff77',
              [center[0] + i * 0.096 * scale, center[1] - (i * 0.24 + 0.42) * scale],
              (0.105 + i * 0.045) * scale,
            );
      }
    }
    function hip(a, b, h, ht, ratio, topColor) {
      const at = (u, v, t) =>
        pt(u * a * (1 - t * (1 - ratio)), v * b * (1 - t * (1 - ratio)), h + t * ht);
      const strip = (side, t0, t1) => {
        const f = (t, m) => (side ? at(seeSide, m, t) : at(m, seeFront, t));
        return [f(t0, 1), f(t0, -1), f(t1, -1), f(t1, 1)];
      };
      const end = (t) => [at(-1, -1, t), at(-1, 1, t), at(1, 1, t), at(1, -1, t)];
      poly(shade, end(0));
      for (const side of [0, 1]) {
        poly(side ? shade : roofColor, strip(side, 0, 1));
        poly(side ? '#bedef3' : '#f2fcff', strip(side, 0, 0.16));
        poly(side ? '#bedef3' : '#f2fcff', strip(side, 0.77, 1));
      }
      poly(topColor, end(1));
      corners.push(...end(1));
    }
    if (k === 2 || k === 3) {
      hip(halfWidth + 0.15, depth + 0.15, height, highRoof, 0.5, '#e4faff');
      if (k === 2) {
        const y = height + highRoof;
        wall(false, y, y + 1, 0.49, 0.49, 'tower');
        wall(true, y, y + 1, 0.49, 0.49, 'tower');
        hip(0.61, 0.61, y + 1, 0.88, 0.16, '#ffffed');
        const tip = pt(0, 0, y + 1.94);
        ellipse('#ffdc72', tip, 0.135 * scale);
      } else if (id === 6) {
        const mid = pt(0, 0, height + highRoof + 0.17);
        const r = 0.8 * scale;
        ellipse('#173971', mid, r, r * 0.49);
        ctx.beginPath();
        ctx.arc(...mid, r, PI, TAU);
        ctx.closePath();
        ctx.fillStyle = gradient('#a0e9ff', '#325eaa', mid[1] - r, mid[1]);
        ctx.fill();
        const p0 = [mid[0], mid[1] - r * 0.56],
          p1 = [mid[0] + r * 0.78, mid[1] - r * 1.14];
        line('#193d64', r * 0.37, p0, p1);
        ellipse('#ffc35b', p1, r * 0.23);
        ellipse('#3c98cb', p1, r * 0.15);
        ctx.beginPath();
        ctx.arc(...mid, r, PI * 1.17, PI * 1.63);
        ctx.strokeStyle = '#e7ffff';
        ctx.lineWidth = r * 0.11;
        ctx.stroke();
        corners.push(p1, [mid[0] - r, mid[1] - r * 0.75]);
      } else {
        line(c[1], 0.07 * scale, pt(0, 0, height + highRoof), pt(0, 0, height + highRoof + 0.8));
        poly(c[2], [
          pt(0, 0, height + highRoof + 0.75),
          pt(0.69, 0, height + highRoof + 0.58),
          pt(0, 0, height + highRoof + 0.31),
        ]);
      }
    } else gable();
    const top = pt(
      0,
      0,
      height + highRoof + (k === 2 ? 2 : id === 6 ? 1.54 : k === 3 || id === 8 ? 0.98 : 0.2),
    );
    if (active) marker = [top[0], top[1] - 0.42 * scale];
    const outline = hull(corners);
    if (active) {
      ctx.beginPath();
      for (const p of outline) ctx.lineTo(...p);
      ctx.closePath();
      ctx.strokeStyle = '#ffec8c';
      ctx.lineWidth = max(1.7, 0.095 * scale);
      ctx.stroke();
    }
    targets.push({ id, outline });
  }
  // Projected silhouette for hit-testing, traversed in reverse paint order.
  function hull(points) {
    const pts = points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    function half(list) {
      const result = [];
      for (const p of list) {
        while (result.length > 1) {
          const a = result.at(-2),
            b = result.at(-1);
          if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0])) break;
          result.pop();
        }
        result.push(p);
      }
      result.pop();
      return result;
    }
    return half(pts).concat(half(pts.reverse()));
  }
  function draw() {
    dirty = false;
    ca = cos(yaw);
    sa = sin(yaw);
    cp = cos(pitch);
    sp = sin(pitch);
    scale = min(w / 30.6, h / (30.2 * sp + 5.25 * cp)) * zoom;
    const anchor = lots.find((p) => p.id === selected) || { x: 0, z: 0 };
    const center = clamp((zoom - 1) * 0.84, 0, 1);
    origin = [
      w / 2 - scale * (anchor.x * ca - anchor.z * sa) * center,
      h / 2 + scale * (0.77 * cp - ((anchor.x * sa + anchor.z * ca) * sp - 1.6 * cp) * center),
    ];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    targets = [];
    marker = null;
    island();
    for (const item of scene) item.distance = item.x * sa + item.z * ca;
    scene.sort((a, b) => a.distance - b.distance);
    for (const obj of scene) {
      if (obj.snowman) snowman(obj);
      else if (obj.lamp) lantern(obj);
      else if (obj.tree) pine(obj);
      else house(obj);
    }
    targets.reverse();
  }
  function paint(ms) {
    frame = undefined;
    if (!w || !h) return;
    if (dirty || ms - previous > 40) {
      if (dirty) draw();
      previous = ms;
      out.setTransform(1, 0, 0, 1, 0, 0);
      out.drawImage(cached, 0, 0);
      out.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (marker) {
        const t = reduced ? 0 : sin(ms / 340);
        const r = clamp(scale * 0.48, 9, 23);
        const [x, base] = marker;
        const y = max(r + 3, base + t * 2 - r * 0.44);
        out.fillStyle = '#ffcb47';
        out.strokeStyle = '#553932';
        out.lineWidth = max(1, r * 0.14);
        out.beginPath();
        out.arc(x, y, r, 0, TAU);
        out.fill();
        out.stroke();
        star(out, x, y, r * 0.72, '#573725');
      }
      if (!reduced) {
        for (const [a, b, r, t] of flakes) {
          const x = a * w + 13 * sin(ms * 0.00047 + TAU * b);
          const y = ((b * (h + 6) + ms * 0.022 * (0.67 + r)) % (h + 6)) - 3;
          out.fillStyle = 'rgba(246,253,255,' + (0.35 + 0.55 * t) + ')';
          out.beginPath();
          out.arc(x, y, 0.58 + 1.6 * r, 0, TAU);
          out.fill();
        }
      }
    }
    if (!reduced) frame = requestAnimationFrame(paint);
  }
  function invalidate() {
    dirty = true;
    if (frame === undefined) frame = requestAnimationFrame(paint);
  }
  function resize() {
    if (w === container.clientWidth && h === container.clientHeight) return;
    w = container.clientWidth;
    h = container.clientHeight;
    if (!w || !h) return;
    dpr = min(window.devicePixelRatio || 1, 2, Math.sqrt(2350000 / (w * h)));
    cached.width = canvas.width = Math.round(w * dpr);
    cached.height = canvas.height = Math.round(h * dpr);
    invalidate();
  }
  const size = new ResizeObserver(resize);
  size.observe(container);
  resize();
  const points = new Map();
  let down, moved, span;
  function distance() {
    const [a, b] = points.values();
    return hypot(a.x - b.x, a.y - b.y);
  }
  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    down = pointer(e);
    points.set(e.pointerId, down);
    moved = points.size > 1;
    span = moved ? distance() : 0;
    canvas.style.cursor = 'grabbing';
  };
  canvas.onpointermove = (e) => {
    const before = points.get(e.pointerId);
    if (!before) {
      canvas.style.cursor = pick(pointer(e)) ? 'pointer' : 'grab';
      return;
    }
    const pos = pointer(e);
    points.set(e.pointerId, pos);
    if (points.size > 1) {
      const next = distance();
      zoom = clamp((zoom * next) / max(1, span), 0.75, 2.4);
      span = next;
    } else {
      if (!moved && hypot(pos.x - down.x, pos.y - down.y) < 4) return;
      moved = true;
      yaw -= (pos.x - before.x) * 0.009;
      pitch = clamp(pitch + (pos.y - before.y) * 0.005, 0.37, 1.14);
    }
    invalidate();
  };
  function pick({ x, y }) {
    return targets.find(({ outline }) => {
      let inside = false;
      for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
        const [ax, ay] = outline[i],
          [bx, by] = outline[j];
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      }
      return inside;
    });
  }
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    if (!points.has(e.pointerId)) return;
    points.delete(e.pointerId);
    if (!points.size) canvas.style.cursor = 'grab';
    if (moved || e.type === 'pointercancel') return;
    const hit = pick(pointer(e));
    if (hit) {
      select(hit.id);
      onSelect?.(hit.id);
    }
  };
  canvas.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowLeft':
        yaw += 0.18;
        break;
      case 'ArrowRight':
        yaw -= 0.18;
        break;
      case 'ArrowDown':
        pitch = min(1.14, pitch + 0.1);
        break;
      case 'ArrowUp':
        pitch = max(0.37, pitch - 0.1);
        break;
      case '+':
      case '=':
        zoom = min(2.4, zoom * 1.14);
        break;
      case '-':
        zoom = max(0.75, zoom / 1.14);
        break;
      case '0':
        yaw = -0.43;
        pitch = 0.715;
        zoom = 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    invalidate();
  };
  canvas.onwheel = (e) => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(-e.deltaY * (e.deltaMode ? 0.04 : 0.00175)), 0.75, 2.4);
    invalidate();
  };
  function select(id) {
    selected = id;
    invalidate();
  }
  return {
    select,
    dispose() {
      cancelAnimationFrame(frame);
      size.disconnect();
      canvas.remove();
      cached.width = canvas.width = 1;
    },
  };
}
