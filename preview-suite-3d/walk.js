import * as THREE from "./three.module.js";

const EYE = 1.55;
const RADIUS = 0.28;
const FLOOR_H = 3.15;
const SPEED = 2.35;

const PHOTOS = {
  "01": { src: "../photos/suite/01.jpg", title: "套房甲 · 往房門與衛浴", space: "suiteA" },
  "02": { src: "../photos/suite/02.jpg", title: "套房甲 · 窗邊書桌", space: "suiteA" },
  "03": { src: "../photos/suite/03.jpg", title: "套房甲 · 床鋪與房門", space: "suiteA" },
  "04": { src: "../photos/suite/04.jpg", title: "套房乙 · 床鋪與書桌", space: "suiteB" },
  "05": { src: "../photos/suite/05.jpg", title: "套房乙 · 從房門往內看", space: "suiteB" },
  "06": { src: "../photos/suite/06.jpg", title: "衛浴甲", space: "bathA" },
  "07": { src: "../photos/suite/07.jpg", title: "衛浴乙", space: "bathB" },
  "08": { src: "../photos/suite/08.jpg", title: "樓梯與飲水機", space: "stairs" },
  "09": { src: "../photos/suite/09.jpg", title: "頂樓晾衣", space: "roofDry" },
  "10": { src: "../photos/suite/10.jpg", title: "頂樓洗衣機", space: "roofWash" },
  "11": { src: "../photos/suite/11.jpg", title: "1C 門口", space: "door1c" },
  "12": { src: "../photos/suite/12.jpg", title: "3C 門口", space: "door3c" },
};

const SPACES = [
  { id: "door1c", label: "1C 門口", floor: 1, photo: "11" },
  { id: "suiteA", label: "套房甲", floor: 1, photo: "01" },
  { id: "bathA", label: "衛浴甲", floor: 1, photo: "06" },
  { id: "stairs", label: "樓梯飲水機", floor: 2, photo: "08" },
  { id: "door3c", label: "3C 門口", floor: 3, photo: "12" },
  { id: "suiteB", label: "套房乙", floor: 3, photo: "05" },
  { id: "bathB", label: "衛浴乙", floor: 3, photo: "07" },
  { id: "roofDry", label: "頂樓晾衣", floor: 4, photo: "09" },
  { id: "roofWash", label: "頂樓洗衣", floor: 4, photo: "10" },
];

/* Schematic walkable rectangles. Not a measured plan. Adjacent rooms overlap at doorways. */
const ROOMS = [
  { id: "hall1", floor: 1, x: 0.0, z: 0.0, w: 10.6, d: 2.95, name: "示意走道", kind: "hall" },
  { id: "stair1", floor: 1, x: 0.0, z: 0.0, w: 2.7, d: 2.95, name: "樓梯", kind: "stair" },
  { id: "suiteA", floor: 1, x: 3.0, z: 2.3, w: 4.85, d: 5.65, name: "套房甲", kind: "suite" },
  { id: "bathA", floor: 1, x: 7.2, z: 4.15, w: 3.5, d: 3.7, name: "衛浴甲", kind: "bath" },
  { id: "door1c", floor: 1, x: 3.4, z: 0.0, w: 2.6, d: 2.95, name: "1C", kind: "door" },

  { id: "land2", floor: 2, x: 0.0, z: 0.0, w: 7.0, d: 5.2, name: "樓梯平台", kind: "stair" },
  { id: "stair2", floor: 2, x: 0.0, z: 0.0, w: 2.7, d: 3.2, name: "樓梯", kind: "stair" },

  { id: "hall3", floor: 3, x: 0.0, z: 0.0, w: 10.6, d: 2.95, name: "示意走道", kind: "hall" },
  { id: "stair3", floor: 3, x: 0.0, z: 0.0, w: 2.7, d: 2.95, name: "樓梯", kind: "stair" },
  { id: "suiteB", floor: 3, x: 3.0, z: 2.3, w: 4.85, d: 5.65, name: "套房乙", kind: "suite" },
  { id: "bathB", floor: 3, x: 7.2, z: 4.15, w: 3.5, d: 3.7, name: "衛浴乙", kind: "bath" },
  { id: "door3c", floor: 3, x: 3.4, z: 0.0, w: 2.6, d: 2.95, name: "3C", kind: "door" },

  { id: "roof", floor: 4, x: 0.0, z: 0.0, w: 12.4, d: 8.2, name: "頂樓", kind: "roof" },
  { id: "stair4", floor: 4, x: 0.0, z: 0.0, w: 2.7, d: 2.6, name: "樓梯", kind: "stair" },
];

