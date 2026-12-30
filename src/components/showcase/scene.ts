import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { FullScreenQuad, Pass } from "three/addons/postprocessing/Pass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import {
  blurShader, bubbleFragment, bubbleVertex, floorShader, flowFragment, flowVertex, gradeShader
} from "./shaders";
import { bakeLighting, grainTexture, labelTexture, terrazzoTexture } from "./textures";

const FOG = "#0d1832";
const FOG_DENSITY = 0.105;
const PLINTH_TOP = 0.16;

class MotionBlurPass extends Pass {
  amount = 0;
  private history = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  private material = new THREE.ShaderMaterial({
    ...blurShader, uniforms: THREE.UniformsUtils.clone(blurShader.uniforms)
  });
  private copy = new THREE.MeshBasicMaterial();
  private quad = new FullScreenQuad(this.material);
  private primed = false;

  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget) {
    this.material.uniforms.tDiffuse.value = readBuffer.texture;
    this.material.uniforms.tPrevious.value = this.history.texture;
    this.material.uniforms.amount.value = this.primed ? this.amount : 0;
    this.quad.material = this.material;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
    this.copy.map = writeBuffer.texture;
    this.quad.material = this.copy;
    renderer.setRenderTarget(this.history);
    this.quad.render(renderer);
    this.primed = true;
  }

  setSize(width: number, height: number) {
    this.history.setSize(width, height);
    this.primed = false;
  }

  dispose() {
    this.history.dispose();
    this.material.dispose();
    this.copy.dispose();
    this.quad.dispose();
  }
}

function buildProduct(grain: THREE.Texture) {
  const group = new THREE.Group();
  const bodyRadius = (y: number) => 0.58 + 0.09 * (y / 0.86);
  const profile = [
    [0, 0.012], [0.5, 0.012], [0.55, 0], [0.578, 0.022], [bodyRadius(0.1), 0.1], [bodyRadius(0.78), 0.78],
    [0.69, 0.8], [0.69, 0.84], [0.66, 0.86], [0, 0.86]
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const plastic = new THREE.MeshPhysicalMaterial({
    color: "#f4f1ea", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3,
    bumpMap: grain, bumpScale: 0.6, roughnessMap: grain
  });
  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 128), plastic));

  // Label: a tapered sleeve that hugs the tub wall.
  const [low, high] = [0.14, 0.72];
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(bodyRadius(high) + 0.004, bodyRadius(low) + 0.004, high - low, 160, 1, true, Math.PI),
    new THREE.MeshPhysicalMaterial({ map: labelTexture(), roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.18 })
  );
  label.position.y = (low + high) / 2;
  group.add(label);

  // Screw lid with procedurally displaced grip ribs.
  const lidGeometry = new THREE.LatheGeometry(
    [[0, 0.84], [0.7, 0.84], [0.715, 0.855], [0.715, 1.0], [0.7, 1.025], [0.62, 1.03], [0.6, 1.015], [0, 1.02]]
      .map(([x, y]) => new THREE.Vector2(x, y)),
    360
  );
  const p = lidGeometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.71 && y > 0.85 && y < 1.01) {
      const rib = 1 + 0.014 * Math.max(0, Math.sin(Math.atan2(z, x) * 60));
      p.setXYZ(i, x * rib, y, z * rib);
    }
  }
  lidGeometry.computeVertexNormals();
  group.add(new THREE.Mesh(lidGeometry, new THREE.MeshPhysicalMaterial({
    color: "#17449a", roughness: 0.3, clearcoat: 0.5, bumpMap: grain, bumpScale: 0.3
  })));

  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.695, 0.006, 8, 160),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#f7d947").multiplyScalar(1.6) })
  );
  seam.rotation.x = Math.PI / 2;
  seam.position.y = 0.838;
  group.add(seam);

  group.position.y = PLINTH_TOP;
  return group;
}

export type Showcase = { dispose: () => void };

