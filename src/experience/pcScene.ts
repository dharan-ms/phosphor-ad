import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { MEDIA } from "../lib/media";
import { smoothstep } from "../lib/text";

type ScreenMode = "load" | "logo" | "coin";

export type PcSceneApi = {
  setProgress: (p: number) => void;
  resize: () => void;
  dispose: () => void;
};

export async function createPcScene(
  canvas: HTMLCanvasElement,
  stageEl: HTMLElement,
  reducedMotion: boolean,
): Promise<PcSceneApi> {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight(0xffe1c4, 2.4);
  key.position.set(-1.6, 2.4, 2.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a3d, 2.2);
  rim.position.set(2.2, 1.2, -1.8);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xff9d5c, 0.6);
  fill.position.set(1.5, -0.4, 2);
  scene.add(fill);
  scene.add(new THREE.AmbientLight(0x6b3a20, 0.6));

  const pc = new THREE.Group();
  pc.rotation.order = "YXZ";
  scene.add(pc);
  const raw = new THREE.Group();
  raw.position.set(0.004, -0.2985, -0.045);
  pc.add(raw);

  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 640;
  screenCanvas.height = 400;
  const sctx = screenCanvas.getContext("2d")!;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = 4;

  const screenGeo = new THREE.PlaneGeometry(0.43, 0.252, 24, 16);
  const v0 = -0.01;
  const pos = screenGeo.attributes.position as THREE.BufferAttribute;
  const nrm = screenGeo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / 0.215;
    const v = pos.getY(i) / 0.126;
    const z =
      0.0958 - 0.66 * u * u - 0.87 * (v + v0 + 0.028) * (v + v0 + 0.028) + 0.0035;
    pos.setZ(i, z);
  }
  screenGeo.computeVertexNormals();
  // push along normal slightly for dome feel already baked in z
  void nrm;

  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex,
    transparent: true,
    toneMapped: false,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.rotation.x = -0.199;
  screenMesh.translateY(v0);
  raw.add(screenMesh);

  const screenLight = new THREE.PointLight(0xff6a1a, 0.45, 1.4, 1.6);
  raw.add(screenLight);

  // Floppy
  const floppyGeo = new THREE.BoxGeometry(0.112, 0.0045, 0.116);
  const floppyMat = new THREE.MeshStandardMaterial({
    color: 0x1c1a19,
    roughness: 0.55,
  });
  const floppy = new THREE.Mesh(floppyGeo, floppyMat);
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 256;
  labelCanvas.height = 256;
  const lctx = labelCanvas.getContext("2d")!;
  lctx.fillStyle = "#ff8a3d";
  lctx.fillRect(20, 20, 216, 160);
  lctx.fillStyle = "#f2ede6";
  lctx.fillRect(20, 20, 216, 36);
  lctx.fillStyle = "#101010";
  lctx.font = "700 22px Sometype Mono, monospace";
  lctx.fillText("PHOSPHOR", 40, 46);
  lctx.fillStyle = "#f2ede6";
  lctx.font = "500 20px Sometype Mono, monospace";
  lctx.fillText("WORLD_01", 40, 90);
  lctx.fillText("64K  OPEN", 40, 120);
  lctx.fillStyle = "#8a8680";
  lctx.fillRect(20, 190, 216, 46);
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const labelMat = new THREE.MeshBasicMaterial({ map: labelTex });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), labelMat);
  label.rotation.x = -Math.PI / 2;
  label.rotation.z = Math.PI;
  label.position.y = 0.0026;
  floppy.add(label);
  raw.add(floppy);

  // Coin slot
  const slotBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.004, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x8d877f, roughness: 0.45 }),
  );
  const slotHole = new THREE.Mesh(
    new THREE.BoxGeometry(0.092, 0.005, 0.011),
    new THREE.MeshStandardMaterial({ color: 0x050505 }),
  );
  slotHole.position.y = 0.002;
  const coinSlot = new THREE.Group();
  coinSlot.add(slotBezel, slotHole);
  raw.add(coinSlot);

  // Coin
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.008, 48),
    new THREE.MeshStandardMaterial({
      color: 0xd4a017,
      metalness: 1,
      roughness: 0.28,
      emissive: 0x3a1200,
    }),
  );
  coin.rotation.x = Math.PI / 2;
  raw.add(coin);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(MEDIA.pcGlb);
  raw.add(gltf.scene);

  // Fit live screen to the darkest / glass-like mesh on the CRT face
  const box = new THREE.Box3().setFromObject(gltf.scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  let glass: THREE.Mesh | null = null;
  let glassScore = -Infinity;
  gltf.scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mb = new THREE.Box3().setFromObject(mesh);
    const ms = mb.getSize(new THREE.Vector3());
    const mc = mb.getCenter(new THREE.Vector3());
    // Prefer a front-facing mid-upper rectangle
    const score =
      ms.x * ms.y -
      Math.abs(mc.x - center.x) * 2 -
      Math.abs(mc.y - (box.min.y + size.y * 0.62)) -
      Math.abs(mc.z - box.max.z) * 0.5;
    if (score > glassScore && ms.x > 0.15 && ms.y > 0.1) {
      glassScore = score;
      glass = mesh;
    }
  });
  if (glass) {
    const gb = new THREE.Box3().setFromObject(glass);
    const gc = gb.getCenter(new THREE.Vector3());
    screenMesh.position.set(gc.x, gc.y, gb.max.z + 0.002);
  } else {
    screenMesh.position.set(0, box.min.y + size.y * 0.62, box.max.z + 0.002);
  }
  screenLight.position.set(
    screenMesh.position.x,
    screenMesh.position.y - 0.05,
    screenMesh.position.z + 0.23,
  );

  // Place coin slot via raycast on top
  const ray = new THREE.Raycaster();
  ray.set(new THREE.Vector3(-0.02, 2, -0.12), new THREE.Vector3(0, -1, 0));
  const hits = ray.intersectObject(gltf.scene, true);
  const topY = hits[0]?.point.y ?? box.max.y;
  coinSlot.position.set(-0.02, topY, -0.12);

  let screenMode: ScreenMode = "load";
  let glitch = 0;
  let lastDraw = 0;
  let visible = true;
  let targetP = 0;
  let cur = { rotY: -0.78, rotX: 0.16, y: 0, scale: 0.94 };
  let floppyProg = 0;
  let coinProg = 0;
  let t0 = performance.now();
  let raf = 0;

  const keys = [
    { p: 0, rotY: -0.78, rotX: 0.16, y: 0, scale: 0.94 },
    { p: 1, rotY: -0.55, rotX: 0.2, y: 0, scale: 1 },
    { p: 2, rotY: 0.38, rotX: 0.12, y: 0, scale: 1 },
    { p: 3, rotY: -0.22, rotX: 0.42, y: -0.02, scale: 1 },
    { p: 4.6, rotY: -1.05, rotX: 0.18, y: 0.2, scale: 0.96 },
  ];

  function sampleKeys(p: number) {
    let a = keys[0];
    let b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (p >= keys[i].p && p <= keys[i + 1].p) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
    const t = a.p === b.p ? 0 : smoothstep((p - a.p) / (b.p - a.p));
    return {
      rotY: a.rotY + (b.rotY - a.rotY) * t,
      rotX: a.rotX + (b.rotX - a.rotX) * t,
      y: a.y + (b.y - a.y) * t,
      scale: a.scale + (b.scale - a.scale) * t,
    };
  }

  function setMode(m: ScreenMode) {
    if (m === screenMode) return;
    screenMode = m;
    glitch = 1;
  }

  function drawScreen(now: number) {
    if (now - lastDraw < 1000 / 24) return;
    lastDraw = now;
    const t = now * 0.001;
    const w = screenCanvas.width;
    const h = screenCanvas.height;
    sctx.clearRect(0, 0, w, h);
    sctx.save();
    roundClip(sctx, 6, 6, w - 12, h - 12, 46);
    const g = sctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7);
    g.addColorStop(0, "#4a1a06");
    g.addColorStop(1, "#120400");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, w, h);
    sctx.fillStyle = "#ffb36b";
    sctx.shadowColor = "#ff5a10";
    sctx.shadowBlur = 14;
    sctx.textBaseline = "alphabetic";

    if (screenMode === "load") {
      sctx.font = "700 42px Sometype Mono, monospace";
      sctx.fillText("> LOAD WORLD", 104, 140);
      sctx.fillText("> READY", 104, 200);
      if (Math.floor(t * 2) % 2 === 0) {
        sctx.fillRect(106, 228, 24, 8);
      }
      sctx.globalAlpha = 0.7;
      sctx.font = "500 20px Sometype Mono, monospace";
      sctx.fillText("DSK WORLD_01  64K OK", 106, 318);
      sctx.globalAlpha = 1;
    } else if (screenMode === "logo") {
      sctx.font = "700 82px Sometype Mono, monospace";
      const tw = sctx.measureText("PHOSPHOR").width;
      sctx.fillText("PHOSPHOR", (w - tw) / 2, 205);
      sctx.globalAlpha = 0.75;
      sctx.font = "500 22px Sometype Mono, monospace";
      const sub = "OPEN CREATIVE WEB  v1.0";
      sctx.fillText(sub, (w - sctx.measureText(sub).width) / 2, 252);
      sctx.globalAlpha = 1;
      sctx.save();
      sctx.translate(w / 2, 300);
      sctx.transform(1, 0, -0.5, 1, 0, 0);
      for (let i = 0; i < 4; i++) {
        sctx.fillRect(-50 + i * 28, -13, 22, 26);
      }
      sctx.restore();
    } else {
      // flames
      for (let i = 0; i < 22; i++) {
        const d = (i - 10.5) / 11;
        const hh =
          (1 - d * d) *
          (9 + 3 * Math.sin(9 * t + 1.7 * i) + 2 * Math.sin(13.3 * t + 0.6 * i));
        for (let j = 0; j < hh; j++) {
          const band = j / hh;
          sctx.fillStyle =
            band < 0.35 ? "#ffd27a" : band < 0.7 ? "#ff8a3d" : "#d8380c";
          sctx.fillRect(170 + i * 13, 280 - j * 13, 12, 12);
        }
      }
      const bob = Math.sin(t * 3) * 2;
      drawCoinPixels(sctx, w / 2 - 84, 120 + bob);
      sctx.font = "700 26px Sometype Mono, monospace";
      const label = "1UP  CREDIT 01";
      sctx.fillStyle = "#ffb36b";
      sctx.fillText(label, (w - sctx.measureText(label).width) / 2, 352);
    }

    // scanlines
    sctx.shadowBlur = 0;
    const scroll = (t * 30) % 4;
    sctx.fillStyle = "rgba(0,0,0,0.35)";
    for (let y = -scroll; y < h; y += 4) {
      sctx.fillRect(0, y, w, 1.6);
    }
    const vg = sctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.6)");
    sctx.fillStyle = vg;
    sctx.fillRect(0, 0, w, h);

    if (glitch > 0.02) {
      for (let i = 0; i < 10; i++) {
        sctx.fillStyle = `rgba(255,138,61,${0.35 * glitch})`;
        sctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 8);
      }
      glitch *= 0.9;
    }
    sctx.restore();
    screenTex.needsUpdate = true;
  }

  function layoutCamera() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const mobile = window.innerWidth <= 990;
    let dist: number;
    if (mobile) {
      dist = camera.aspect >= 1 ? 2.75 : 3.0;
    } else {
      dist = camera.aspect < 0.75 ? 3.45 : 3.05;
    }
    camera.position.set(0, 0.34 * dist, dist);
    camera.lookAt(0, mobile ? -0.02 : -0.03, 0);
    camera.updateProjectionMatrix();
  }

  layoutCamera();

  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
    },
    { threshold: 0 },
  );
  io.observe(stageEl);

  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const now = performance.now();
    const dt = Math.min(48, now - t0);
    t0 = now;
    const k = 1 - Math.pow(1 - 0.085, dt / 16.7);
    const kf = 1 - Math.pow(1 - 0.085 * 1.3, dt / 16.7);

    const desired = sampleKeys(targetP);
    cur.rotY += (desired.rotY - cur.rotY) * k;
    cur.rotX += (desired.rotX - cur.rotX) * k;
    cur.y += (desired.y - cur.y) * k;
    cur.scale += (desired.scale - cur.scale) * k;

    let fTarget = 0;
    if (targetP >= 1) fTarget = 1;
    else if (targetP > 0.55) fTarget = ((targetP - 0.55) / 0.45) * 0.5;
    else if (targetP > 0) fTarget = 0;
    if (targetP >= 1.6) fTarget = 1;
    else if (targetP > 1) fTarget = 0.5 + ((targetP - 1) / 0.6) * 0.5;
    floppyProg += (fTarget - floppyProg) * kf;

    let cTarget = 0;
    if (targetP >= 3) cTarget = 1;
    else if (targetP > 2.35) cTarget = (targetP - 2.35) / 0.65;
    coinProg += (cTarget - coinProg) * kf;

    if (targetP >= 2.6) setMode("coin");
    else if (targetP >= 1.55) setMode("logo");
    else setMode("load");

    const t = now * 0.001;
    const idleY = reducedMotion ? 0 : 0.012 * Math.sin(1.4 * t);
    const idleZ = reducedMotion ? 0 : 0.012 * Math.sin(0.9 * t);
    pc.rotation.y = cur.rotY;
    pc.rotation.x = cur.rotX;
    pc.rotation.z = idleZ;
    pc.position.y = cur.y + idleY;
    pc.scale.setScalar(cur.scale);

    const f = floppyProg;
    const hov = 1 - Math.min(1, Math.max(0, 2 * f));
    const ins = Math.min(1, Math.max(0, 2 * (f - 0.5)));
    floppy.visible = f < 0.999;
    floppy.position.set(
      0.205,
      0.054 + 0.13 * hov + 0.008 * Math.sin(2 * t) * hov,
      0.43 + 0.058 + 0.16 * hov - 0.136 * ins,
    );
    floppy.rotation.set(0.55 * hov, -0.35 * hov, 0.12 * hov);

    const cp = coinProg;
    const drop = cp * cp;
    coin.visible = cp > 0.001 && cp < 0.98;
    coin.position.set(-0.02, topY + 0.3 * (1 - drop), -0.12);
    coin.rotation.z = 6 * (1 - cp);
    coin.rotation.x = Math.PI / 2;

    screenLight.intensity = 0.45 + 0.1 * Math.sin(7 * t) + glitch * 0.6;
    drawScreen(now);
    renderer.render(scene, camera);
  }
  tick();

  return {
    setProgress(p: number) {
      targetP = p;
    },
    resize() {
      layoutCamera();
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      renderer.dispose();
      pmrem.dispose();
      env.dispose();
    },
  };
}

function roundClip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.clip();
}

function drawCoinPixels(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const cell = 12;
  const map = [
    "001111111100",
    "011111111110",
    "111111111111",
    "111100001111",
    "111011101111",
    "111011101111",
    "111011101111",
    "111000001111",
    "111011101111",
    "111011101111",
    "111100001111",
    "111111111111",
    "011111111110",
  ];
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < 12; col++) {
      const ch = map[row][col];
      if (ch === "0") continue;
      const edge = row === 0 || row === 12 || col === 0 || col === 11;
      const face = !edge;
      ctx.fillStyle = edge ? "#c2500e" : "#ffb347";
      if (face && ((row === 3 || row === 10) && col >= 4 && col <= 7)) ctx.fillStyle = "#fff0c9";
      if (face && col === 5 && row >= 4 && row <= 9) ctx.fillStyle = "#fff0c9";
      if (face && row === 4 && col >= 5 && col <= 7) ctx.fillStyle = "#fff0c9";
      if (face && row === 7 && col >= 5 && col <= 7) ctx.fillStyle = "#fff0c9";
      ctx.fillRect(x + col * cell, y + row * cell, cell - 1, cell - 1);
    }
  }
  void cell;
}
