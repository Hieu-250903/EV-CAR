import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EV_PARTS } from "../../data/anatomyData";

const EXPLODE_SCALE = 1.25;
const WHEEL_X = 1.45;
const WHEEL_Z = 0.95;
const WHEEL_R = 0.36;

const makeMat = (color, opts = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    metalness: 0.55,
    roughness: 0.35,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.12,
    ...opts,
  });

const addMesh = (group, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  group.add(mesh);
  return mesh;
};

const cylZ = (r, len, seg = 32) => new THREE.CylinderGeometry(r, r, len, seg);
const HALF_PI = Math.PI / 2;

const buildBattery = (mat) => {
  const g = new THREE.Group();
  addMesh(g, new THREE.BoxGeometry(2.7, 0.06, 1.45), mat, [0, -0.07, 0]);
  const cellGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12);
  const cols = 22;
  const rows = 11;
  const cells = new THREE.InstancedMesh(cellGeo, mat, cols * rows);
  const m = new THREE.Matrix4();
  let i = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      m.setPosition(-1.26 + c * 0.12, 0, -0.6 + r * 0.12);
      cells.setMatrixAt(i++, m);
    }
  }
  g.add(cells);
  addMesh(g, new THREE.BoxGeometry(2.7, 0.03, 1.45), mat, [0, 0.07, 0]);
  g.position.set(0, 0.42, 0);
  return g;
};

const buildMotor = (mat, accent, x) => {
  const g = new THREE.Group();
  addMesh(g, cylZ(0.2, 0.5), mat, [0, 0, 0], [HALF_PI, 0, 0]);
  addMesh(g, cylZ(0.22, 0.06), accent, [0, 0, 0.2], [HALF_PI, 0, 0]);
  addMesh(g, cylZ(0.22, 0.06), accent, [0, 0, -0.2], [HALF_PI, 0, 0]);
  addMesh(g, new THREE.SphereGeometry(0.16, 24, 16), accent, [0.14, 0, 0]);
  addMesh(g, cylZ(0.04, 1.5), accent, [0, 0, 0], [HALF_PI, 0, 0]);
  g.position.set(x, WHEEL_R, 0);
  return g;
};

const buildInverter = (mat, accent) => {
  const g = new THREE.Group();
  addMesh(g, new THREE.BoxGeometry(0.45, 0.16, 0.55), mat);
  for (let i = 0; i < 7; i++) addMesh(g, new THREE.BoxGeometry(0.4, 0.07, 0.015), accent, [0, 0.11, -0.2 + i * 0.065]);
  g.position.set(1.0, 0.6, 0);
  return g;
};

const buildCharger = (mat, accent) => {
  const g = new THREE.Group();
  addMesh(g, new THREE.BoxGeometry(0.5, 0.14, 0.38), mat, [-0.9, 0.6, 0.5]);
  addMesh(g, new THREE.BoxGeometry(0.34, 0.12, 0.3), accent, [-0.9, 0.6, -0.5]);
  return g;
};

const buildChargePort = (mat, accent) => {
  const g = new THREE.Group();
  addMesh(g, cylZ(0.09, 0.08), mat, [0, 0, 0], [HALF_PI, 0, 0]);
  addMesh(g, cylZ(0.04, 0.1), accent, [0, 0, 0], [HALF_PI, 0, 0]);
  addMesh(g, new THREE.BoxGeometry(0.03, 0.03, 0.9), accent, [0, -0.1, -0.45]);
  g.position.set(-2.05, 0.8, 0.88);
  return g;
};

const buildThermal = (mat, accent) => {
  const g = new THREE.Group();
  addMesh(g, new THREE.BoxGeometry(0.06, 0.34, 1.2), mat, [0, 0, 0]);
  for (let i = 0; i < 9; i++) addMesh(g, new THREE.BoxGeometry(0.07, 0.01, 1.2), accent, [0.03, -0.14 + i * 0.035, 0]);
  addMesh(g, cylZ(0.09, 0.2), accent, [-0.3, -0.05, 0.4], [HALF_PI, 0, 0]);
  g.position.set(2.1, 0.55, 0);
  return g;
};

const buildCorner = (mat, accent, sx, sz) => {
  const g = new THREE.Group();
  addMesh(g, cylZ(0.24, 0.03), accent, [0, 0, -sz * 0.2], [HALF_PI, 0, 0]);
  addMesh(g, new THREE.BoxGeometry(0.1, 0.12, 0.08), mat, [0, 0, -sz * 0.27]);
  addMesh(g, cylZ(0.035, 0.45), mat, [0.05, 0.22, -sz * 0.5], [0, 0, 0.1]);
  addMesh(g, new THREE.TorusGeometry(0.06, 0.02, 8, 16), accent, [0.05, 0.12, -sz * 0.5], [HALF_PI, 0, 0]);
  addMesh(g, new THREE.BoxGeometry(0.04, 0.04, 0.6), mat, [0, -0.05, -sz * 0.3]);
  g.position.set(sx * WHEEL_X, WHEEL_R, sz * WHEEL_Z);
  return g;
};