const STATIONS = [
  { id: "11", photo: "11", floor: 1, x: 4.7, z: 1.35, yaw: Math.PI, pitch: 0.02, space: "door1c" },
  { id: "01", photo: "01", floor: 1, x: 5.35, z: 5.15, yaw: Math.PI, pitch: -0.02, space: "suiteA" },
  { id: "02", photo: "02", floor: 1, x: 5.15, z: 4.35, yaw: Math.PI / 2, pitch: -0.02, space: "suiteA" },
  { id: "03", photo: "03", floor: 1, x: 5.55, z: 5.35, yaw: -Math.PI / 2, pitch: -0.03, space: "suiteA" },
  { id: "06", photo: "06", floor: 1, x: 8.95, z: 5.75, yaw: Math.PI, pitch: -0.08, space: "bathA" },
  { id: "08", photo: "08", floor: 2, x: 4.35, z: 3.7, yaw: -Math.PI / 2, pitch: -0.02, space: "stairs" },
  { id: "12", photo: "12", floor: 3, x: 4.7, z: 1.35, yaw: Math.PI, pitch: 0.02, space: "door3c" },
  { id: "05", photo: "05", floor: 3, x: 5.35, z: 5.05, yaw: Math.PI, pitch: -0.02, space: "suiteB" },
  { id: "04", photo: "04", floor: 3, x: 5.2, z: 4.45, yaw: Math.PI / 2, pitch: -0.02, space: "suiteB" },
  { id: "07", photo: "07", floor: 3, x: 8.95, z: 5.75, yaw: Math.PI, pitch: -0.08, space: "bathB" },
  { id: "09", photo: "09", floor: 4, x: 5.3, z: 3.5, yaw: 0.15, pitch: 0.0, space: "roofDry" },
  { id: "10", photo: "10", floor: 4, x: 8.7, z: 3.8, yaw: -Math.PI / 2, pitch: -0.02, space: "roofWash" },
];

const TOUR = [
  { station: "11", hold: 2.2 },
  { x: 4.7, z: 2.5, floor: 1, yaw: Math.PI, hold: 0.25 },
  { x: 5.2, z: 3.6, floor: 1, yaw: Math.PI / 2, hold: 0.2 },
  { station: "02", hold: 2.0 },
  { station: "01", hold: 2.2 },
  { station: "03", hold: 2.0 },
  { x: 7.3, z: 5.5, floor: 1, yaw: -Math.PI / 2, hold: 0.25 },
  { station: "06", hold: 2.1 },
  { x: 7.2, z: 5.5, floor: 1, yaw: Math.PI / 2, hold: 0.2 },
  { x: 5.2, z: 3.2, floor: 1, yaw: 0, hold: 0.2 },
  { x: 4.7, z: 1.3, floor: 1, yaw: Math.PI / 2, hold: 0.2 },
  { x: 1.4, z: 1.3, floor: 1, yaw: Math.PI, hold: 0.35 },
  { floor: 2, x: 3.2, z: 2.4, yaw: Math.PI / 2, hold: 0.4, climb: true },
  { station: "08", hold: 2.3 },
  { floor: 3, x: 1.5, z: 1.3, yaw: -Math.PI / 2, hold: 0.4, climb: true },
  { x: 4.7, z: 1.35, floor: 3, yaw: Math.PI, hold: 0.2 },
  { station: "12", hold: 2.1 },
  { x: 4.7, z: 2.5, floor: 3, yaw: Math.PI, hold: 0.2 },
  { station: "04", hold: 2.0 },
  { station: "05", hold: 2.1 },
  { x: 7.3, z: 5.5, floor: 3, yaw: -Math.PI / 2, hold: 0.25 },
  { station: "07", hold: 2.1 },
  { x: 1.5, z: 1.3, floor: 3, yaw: Math.PI, hold: 0.3 },
  { floor: 4, x: 1.6, z: 1.5, yaw: -0.4, hold: 0.4, climb: true },
  { station: "09", hold: 2.2 },
  { station: "10", hold: 2.3 },
];

const canvas = document.getElementById("view");
const minimap = document.getElementById("minimap");
const miniCtx = minimap.getContext("2d");

const state = {
  started: false,
  touring: false,
  tourIndex: 0,
  tourWait: 0,
  floor: 1,
  x: 4.7,
  z: 1.35,
  y: 0,
  yaw: Math.PI,
  pitch: 0.02,
  keys: new Set(),
  stick: { x: 0, y: 0, active: false, id: null },
  look: { active: false, id: null, lx: 0, ly: 0 },
  photoBlend: 0,
  station: null,
  space: "door1c",
  loaded: 0,
};

let renderer, scene, camera, clock;
const colliders = [];
const photoTextures = {};
const markers = [];

function floorY(floor) {
  return (floor - 1) * FLOOR_H;
}

function roomsOn(floor) {
  return ROOMS.filter((r) => r.floor === floor);
}

function inRect(x, z, r, pad = 0) {
  return x >= r.x + pad && x <= r.x + r.w - pad && z >= r.z + pad && z <= r.z + r.d - pad;
}

function walkable(x, z, floor) {
  const rooms = roomsOn(floor);
  if (!rooms.some((r) => inRect(x, z, r, 0.2))) return false;
  for (const c of colliders) {
    if (c.floor !== floor) continue;
    if (x > c.x - RADIUS && x < c.x + c.w + RADIUS && z > c.z - RADIUS && z < c.z + c.d + RADIUS) return false;
  }
  return true;
}

function nearestStation() {
  let best = null;
  let bestD = 1.15;
  for (const s of STATIONS) {
    if (s.floor !== state.floor) continue;
    const d = Math.hypot(s.x - state.x, s.z - state.z);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

function angDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function makeCanvasTexture(draw, w = 256, h = 256) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function tileTexture(base, line) {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = line;
    ctx.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      const p = (i * w) / 4;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(w, p);
      ctx.stroke();
    }
  });
}

function ceilingTexture() {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#f3f1ea";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d5d1c6";
    ctx.lineWidth = 4;
    for (let i = 0; i <= 4; i++) {
      const p = (i * w) / 4;
      ctx.strokeRect(p, 0, 0.1, h);
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(w, p);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, h);
      ctx.stroke();
    }
  });
}

function addBox(parent, w, h, d, x, y, z, mat, floor, collide = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  if (collide) colliders.push({ floor, x: x - w / 2, z: z - d / 2, w, d });
  return mesh;
}