export function createShowcase(host: HTMLElement, onReady: () => void, onLost: () => void): Showcase {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowPower = window.matchMedia("(max-width: 680px)").matches || (navigator.hardwareConcurrency || 8) <= 4;
  const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75);

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FOG);
  scene.fog = new THREE.FogExp2(FOG, FOG_DENSITY);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.42;
  room.dispose();
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight("#cfe2ff", "#1a1024", 0.7));
  const key = new THREE.DirectionalLight("#fff0da", 2.1);
  key.position.set(-3, 5, 2.5);
  const rim = new THREE.DirectionalLight("#6fb4ff", 2.6);
  rim.position.set(3, 2, -3);
  const bounce = new THREE.PointLight("#ff3344", 0.6, 4, 2);
  bounce.position.set(-1.6, 0.6, 1.4);
  scene.add(key, rim, bounce);

  const grain = grainTexture();
  const product = buildProduct(grain);
  scene.add(product);

  // Plinth, its baked top and the emissive ring.
  const plinthSide = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.08, PLINTH_TOP, 128, 1, true),
    new THREE.MeshStandardMaterial({ color: "#c3cbda", roughness: 0.35, metalness: 0.35 })
  );
  plinthSide.position.y = PLINTH_TOP / 2;
  const terrazzo = terrazzoTexture();
  const plinthTop = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 128),
    new THREE.MeshStandardMaterial({
      map: terrazzo, roughness: 0.55,
      aoMap: bakeLighting(2.1, PLINTH_TOP, [{ radius: 0.6, bottom: PLINTH_TOP + 0.01, top: 1.19 }]),
      aoMapIntensity: 1
    })
  );
  plinthTop.rotation.x = -Math.PI / 2;
  plinthTop.position.y = PLINTH_TOP;
  scene.add(plinthSide, plinthTop);

  const glow = (hex: string, strength: number) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(strength) });
  const led = new THREE.Mesh(new THREE.TorusGeometry(1.085, 0.014, 10, 200), glow("#ff2436", 4));
  led.rotation.x = Math.PI / 2;
  led.position.y = 0.03;
  scene.add(led);

  // Emissive light tubes in the studio background.
  const tubeGeometry = new THREE.CapsuleGeometry(0.018, 2.6, 4, 10);
  [[-2.7, "#4f9dff"], [-2.15, "#ffffff"], [2.35, "#ff2a3c"], [2.9, "#f7d947"]].forEach(([x, hex]) => {
    const tube = new THREE.Mesh(tubeGeometry, glow(hex as string, 3));
    tube.position.set(x as number, 1.55, -3.1);
    scene.add(tube);
  });

  // Planar reflection floor with the baked light map.
  const floorSize = Math.round(Math.min(1400, Math.max(512, host.clientWidth * dpr)));
  const floor = new Reflector(new THREE.PlaneGeometry(40, 40), {
    textureWidth: lowPower ? 512 : floorSize,
    textureHeight: lowPower ? 512 : floorSize,
    clipBias: 0.003,
    color: new THREE.Color("#26385f"),
    shader: floorShader
  });
  floor.rotation.x = -Math.PI / 2;
  const floorUniforms = (floor.material as THREE.ShaderMaterial).uniforms;
  const floorLight = bakeLighting(8, 0, [{ radius: 1.08, bottom: 0.02, top: PLINTH_TOP }, { radius: 0.68, bottom: PLINTH_TOP, top: 1.19 }]);
  floorUniforms.tBaked.value = floorLight;
  floorUniforms.fogColor.value = new THREE.Color(FOG);
  floorUniforms.fogDensity.value = FOG_DENSITY;
  scene.add(floor);

  // Foam: one geometry, many instances, packed around the base of the tub.
  const random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const foamCount = lowPower ? 140 : 320;
  const foam = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 14, 12),
    new THREE.MeshPhysicalMaterial({
      color: "#f2f8ff", roughness: 0.18, clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.3,
      emissive: "#7fa8d8", emissiveIntensity: 0.12
    }),
    foamCount
  );
  const dummy = new THREE.Object3D();
  const clusters = [-2.2, -1.25, 1.05, 1.85, 2.9];
  for (let i = 0; i < foamCount; i++) {
    const angle = clusters[i % clusters.length] + (random() - 0.5) * 0.75;
    const spread = random();
    const radius = 0.64 + spread * 0.3;
    const size = 0.018 + random() * random() * 0.075 * (1 - spread * 0.6);
    dummy.position.set(Math.sin(angle) * radius, PLINTH_TOP + size * 0.75 + random() * (1 - spread) * 0.1, Math.cos(angle) * radius);
    dummy.scale.setScalar(size);
    dummy.updateMatrix();
    foam.setMatrixAt(i, dummy.matrix);
  }
  scene.add(foam);

  const shared = { time: { value: 0 }, fogColor: { value: new THREE.Color(FOG) }, fogDensity: { value: FOG_DENSITY } };

  // GPU-instanced rising bubbles.
  const bubbleCount = lowPower ? 180 : 520;
  const sphere = new THREE.SphereGeometry(1, 16, 12);
  const bubbleGeometry = new THREE.InstancedBufferGeometry();
  bubbleGeometry.index = sphere.index;
  bubbleGeometry.setAttribute("position", sphere.attributes.position);
  bubbleGeometry.setAttribute("normal", sphere.attributes.normal);
  bubbleGeometry.setAttribute("seed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: bubbleCount * 4 }, random), 4));
  bubbleGeometry.instanceCount = bubbleCount;
  const bubbles = new THREE.Mesh(bubbleGeometry, new THREE.ShaderMaterial({
    uniforms: shared, vertexShader: bubbleVertex, fragmentShader: bubbleFragment, transparent: true, depthWrite: false
  }));
  bubbles.frustumCulled = false;
  scene.add(bubbles);

  // Flow ribbons spiralling around the product.
  [
    { radius: 0.92, from: 0.22, to: 1.05, turns: 1.15, start: 0.4, tint: "#2f8cff" },
    { radius: 1.08, from: 1.35, to: 0.45, turns: 0.9, start: 3.3, tint: "#74d8ff" },
    { radius: 0.86, from: 0.95, to: 1.65, turns: 0.8, start: 1.9, tint: "#ff4a5c" }
  ].forEach((ribbon, index) => {
    const points = Array.from({ length: 48 }, (_, i) => {
      const t = i / 47;
      const a = ribbon.start + t * ribbon.turns * Math.PI * 2;
      const r = ribbon.radius + Math.sin(t * 9) * 0.06;
      return new THREE.Vector3(Math.cos(a) * r, THREE.MathUtils.lerp(ribbon.from, ribbon.to, t) + Math.sin(t * 7) * 0.07, Math.sin(a) * r);
    });
    scene.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 220, 0.035, 10),
      new THREE.ShaderMaterial({
        uniforms: { ...shared, phase: { value: index * 2.1 }, tint: { value: new THREE.Color(ribbon.tint) } },
        vertexShader: flowVertex, fragmentShader: flowFragment,
        transparent: true, depthWrite: false, side: THREE.DoubleSide
      })
    ));
  });

  // Post: scene -> bloom -> motion blur -> tone map -> grade.
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: lowPower ? 0 : 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.48, 0.4, 1.1);
  composer.addPass(bloom);
  const motionBlur = new MotionBlurPass();
  composer.addPass(motionBlur);
  const output = new OutputPass();
  composer.addPass(output);
  const grade = new ShaderPass(gradeShader);
  composer.addPass(grade);

  // Drag to spin, with inertia.
  let spin = 0, velocity = 0, dragging = false, lastX = 0;
  const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const delta = (e.clientX - lastX) * 0.012;
    lastX = e.clientX;
    spin += delta;
    velocity = delta * 60;
    if (reducedMotion) draw(0);
  };
  const up = () => { dragging = false; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  let time = reducedMotion ? 4 : 0, previous = 0, frame = 0, visible = true, ready = false, disposed = false;

  function draw(dt: number) {
    if (!dragging) { spin += velocity * dt; velocity *= Math.exp(-2.4 * dt); }
    time += dt;
    shared.time.value = time;
    floorUniforms.time.value = time;
    grade.uniforms.time.value = time;
    product.rotation.y = spin + (reducedMotion ? 0 : Math.sin(time * 0.35) * 0.3);
    const blur = reducedMotion ? 0 : Math.min(0.68, 0.22 + Math.abs(velocity) * 0.12);
    motionBlur.amount = dt > 0 ? Math.pow(blur, dt * 60) : 0;
    composer.render(dt);
    if (!ready) { ready = true; onReady(); }
  }

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
    previous = now;
    draw(dt);
  };
  const start = () => {
    if (disposed || frame || !visible || document.hidden) return;
    if (reducedMotion) { draw(0); return; }
    previous = 0;
    frame = requestAnimationFrame(loop);
  };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };

  const resize = () => {
    const width = Math.max(1, host.clientWidth), height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);
    camera.aspect = width / height;
    // Pull back on tall or narrow frames so the whole plinth stays visible.
    const distance = Math.max(5.1, 4.9 / camera.aspect);
    camera.position.set(0, 0.62 + distance * 0.2, distance);
    camera.lookAt(0, 0.68, 0);
    camera.updateProjectionMatrix();
    if (reducedMotion && ready) draw(0);
  };

  const sizeWatcher = new ResizeObserver(resize);
  sizeWatcher.observe(host);
  const viewWatcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start(); else stop();
  });
  viewWatcher.observe(host);
  const onVisibility = () => { if (document.hidden) stop(); else start(); };
  document.addEventListener("visibilitychange", onVisibility);
  const lost = (e: Event) => { e.preventDefault(); stop(); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  resize();
  start();

  return {
    dispose() {
      disposed = true;
      stop();
      sizeWatcher.disconnect();
      viewWatcher.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh) || object === floor) return;
        object.geometry.dispose();
        for (const material of [object.material].flat() as THREE.MeshStandardMaterial[]) {
          material.map?.dispose();
          material.aoMap?.dispose();
          material.dispose();
        }
      });
      sphere.dispose();
      grain.dispose();
      floorLight.dispose();
      floor.geometry.dispose();
      floor.dispose();
      bloom.dispose();
      motionBlur.dispose();
      output.dispose();
      grade.dispose();
      composer.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}