const buildWheel = (mat, accent, sx, sz) => {
  const g = new THREE.Group();
  const tyre = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.9, metalness: 0.1 });
  addMesh(g, new THREE.TorusGeometry(0.28, 0.08, 16, 48), tyre);
  addMesh(g, cylZ(0.27, 0.12, 48), mat, [0, 0, 0], [HALF_PI, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    addMesh(g, new THREE.BoxGeometry(0.04, 0.24, 0.02), accent, [Math.sin(a) * 0.12, Math.cos(a) * 0.12, sz * 0.07], [0, 0, -a]);
  }
  g.position.set(sx * WHEEL_X, WHEEL_R, sz * (WHEEL_Z + 0.02));
  return g;
};

const buildCabin = (mat, accent) => {
  const g = new THREE.Group();
  const seatMat = makeMat("#1f2937", { metalness: 0.1, roughness: 0.8 });
  [0.15, -0.85].forEach((x) =>
    [-0.4, 0.4].forEach((z) => {
      addMesh(g, new THREE.BoxGeometry(0.5, 0.12, 0.5), seatMat, [x, 0.62, z]);
      addMesh(g, new THREE.BoxGeometry(0.1, 0.6, 0.5), seatMat, [x - 0.28, 0.9, z], [0, 0, 0.18]);
    }),
  );
  addMesh(g, new THREE.TorusGeometry(0.15, 0.02, 8, 24), accent, [0.8, 0.98, -0.4], [0, HALF_PI, 0.3]);
  addMesh(g, new THREE.BoxGeometry(0.05, 0.22, 0.7), mat, [1.0, 0.9, 0], [0, 0, 0.3]);
  addMesh(g, new THREE.BoxGeometry(1.4, 0.04, 1.3), seatMat, [-0.35, 0.52, 0]);
  return g;
};

const buildBodyShell = () => {
  const shape = new THREE.Shape();
  const pts = [
    [-2.3, 0.3], [2.3, 0.3], [2.4, 0.55], [2.25, 0.78], [1.3, 0.92], [0.55, 1.38], [-0.6, 1.42], [-1.7, 1.08], [-2.3, 0.98], [-2.4, 0.55],
  ];
  shape.moveTo(...pts[0]);
  pts.slice(1).forEach((p) => shape.lineTo(...p));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.7, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 4 });
  geo.translate(0, 0, -0.85);
  const mat = new THREE.MeshPhysicalMaterial({
    color: "#7dd3fc", metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide,
  });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, mat));
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo, 25),
    new THREE.LineBasicMaterial({ color: "#00f2fe", transparent: true, opacity: 0.35 }),
  );
  g.add(edges);
  return { group: g, mat, edgeMat: edges.material };
};