function wallMat(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0.02, side: THREE.DoubleSide });
}

function addWalls(group, room, y0, height, mat, openings) {
  const t = 0.1;
  const segs = [
    { x: room.x + room.w / 2, z: room.z, w: room.w, d: t, side: "n" },
    { x: room.x + room.w / 2, z: room.z + room.d, w: room.w, d: t, side: "s" },
    { x: room.x, z: room.z + room.d / 2, w: t, d: room.d, side: "w" },
    { x: room.x + room.w, z: room.z + room.d / 2, w: t, d: room.d, side: "e" },
  ];
  for (const s of segs) {
    const gaps = openings.filter((o) => o.side === s.side);
    if (!gaps.length) {
      addBox(group, s.w, height, s.d, s.x, y0 + height / 2, s.z, mat, room.floor, false);
      continue;
    }
    if (s.side === "n" || s.side === "s") {
      let cursor = room.x;
      const sorted = gaps.slice().sort((a, b) => a.at - b.at);
      for (const g of sorted) {
        const left = g.at - g.w / 2;
        const span = left - cursor;
        if (span > 0.05) addBox(group, span, height, t, cursor + span / 2, y0 + height / 2, s.z, mat, room.floor, false);
        addBox(group, g.w, height - 2.05, t, g.at, y0 + 2.05 + (height - 2.05) / 2, s.z, mat, room.floor, false);
        cursor = g.at + g.w / 2;
      }
      const rest = room.x + room.w - cursor;
      if (rest > 0.05) addBox(group, rest, height, t, cursor + rest / 2, y0 + height / 2, s.z, mat, room.floor, false);
    } else {
      let cursor = room.z;
      const sorted = gaps.slice().sort((a, b) => a.at - b.at);
      for (const g of sorted) {
        const near = g.at - g.w / 2;
        const span = near - cursor;
        if (span > 0.05) addBox(group, t, height, span, s.x, y0 + height / 2, cursor + span / 2, mat, room.floor, false);
        addBox(group, t, height - 2.05, g.w, s.x, y0 + 2.05 + (height - 2.05) / 2, g.at, mat, room.floor, false);
        cursor = g.at + g.w / 2;
      }
      const rest = room.z + room.d - cursor;
      if (rest > 0.05) addBox(group, t, height, rest, s.x, y0 + height / 2, cursor + rest / 2, mat, room.floor, false);
    }
  }
}

function addPhotoPanel(group, tex, x, y, z, yaw, w = 1.7, h = 1.25) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = yaw;
  group.add(mesh);
  const frame = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 0.08, h + 0.08),
    new THREE.MeshBasicMaterial({ color: 0x1b140c })
  );
  frame.position.set(x, y, z);
  frame.rotation.y = yaw;
  frame.translateZ(-0.01);
  group.add(frame);
  return mesh;
}

function buildSuite(group, room, y0, kind) {
  const wall = wallMat(kind === "A" ? 0xf3efe4 : 0xf4f0e6);
  const floorTex = tileTexture("#eceae4", "#d5d2ca");
  floorTex.repeat.set(room.w / 1.2, room.d / 1.2);
  const ceilTex = ceilingTexture();
  ceilTex.repeat.set(room.w / 1.6, room.d / 1.6);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(room.w, room.d),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, side: THREE.DoubleSide })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(room.x + room.w / 2, y0 + 0.01, room.z + room.d / 2);
  group.add(floor);
  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(room.w, room.d),
    new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.9, side: THREE.DoubleSide })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(room.x + room.w / 2, y0 + 2.55, room.z + room.d / 2);
  group.add(ceil);

  const openings = [
    { side: "n", at: 4.7, w: 1.2 },
    { side: "e", at: 5.7, w: 1.05 },
  ];
  addWalls(group, room, y0, 2.55, wall, openings);
  addBox(group, 0.92, 2.05, 0.05, 4.7, y0 + 1.02, room.z + 0.04, wallMat(0x8d2430), room.floor, false);
  addBox(group, 1.15, 0.72, 0.06, room.x + 0.08, y0 + 1.55, room.z + 1.7, wallMat(0xd7e4ea), room.floor, false);

  if (kind === "A") {
    addBox(group, 1.7, 0.74, 0.52, room.x + 0.95, y0 + 0.37, room.z + 1.55, wallMat(0xe7dcc4), room.floor, true);
    addBox(group, 0.42, 0.82, 0.42, room.x + 1.15, y0 + 0.41, room.z + 2.2, wallMat(0x2a2a2a), room.floor, true);
    addBox(group, 0.5, 1.95, 1.25, room.x + 0.32, y0 + 0.98, room.z + 4.15, wallMat(0xe4d3a4), room.floor, true);
    addBox(group, 1.5, 0.46, 2.0, room.x + 3.85, y0 + 0.28, room.z + 4.15, wallMat(0xf7f4ee), room.floor, true);
    addBox(group, 0.62, 0.22, 0.42, room.x + 4.35, y0 + 2.2, room.z + 0.28, wallMat(0xf4f4f4), room.floor, false);
  } else {
    addBox(group, 1.5, 0.42, 2.0, room.x + 0.95, y0 + 0.26, room.z + 4.15, wallMat(0x2c4d86), room.floor, true);
    addBox(group, 1.35, 0.74, 0.52, room.x + 3.55, y0 + 0.37, room.z + 5.05, wallMat(0x6b4a32), room.floor, true);
    addBox(group, 0.48, 1.95, 1.2, room.x + 4.48, y0 + 0.98, room.z + 1.55, wallMat(0x8a5a32), room.floor, true);
    addBox(group, 0.7, 0.55, 0.28, room.x + 3.4, y0 + 1.85, room.z + 5.35, wallMat(0xe8d7b0), room.floor, false);
  }
}

function buildBath(group, room, y0) {
  const wallTex = tileTexture("#f4f6f7", "#d5dbe0");
  wallTex.repeat.set(2, 2);
  const wall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.45 });
  const floorTex = tileTexture("#e7eef2", "#cfd8de");
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(room.w, room.d), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.4 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(room.x + room.w / 2, y0 + 0.01, room.z + room.d / 2);
  group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(room.w, room.d), wallMat(0xf7f7f7));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(room.x + room.w / 2, y0 + 2.4, room.z + room.d / 2);
  group.add(ceil);
  addWalls(group, room, y0, 2.4, wall, [{ side: "w", at: 5.7, w: 1.05 }]);
  addBox(group, 0.4, 0.4, 0.52, room.x + 0.7, y0 + 0.24, room.z + 3.05, wallMat(0xf4f1ea), room.floor, true);
  addBox(group, 0.34, 0.12, 0.42, room.x + 0.7, y0 + 0.5, room.z + 3.05, wallMat(0xf7f4ee), room.floor, false);
  addBox(group, 0.46, 0.72, 0.4, room.x + 2.5, y0 + 0.36, room.z + 3.15, wallMat(0xf3efe6), room.floor, true);
  addBox(group, 0.5, 0.62, 0.06, room.x + 2.5, y0 + 1.45, room.z + 3.58, wallMat(0xd5dde3), room.floor, false);
}

function buildHall(group, room, y0, doorLabel) {
  const floorTex = tileTexture("#e8e4dc", "#d2cdc3");
  floorTex.repeat.set(6, 1.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(room.w, room.d), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(room.x + room.w / 2, y0 + 0.01, room.z + room.d / 2);
  group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(room.w, room.d), new THREE.MeshStandardMaterial({ map: ceilingTexture(), roughness: 0.9 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(room.x + room.w / 2, y0 + 2.5, room.z + room.d / 2);
  group.add(ceil);
  addWalls(group, room, y0, 2.5, wallMat(0xf1eee6), [
    { side: "s", at: 4.7, w: 1.2 },
    { side: "w", at: 1.3, w: 1.3 },
  ]);
  const label = makeLabel(doorLabel);
  label.position.set(3.7, y0 + 2.2, room.z + 0.16);
  group.add(label);
}

function makeLabel(text) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(0,0,0,0)";
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, 128, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  return mesh;
}

function buildStairs(group, floor, y0) {
  const depth = floor === 2 ? 5.2 : 2.95;
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, depth), wallMat(0xe4ddd2));
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(1.35, y0 + 0.015, depth / 2);
  group.add(floorMesh);
  const steps = floor === 2 ? 12 : 8;
  for (let i = 0; i < steps; i++) {
    const rise = 0.15;
    addBox(group, 1.2, rise, 0.26, 1.15, y0 + rise / 2 + i * rise, 0.38 + i * 0.24, wallMat(0xcfc6b8), floor, false);
  }
  addBox(group, 0.05, 0.92, 0.05, 1.82, y0 + 0.62, 0.55, wallMat(0x2a2a2a), floor, false);
  addBox(group, 0.05, 0.92, 0.05, 1.82, y0 + 1.05, 1.55, wallMat(0x2a2a2a), floor, false);
  addBox(group, 0.05, 0.92, 0.05, 1.82, y0 + 1.45, 2.45, wallMat(0x2a2a2a), floor, false);
  addBox(group, 0.04, 0.04, 2.2, 1.82, y0 + 1.15, 1.5, wallMat(0x222222), floor, false);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2.7, depth), wallMat(0xf3f0e8));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(1.35, y0 + 2.52, depth / 2);
  group.add(ceil);
  if (floor === 2) {
    addBox(group, 0.46, 1.28, 0.46, 5.55, y0 + 0.64, 2.15, wallMat(0x2c2c2c), floor, true);
    addBox(group, 0.5, 0.08, 0.5, 5.55, y0 + 1.32, 2.15, wallMat(0x171717), floor, false);
    addBox(group, 0.08, 0.78, 1.15, 6.9, y0 + 1.48, 2.35, wallMat(0xc5d7e2), floor, false);
    addBox(group, 0.04, 0.9, 2.4, 2.78, y0 + 0.7, 2.5, wallMat(0x2f2f2f), floor, false);
  }
}

function buildRoof(group, y0) {
  const room = ROOMS.find((r) => r.id === "roof");
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(room.w, room.d), wallMat(0x2f8a62));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(room.w / 2, y0 + 0.01, room.d / 2);
  group.add(floor);
  const roof = new THREE.Mesh(
    new THREE.PlaneGeometry(room.w, room.d),
    new THREE.MeshStandardMaterial({ color: 0xb7c0c4, metalness: 0.35, roughness: 0.45, side: THREE.DoubleSide })
  );
  roof.rotation.x = Math.PI / 2;
  roof.position.set(room.w / 2, y0 + 2.7, room.d / 2);
  group.add(roof);
  addWalls(group, room, y0, 2.5, wallMat(0xc5ced1), [{ side: "w", at: 1.3, w: 1.3 }]);
  addBox(group, 0.72, 0.95, 0.7, 10.3, y0 + 0.48, 6.3, wallMat(0xf4f4f4), 4, true);
  addBox(group, 0.72, 0.95, 0.7, 11.2, y0 + 0.48, 6.3, wallMat(0xf7f7f7), 4, true);
  addBox(group, 0.55, 0.85, 0.5, 9.4, y0 + 0.43, 6.2, wallMat(0xd9dee2), 4, true);
  addBox(group, 3.6, 0.04, 0.04, 5.0, y0 + 1.75, 2.4, wallMat(0x888888), 4, false);
  addBox(group, 0.08, 0.7, 0.5, 3.8, y0 + 1.35, 2.4, wallMat(0x222222), 4, false);
  addBox(group, 0.08, 0.65, 0.45, 4.7, y0 + 1.32, 2.4, wallMat(0xf2f2f2), 4, false);
  addBox(group, 0.08, 0.7, 0.5, 5.6, y0 + 1.35, 2.4, wallMat(0x333333), 4, false);
}