export const buildEvScene = (container, { onSelect }) => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(5.2, 2.6, 5.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  scene.add(new THREE.DirectionalLight("#ffffff", 1.4).translateX(4).translateY(6).translateZ(3));
  const rim = new THREE.PointLight("#00f2fe", 25, 14);
  rim.position.set(-3, 1.5, -3);
  scene.add(rim);

  const grid = new THREE.GridHelper(14, 28, "#00f2fe", "#1e293b");
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 3;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8;
  controls.target.set(0, 0.7, 0);

  const body = buildBodyShell();
  scene.add(body.group);

  const accentMats = {};
  const partMats = {};
  EV_PARTS.forEach((p) => {
    partMats[p.id] = makeMat(p.color);
    accentMats[p.id] = makeMat("#e2e8f0", { metalness: 0.8, roughness: 0.25, emissiveIntensity: 0.05 });
  });

  const parts = {};
  const register = (id, entries) => {
    parts[id] = { id, items: entries.map(([obj, dir]) => ({ obj, dir, base: obj.position.clone() })) };
    entries.forEach(([obj]) => {
      scene.add(obj);
      obj.traverse((o) => {
        if (o.isMesh) o.userData.partId = id;
      });
    });
  };
  const dirOf = (id, sz = 1) => {
    const [x, y, z] = EV_PARTS.find((p) => p.id === id).explode;
    return new THREE.Vector3(x, y, z * sz);
  };

  register("battery", [[buildBattery(partMats.battery), dirOf("battery")]]);
  register("front-motor", [[buildMotor(partMats["front-motor"], accentMats["front-motor"], WHEEL_X), dirOf("front-motor")]]);
  register("rear-motor", [[buildMotor(partMats["rear-motor"], accentMats["rear-motor"], -WHEEL_X), dirOf("rear-motor")]]);
  register("inverter", [[buildInverter(partMats.inverter, accentMats.inverter), dirOf("inverter")]]);
  register("charger", [[buildCharger(partMats.charger, accentMats.charger), dirOf("charger")]]);
  register("charge-port", [[buildChargePort(partMats["charge-port"], accentMats["charge-port"]), dirOf("charge-port")]]);
  register("thermal", [[buildThermal(partMats.thermal, accentMats.thermal), dirOf("thermal")]]);
  register("cabin", [[buildCabin(partMats.cabin, accentMats.cabin), dirOf("cabin")]]);

  const corners = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  register("chassis", corners.map(([sx, sz]) => [buildCorner(partMats.chassis, accentMats.chassis, sx, sz), new THREE.Vector3(sx * 0.3, -0.5, sz * 0.45)]));
  register("wheels", corners.map(([sx, sz]) => [buildWheel(partMats.wheels, accentMats.wheels, sx, sz), new THREE.Vector3(sx * 0.2, 0, sz * 1.0)]));

  let explode = 0;
  let xray = true;
  let selectedId = null;
  let hoveredId = null;
  const focusTarget = new THREE.Vector3(0, 0.7, 0);

  const applyExplode = () => {
    Object.values(parts).forEach((p) =>
      p.items.forEach(({ obj, dir, base }) => obj.position.copy(base).addScaledVector(dir, explode * EXPLODE_SCALE)),
    );
  };

  const applyBody = () => {
    const o = (xray ? 0.18 : 0.85) * (1 - explode * 0.7);
    body.mat.opacity = o;
    body.edgeMat.opacity = Math.max(0.15, o + 0.15);
  };

  const applyHighlight = () => {
    Object.values(parts).forEach((p) => {
      const active = p.id === selectedId;
      const hot = p.id === hoveredId;
      const dim = selectedId && !active;
      const intensity = active ? 0.9 : hot ? 0.55 : dim ? 0.02 : 0.15;
      p.items.forEach(({ obj }) =>
        obj.traverse((o) => {
          if (!o.isMesh) return;
          o.material.emissiveIntensity = intensity;
          o.material.transparent = !!dim;
          o.material.opacity = dim ? 0.35 : 1;
        }),
      );
    });
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pick = (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const objs = [];
    Object.values(parts).forEach((p) => p.items.forEach(({ obj }) => objs.push(obj)));
    const hit = raycaster.intersectObjects(objs, true).find((h) => h.object.userData.partId);
    return hit ? hit.object.userData.partId : null;
  };

  let downPos = null;
  const handleDown = (e) => {
    downPos = [e.clientX, e.clientY];
  };
  const handleUp = (e) => {
    if (!downPos || Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > 4) return;
    api.select(pick(e));
    onSelect(selectedId);
  };
  const handleMove = (e) => {
    const id = pick(e);
    if (id === hoveredId) return;
    hoveredId = id;
    renderer.domElement.style.cursor = id ? "pointer" : "grab";
    applyHighlight();
  };
  const el = renderer.domElement;
  el.addEventListener("pointerdown", handleDown);
  el.addEventListener("pointerup", handleUp);
  el.addEventListener("pointermove", handleMove);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let frame = 0;
  const animate = () => {
    frame = requestAnimationFrame(animate);
    controls.target.lerp(focusTarget, 0.06);
    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  const api = {
    setExplode: (v) => {
      explode = v;
      applyExplode();
      applyBody();
    },
    setXray: (v) => {
      xray = v;
      applyBody();
    },
    setAutoRotate: (v) => {
      controls.autoRotate = v;
    },
    select: (id) => {
      selectedId = id === selectedId ? null : id;
      if (selectedId) {
        const box = new THREE.Box3();
        parts[selectedId].items.forEach(({ obj }) => box.expandByObject(obj));
        box.getCenter(focusTarget);
        controls.autoRotate = false;
      } else {
        focusTarget.set(0, 0.7, 0);
      }
      applyHighlight();
      return selectedId;
    },
    resetView: () => {
      selectedId = null;
      focusTarget.set(0, 0.7, 0);
      camera.position.set(5.2, 2.6, 5.4);
      applyHighlight();
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("pointerdown", handleDown);
      el.removeEventListener("pointerup", handleUp);
      el.removeEventListener("pointermove", handleMove);
      controls.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach((m) => m.dispose());
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      container.removeChild(el);
    },
  };

  applyBody();
  applyHighlight();
  return api;
};