function buildWorld() {
  const root = new THREE.Group();
  scene.add(root);

  const suiteA = ROOMS.find((r) => r.id === "suiteA");
  const suiteB = ROOMS.find((r) => r.id === "suiteB");
  const bathA = ROOMS.find((r) => r.id === "bathA");
  const bathB = ROOMS.find((r) => r.id === "bathB");
  const hall1 = ROOMS.find((r) => r.id === "hall1");
  const hall3 = ROOMS.find((r) => r.id === "hall3");

  buildHall(root, hall1, floorY(1), "1C");
  buildSuite(root, suiteA, floorY(1), "A");
  buildBath(root, bathA, floorY(1));
  buildStairs(root, 1, floorY(1));

  buildStairs(root, 2, floorY(2));
  const land = ROOMS.find((r) => r.id === "land2");
  const landFloor = new THREE.Mesh(new THREE.PlaneGeometry(land.w, land.d), wallMat(0xe7e0d4));
  landFloor.rotation.x = -Math.PI / 2;
  landFloor.position.set(land.w / 2, floorY(2) + 0.01, land.d / 2);
  root.add(landFloor);
  addWalls(root, land, floorY(2), 2.5, wallMat(0xf0ebe2), [{ side: "w", at: 2.2, w: 2.4 }]);
  const landCeil = new THREE.Mesh(new THREE.PlaneGeometry(land.w, land.d), wallMat(0xf3f0e8));
  landCeil.rotation.x = Math.PI / 2;
  landCeil.position.set(land.w / 2, floorY(2) + 2.48, land.d / 2);
  root.add(landCeil);

  buildHall(root, hall3, floorY(3), "3C");
  buildSuite(root, suiteB, floorY(3), "B");
  buildBath(root, bathB, floorY(3));
  buildStairs(root, 3, floorY(3));

  buildRoof(root, floorY(4));
  buildStairs(root, 4, floorY(4));

  for (const s of STATIONS) {
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.24, 24),
      new THREE.MeshBasicMaterial({ color: 0xe8b15a, side: THREE.DoubleSide })
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.set(s.x, floorY(s.floor) + 0.03, s.z);
    root.add(marker);
    markers.push(marker);
  }
}

function placePhotoPanels() {
  const root = scene;
  const panels = [
    { photo: "01", x: 5.35, y: floorY(1) + 1.5, z: 7.82, yaw: Math.PI, w: 1.9, h: 1.4 },
    { photo: "02", x: 3.12, y: floorY(1) + 1.5, z: 4.35, yaw: Math.PI / 2, w: 1.8, h: 1.35 },
    { photo: "03", x: 7.68, y: floorY(1) + 1.5, z: 5.35, yaw: -Math.PI / 2, w: 1.8, h: 1.35 },
    { photo: "06", x: 8.95, y: floorY(1) + 1.42, z: 7.72, yaw: Math.PI, w: 1.7, h: 1.28 },
    { photo: "11", x: 4.7, y: floorY(1) + 1.48, z: 2.26, yaw: Math.PI, w: 1.2, h: 1.55 },
    { photo: "08", x: 6.86, y: floorY(2) + 1.55, z: 3.7, yaw: -Math.PI / 2, w: 1.55, h: 1.18 },
    { photo: "05", x: 5.35, y: floorY(3) + 1.5, z: 7.82, yaw: Math.PI, w: 1.9, h: 1.4 },
    { photo: "04", x: 3.12, y: floorY(3) + 1.5, z: 4.45, yaw: Math.PI / 2, w: 1.8, h: 1.35 },
    { photo: "07", x: 8.95, y: floorY(3) + 1.42, z: 7.72, yaw: Math.PI, w: 1.7, h: 1.28 },
    { photo: "12", x: 4.7, y: floorY(3) + 1.48, z: 2.26, yaw: Math.PI, w: 1.2, h: 1.55 },
    { photo: "09", x: 5.4, y: floorY(4) + 1.55, z: 0.14, yaw: 0, w: 2.2, h: 1.6 },
    { photo: "10", x: 12.26, y: floorY(4) + 1.55, z: 3.8, yaw: -Math.PI / 2, w: 2.2, h: 1.6 },
  ];
  for (const p of panels) {
    addPhotoPanel(root, photoTextures[p.photo], p.x, p.y, p.z, p.yaw, p.w, p.h);
  }
}

function currentSpace() {
  const rooms = roomsOn(state.floor).filter((r) => inRect(state.x, state.z, r, 0.02));
  const preferred = ["bathA", "bathB", "suiteA", "suiteB", "door1c", "door3c", "roof", "land2", "stair1", "stair2", "stair3", "stair4", "hall1", "hall3"];
  for (const id of preferred) {
    const hit = rooms.find((r) => r.id === id);
    if (hit) {
      if (hit.id === "roof") return state.x > 7 ? "roofWash" : "roofDry";
      if (hit.id.startsWith("stair") || hit.id === "land2") return "stairs";
      if (hit.id.startsWith("hall")) return state.floor === 1 ? "door1c" : "door3c";
      return hit.id;
    }
  }
  return state.space;
}

function setFloor(floor, x, z, yaw) {
  state.floor = floor;
  state.x = x;
  state.z = z;
  state.y = floorY(floor);
  if (yaw != null) state.yaw = yaw;
  syncFloorButtons();
}

function syncFloorButtons() {
  document.querySelectorAll("#floors button").forEach((btn) => {
    btn.setAttribute("aria-selected", String(Number(btn.dataset.floor) === state.floor));
  });
  document.getElementById("minimap-floor").textContent = state.floor === 4 ? "頂樓 4" : state.floor + " 樓示意";
}

function goSpace(id) {
  const space = SPACES.find((s) => s.id === id);
  const station = STATIONS.find((s) => s.photo === space.photo);
  stopTour();
  setFloor(station.floor, station.x, station.z, station.yaw);
  state.pitch = station.pitch;
  state.space = id;
}

function updatePhoto() {
  const station = nearestStation();
  state.station = station;
  const layer = document.getElementById("photo-layer");
  const img = document.getElementById("photo-img");
  const cap = document.getElementById("photo-caption");
    if (!state.started || !station) {
    state.photoBlend = Math.max(0, state.photoBlend - 0.28);
  } else {
    const facing = Math.abs(angDiff(state.yaw, station.yaw));
    const dist = Math.hypot(station.x - state.x, station.z - state.z);
    const want = dist < 0.9 && facing < 0.42 ? 1 : 0;
    state.photoBlend += (want - state.photoBlend) * 0.42;
    if (img.dataset.photo !== station.photo) {
      img.src = PHOTOS[station.photo].src;
      img.alt = PHOTOS[station.photo].title;
      img.dataset.photo = station.photo;
    }
    const yawOff = angDiff(state.yaw, station.yaw);
    const pitchOff = state.pitch - station.pitch;
    img.style.objectPosition = `${50 + yawOff * 28}% ${50 - pitchOff * 34}%`;
    img.style.transform = `scale(${1.08 + Math.min(dist, 0.8) * 0.04})`;
    cap.textContent = window.matchMedia("(max-width:700px)").matches
      ? "實拍 · " + PHOTOS[station.photo].title
      : "實拍 · " + PHOTOS[station.photo].title + " · 拖曳可稍微環顧，走動會回到立體示意空間";
  }
  if (state.photoBlend > 0.04) {
    layer.hidden = false;
    layer.style.opacity = String(Math.min(1, state.photoBlend));
  } else {
    layer.hidden = true;
  }
  document.getElementById("btn-photo").disabled = !station;
}

function drawMinimap() {
  const w = minimap.width;
  const h = minimap.height;
  miniCtx.clearRect(0, 0, w, h);
  miniCtx.fillStyle = "#0b2744";
  miniCtx.fillRect(0, 0, w, h);

  const rooms = roomsOn(state.floor);
  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
  for (const r of rooms) {
    minX = Math.min(minX, r.x);
    minZ = Math.min(minZ, r.z);
    maxX = Math.max(maxX, r.x + r.w);
    maxZ = Math.max(maxZ, r.z + r.d);
  }
  const pad = 16;
  const sx = (w - pad * 2) / Math.max(0.1, maxX - minX);
  const sz = (h - pad * 2) / Math.max(0.1, maxZ - minZ);
  const s = Math.min(sx, sz);
  const ox = (w - (maxX - minX) * s) / 2;
  const oz = (h - (maxZ - minZ) * s) / 2;
  const X = (x) => ox + (x - minX) * s;
  const Z = (z) => oz + (z - minZ) * s;

  for (const r of rooms) {
    miniCtx.fillStyle = r.kind === "bath" ? "#1d4f78" : r.kind === "roof" ? "#1f6a52" : r.kind === "stair" ? "#355f86" : "#18456c";
    miniCtx.strokeStyle = "#d7e7f7";
    miniCtx.lineWidth = 1.5;
    miniCtx.fillRect(X(r.x), Z(r.z), r.w * s, r.d * s);
    miniCtx.strokeRect(X(r.x), Z(r.z), r.w * s, r.d * s);
    if (r.kind !== "door" && r.id !== "stair1" && r.id !== "stair2" && r.id !== "stair3" && r.id !== "stair4" && r.w * s > 42) {
      miniCtx.fillStyle = "#e7f1fb";
      miniCtx.font = "10px sans-serif";
      miniCtx.fillText(r.name, X(r.x) + 4, Z(r.z) + 12);
    }
  }

  const cx = X(state.x);
  const cz = Z(state.z);
  const dirx = -Math.sin(state.yaw);
  const dirz = -Math.cos(state.yaw);
  miniCtx.fillStyle = "rgba(232,177,90,.28)";
  miniCtx.beginPath();
  miniCtx.moveTo(cx, cz);
  miniCtx.arc(cx, cz, 18, Math.atan2(dirz, dirx) - 0.5, Math.atan2(dirz, dirx) + 0.5);
  miniCtx.closePath();
  miniCtx.fill();
  miniCtx.fillStyle = "#ffd27a";
  miniCtx.beginPath();
  miniCtx.arc(cx, cz, 4.5, 0, Math.PI * 2);
  miniCtx.fill();
  miniCtx.strokeStyle = "#fff4d8";
  miniCtx.lineWidth = 2;
  miniCtx.beginPath();
  miniCtx.moveTo(cx, cz);
  miniCtx.lineTo(cx + dirx * 14, cz + dirz * 14);
  miniCtx.stroke();

  miniCtx.fillStyle = "#f0c98a";
  miniCtx.font = "bold 12px sans-serif";
  miniCtx.fillText("示意", 8, h - 8);
}

function updateHud() {
  state.space = currentSpace();
  const space = SPACES.find((s) => s.id === state.space);
  document.getElementById("place-label").textContent = space ? space.label : "示意空間";
  document.querySelectorAll("#spaces button").forEach((btn) => {
    btn.setAttribute("aria-current", btn.dataset.space === state.space ? "true" : "false");
  });
  const station = state.station;
  document.getElementById("hint").textContent = station
    ? "已靠近拍攝點，面向照片可看實拍"
    : "拖曳畫面可環顧，走動可換空間";
}

function tryMove(nx, nz) {
  if (walkable(nx, state.z, state.floor)) state.x = nx;
  if (walkable(state.x, nz, state.floor)) state.z = nz;
}

function stepTour(dt) {
  if (!state.touring) return;
  const step = TOUR[state.tourIndex];
  if (!step) {
    stopTour();
    return;
  }
  if (step.station) {
    const st = STATIONS.find((s) => s.id === step.station);
    if (state.floor !== st.floor) setFloor(st.floor, state.x, state.z, state.yaw);
    const dx = st.x - state.x;
    const dz = st.z - state.z;
    const dist = Math.hypot(dx, dz);
    const yawD = angDiff(st.yaw, state.yaw);
    if (dist > 0.08) {
      const sp = Math.min(dist, SPEED * dt);
      tryMove(state.x + (dx / dist) * sp, state.z + (dz / dist) * sp);
      state.yaw += angDiff(Math.atan2(-dx, -dz), state.yaw) * Math.min(1, dt * 3);
    } else {
      state.x = st.x;
      state.z = st.z;
      state.yaw += yawD * Math.min(1, dt * 4);
      state.pitch += (st.pitch - state.pitch) * Math.min(1, dt * 4);
      if (Math.abs(yawD) < 0.05) {
        state.tourWait += dt;
        if (state.tourWait >= step.hold) {
          state.tourWait = 0;
          state.tourIndex += 1;
        }
      }
    }
    return;
  }
  if (step.floor && step.floor !== state.floor) {
    setFloor(step.floor, step.x ?? state.x, step.z ?? state.z, step.yaw ?? state.yaw);
  }
  const tx = step.x ?? state.x;
  const tz = step.z ?? state.z;
  const dx = tx - state.x;
  const dz = tz - state.z;
  const dist = Math.hypot(dx, dz);
  if (dist > 0.08) {
    const sp = Math.min(dist, SPEED * dt);
    tryMove(state.x + (dx / dist) * sp, state.z + (dz / dist) * sp);
    if (step.yaw != null) state.yaw += angDiff(step.yaw, state.yaw) * Math.min(1, dt * 3);
  } else {
    state.tourWait += dt;
    if (state.tourWait >= (step.hold || 0.2)) {
      state.tourWait = 0;
      state.tourIndex += 1;
    }
  }
}

function stopTour() {
  state.touring = false;
  state.tourWait = 0;
  document.getElementById("btn-tour").textContent = "自動導覽";
}

function startTour() {
  state.touring = true;
  state.tourIndex = 0;
  state.tourWait = 0;
  document.getElementById("btn-tour").textContent = "停止導覽";
  const first = STATIONS.find((s) => s.id === "11");
  setFloor(1, first.x, first.z, first.yaw);
  state.pitch = first.pitch;
}

function applyInput(dt) {
  if (state.touring) return;
  let ix = 0;
  let iz = 0;
  if (state.keys.has("KeyW") || state.keys.has("ArrowUp")) iz -= 1;
  if (state.keys.has("KeyS") || state.keys.has("ArrowDown")) iz += 1;
  if (state.keys.has("KeyA") || state.keys.has("ArrowLeft")) ix -= 1;
  if (state.keys.has("KeyD") || state.keys.has("ArrowRight")) ix += 1;
  ix += state.stick.x;
  iz += state.stick.y;
  const len = Math.hypot(ix, iz);
  if (len > 0.08) {
    ix /= Math.max(1, len);
    iz /= Math.max(1, len);
    const sin = Math.sin(state.yaw);
    const cos = Math.cos(state.yaw);
    const wx = ix * cos + iz * sin;
    const wz = -ix * sin + iz * cos;
    tryMove(state.x + wx * SPEED * dt, state.z + wz * SPEED * dt);
  }
  if (state.keys.has("KeyQ")) state.yaw += 1.4 * dt;
  if (state.keys.has("KeyE")) state.yaw -= 1.4 * dt;
}

function bindUi() {
  const spaces = document.getElementById("spaces");
  for (const s of SPACES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.space = s.id;
    btn.textContent = s.label;
    btn.addEventListener("click", () => goSpace(s.id));
    spaces.appendChild(btn);
  }

  document.getElementById("btn-enter").addEventListener("click", () => {
    state.started = true;
    document.getElementById("start").hidden = true;
  });
  document.getElementById("btn-tour").addEventListener("click", () => {
    if (state.touring) stopTour();
    else startTour();
  });
  document.getElementById("btn-photo").addEventListener("click", () => {
    const st = nearestStation() || STATIONS.find((s) => s.space === state.space);
    if (!st) return;
    stopTour();
    setFloor(st.floor, st.x, st.z, st.yaw);
    state.pitch = st.pitch;
  });
  document.getElementById("btn-info").addEventListener("click", () => {
    document.getElementById("sheet").hidden = false;
    document.getElementById("btn-info").setAttribute("aria-expanded", "true");
  });
  document.getElementById("btn-close-sheet").addEventListener("click", () => {
    document.getElementById("sheet").hidden = true;
    document.getElementById("btn-info").setAttribute("aria-expanded", "false");
  });
  document.querySelectorAll("#floors button").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopTour();
      const floor = Number(btn.dataset.floor);
      const spawn = floor === 1 ? STATIONS[0] : floor === 2 ? STATIONS.find((s) => s.photo === "08") : floor === 3 ? STATIONS.find((s) => s.photo === "12") : STATIONS.find((s) => s.photo === "09");
      setFloor(floor, spawn.x, spawn.z, spawn.yaw);
      state.pitch = spawn.pitch;
    });
  });

  window.addEventListener("keydown", (e) => {
    state.keys.add(e.code);
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) stopTour();
    if (e.code === "Escape") stopTour();
  });
  window.addEventListener("keyup", (e) => state.keys.delete(e.code));

  const stick = document.getElementById("stick");
  const knob = document.getElementById("stick-knob");
  function setStick(clientX, clientY) {
    const r = stick.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let dx = (clientX - cx) / (r.width / 2);
    let dy = (clientY - cy) / (r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    state.stick.x = dx;
    state.stick.y = dy;
    knob.style.transform = `translate(${dx * 28}px, ${dy * 28}px)`;
  }
  stick.addEventListener("pointerdown", (e) => {
    state.stick.active = true;
    state.stick.id = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    setStick(e.clientX, e.clientY);
    stopTour();
  });
  stick.addEventListener("pointermove", (e) => {
    if (state.stick.active && e.pointerId === state.stick.id) setStick(e.clientX, e.clientY);
  });
  function endStick(e) {
    if (e.pointerId !== state.stick.id) return;
    state.stick.active = false;
    state.stick.x = 0;
    state.stick.y = 0;
    knob.style.transform = "";
  }
  stick.addEventListener("pointerup", endStick);
  stick.addEventListener("pointercancel", endStick);

  canvas.addEventListener("pointerdown", (e) => {
    if (e.target !== canvas) return;
    state.look.active = true;
    state.look.id = e.pointerId;
    state.look.lx = e.clientX;
    state.look.ly = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    stopTour();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!state.look.active || e.pointerId !== state.look.id) return;
    const dx = e.clientX - state.look.lx;
    const dy = e.clientY - state.look.ly;
    state.look.lx = e.clientX;
    state.look.ly = e.clientY;
    state.yaw -= dx * 0.005;
    state.pitch -= dy * 0.004;
    state.pitch = Math.max(-0.7, Math.min(0.55, state.pitch));
  });
  function endLook(e) {
    if (e.pointerId === state.look.id) state.look.active = false;
  }
  canvas.addEventListener("pointerup", endLook);
  canvas.addEventListener("pointercancel", endLook);

  window.addEventListener("resize", resize);
}

function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(1, h);
  camera.fov = camera.aspect < 0.8 ? 92 : 68;
  camera.updateProjectionMatrix();
}

function loadPhotos() {
  const loader = new THREE.TextureLoader();
  const ids = Object.keys(PHOTOS);
  return Promise.all(
    ids.map(
      (id) =>
        new Promise((resolve, reject) => {
          loader.load(
            PHOTOS[id].src,
            (tex) => {
              tex.colorSpace = THREE.SRGBColorSpace;
              photoTextures[id] = tex;
              state.loaded += 1;
              resolve();
            },
            undefined,
            reject
          );
        })
    )
  );
}

function tick() {
  const dt = Math.min(0.05, clock.getDelta());
  if (state.started) {
    applyInput(dt);
    stepTour(dt);
  }
  state.y = floorY(state.floor);
  camera.position.set(state.x, state.y + EYE, state.z);
  camera.rotation.order = "YXZ";
  camera.rotation.y = state.yaw;
  camera.rotation.x = state.pitch;
  updatePhoto();
  updateHud();
  drawMinimap();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

async function main() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (err) {
    document.getElementById("error").hidden = false;
    document.getElementById("error").textContent = "這個瀏覽器無法開啟立體畫面。";
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9d3c7);
  scene.fog = new THREE.Fog(0xd9d3c7, 22, 42);
  camera = new THREE.PerspectiveCamera(68, 1, 0.08, 60);
  clock = new THREE.Clock();

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc8c2b6, 1.25));
  const sun = new THREE.DirectionalLight(0xffffff, 0.85);
  sun.position.set(4, 10, 2);
  scene.add(sun);
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  document.getElementById("loading").hidden = false;
  try {
    await loadPhotos();
  } catch (err) {
    document.getElementById("loading").hidden = true;
    document.getElementById("error").hidden = false;
    document.getElementById("error").textContent = "實拍照片載入失敗。";
    return;
  }
  document.getElementById("loading").hidden = true;

  buildWorld();
  placePhotoPanels();
  bindUi();
  resize();
  syncFloorButtons();
  tick();
}

main();
