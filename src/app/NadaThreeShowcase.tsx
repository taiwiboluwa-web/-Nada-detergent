"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { AfterimagePass } from "three/addons/postprocessing/AfterimagePass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { Reflector } from "three/addons/objects/Reflector.js";

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    saturation: { value: 1.12 },
    contrast: { value: 1.08 },
    warmth: { value: 0.035 },
    vignette: { value: 0.22 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float saturation;
    uniform float contrast;
    uniform float warmth;
    uniform float vignette;
    varying vec2 vUv;
    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      float luminance = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 graded = mix(vec3(luminance), color.rgb, saturation);
      graded = (graded - 0.5) * contrast + 0.5;
      graded.r += warmth;
      graded.b -= warmth * 0.45;
      float distanceFromCenter = distance(vUv, vec2(0.5));
      float shade = smoothstep(0.82, 0.18, distanceFromCenter) * vignette;
      graded *= 1.0 - (vignette - shade);
      gl_FragColor = vec4(graded, color.a);
    }
  `
};

function makeNoiseTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const image = ctx.createImageData(256, 256);
  for (let i = 0; i < image.data.length; i += 4) {
    const n = 115 + Math.random() * 100;
    image.data[i] = n;
    image.data[i + 1] = n;
    image.data[i + 2] = n;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

function makeLabelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.fillStyle = "#ed1728";
  ctx.fillRect(0, 0, 1024, 190);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 150px Arial";
  ctx.textAlign = "center";
  ctx.fillText("NADA", 512, 145);
  ctx.fillStyle = "#17449a";
  ctx.font = "900 65px Arial";
  ctx.fillText("MULTIPURPOSE", 512, 340);
  ctx.fillText("CLEANING SOAP", 512, 420);
  ctx.fillStyle = "#ed1728";
  ctx.font = "900 190px Arial";
  ctx.fillText("400g", 512, 690);
  ctx.fillStyle = "#17449a";
  ctx.font = "bold 38px Arial";
  ctx.fillText("CLEAN MORE. SPEND LESS.", 512, 820);
  ctx.fillStyle = "#e9d9c8";
  ctx.fillRect(90, 870, 844, 5);
  ctx.fillStyle = "#6e7480";
  ctx.font = "26px Arial";
  ctx.fillText("EVERYDAY CARE  •  NADA NIGERIA", 512, 930);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeBakedLightTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const gradient = ctx.createRadialGradient(256, 250, 18, 256, 250, 250);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.28, "rgba(255,255,255,.78)");
  gradient.addColorStop(0.62, "rgba(255,255,255,.25)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

export default function NadaThreeShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const target = document.querySelector<HTMLElement>(".hero-photo-wrap");
    if (!stage || !target) return;

    let disposed = false;
    let frame = 0;
    let composer: EffectComposer | undefined;
    let renderer: THREE.WebGLRenderer | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let scrollFrame = 0;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact = window.matchMedia("(max-width: 680px)").matches;
    const lowPower = compact || (navigator.hardwareConcurrency || 8) <= 4;
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.15 : 1.65);

    const syncStage = () => {
      const rect = target.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight && rect.width > 0;
      stage.style.opacity = visible ? "1" : "0";
      stage.style.top = `${rect.top}px`;
      stage.style.left = `${rect.left}px`;
      stage.style.width = `${rect.width}px`;
      stage.style.height = `${rect.height}px`;
    };

    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        syncStage();
        scrollFrame = 0;
      });
    };

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !lowPower,
        powerPreference: "high-performance",
        stencil: false,
        depth: true
      });
      renderer.setPixelRatio(dpr);
      renderer.setSize(Math.max(1, target.clientWidth), Math.max(1, target.clientHeight));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setClearColor(0x000000, 0);
      stage.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(new THREE.Color("#dcebf5"), 0.105);

      const camera = new THREE.PerspectiveCamera(34, target.clientWidth / target.clientHeight, 0.1, 50);
      camera.position.set(0, 0.22, 5.9);
      camera.lookAt(0, 0, 0);

      const ambient = new THREE.HemisphereLight(0xeaf6ff, 0x9a8290, 2.0);
      scene.add(ambient);
      const key = new THREE.DirectionalLight(0xfff1d8, 3.4);
      key.position.set(-3.5, 5, 4);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x9bd9ff, 3.0);
      rim.position.set(3.5, 2.5, -3);
      scene.add(rim);
      const redFill = new THREE.PointLight(0xff4051, 18, 7);
      redFill.position.set(-2.2, -0.3, 2.5);
      scene.add(redFill);

      const backdropCanvas = document.createElement("canvas");
      backdropCanvas.width = 16;
      backdropCanvas.height = 512;
      const backdropContext = backdropCanvas.getContext("2d");
      if (backdropContext) {
        const gradient = backdropContext.createLinearGradient(0, 0, 0, 512);
        gradient.addColorStop(0, "#d4e7f4");
        gradient.addColorStop(0.56, "#f4f3ed");
        gradient.addColorStop(1, "#b9d2e1");
        backdropContext.fillStyle = gradient;
        backdropContext.fillRect(0, 0, 16, 512);
      }
      const backdropTexture = new THREE.CanvasTexture(backdropCanvas);
      backdropTexture.colorSpace = THREE.SRGBColorSpace;
      const backdrop = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 7),
        new THREE.MeshBasicMaterial({ map: backdropTexture, depthWrite: false })
      );
      backdrop.position.set(0, 0.15, -2.4);
      scene.add(backdrop);

      const product = new THREE.Group();
      product.position.set(0.18, -0.16, 0.15);
      scene.add(product);

      const profile = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.5, 0.045),
        new THREE.Vector2(0.55, 0.13),
        new THREE.Vector2(0.55, 0.92),
        new THREE.Vector2(0.52, 1.08),
        new THREE.Vector2(0.44, 1.18),
        new THREE.Vector2(0.41, 1.2),
        new THREE.Vector2(0, 1.2)
      ];
      const bodyGeometry = new THREE.LatheGeometry(profile, 96);
      bodyGeometry.computeVertexNormals();
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: "#f5f0e7",
        roughness: 0.32,
        metalness: 0.06,
        bumpMap: makeNoiseTexture(),
        bumpScale: 0.018
      });
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
      body.position.y = -0.63;
      body.castShadow = true;
      body.receiveShadow = true;
      product.add(body);

      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.565, 0.555, 0.19, 96, 1, false, 0, Math.PI * 2),
        new THREE.MeshStandardMaterial({
          color: "#ed1728",
          roughness: 0.24,
          metalness: 0.12,
          emissive: "#6d0712",
          emissiveIntensity: 0.24
        })
      );
      lid.position.y = 0.65;
      lid.castShadow = true;
      product.add(lid);

      const lidTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.55, 0.035, 96),
        new THREE.MeshStandardMaterial({ color: "#ff5260", roughness: 0.3, metalness: 0.08 })
      );
      lidTop.position.y = 0.765;
      product.add(lidTop);

      const grooveMaterial = new THREE.MeshStandardMaterial({ color: "#b80f20", roughness: 0.35 });
      for (let i = 0; i < 22; i++) {
        const angle = (i / 22) * Math.PI * 2;
        const groove = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.105, 0.025), grooveMaterial);
        groove.position.set(Math.sin(angle) * 0.56, 0.65, Math.cos(angle) * 0.56);
        groove.rotation.y = angle;
        product.add(groove);
      }

      const labelTexture = makeLabelTexture();
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.94, 0.92),
        new THREE.MeshStandardMaterial({
          map: labelTexture,
          roughness: 0.58,
          metalness: 0.01,
          emissive: "#ffffff",
          emissiveMap: labelTexture,
          emissiveIntensity: 0.035
        })
      );
      label.position.set(0, -0.02, 0.535);
      label.rotation.x = -0.025;
      product.add(label);

      const labelEdgeMaterial = new THREE.MeshStandardMaterial({ color: "#d8d0c4", roughness: 0.55 });
      for (const y of [-0.49, 0.45]) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.018, 0.018), labelEdgeMaterial);
        edge.position.set(0, y, 0.53);
        product.add(edge);
      }

      const floorGeometry = new THREE.PlaneGeometry(12, 12, 1, 1);
      floorGeometry.setAttribute("uv2", floorGeometry.attributes.uv.clone());
      const bakedFloor = new THREE.Mesh(
        floorGeometry,
        new THREE.MeshStandardMaterial({
          color: "#d8e8ef",
          roughness: 0.42,
          metalness: 0.12,
          lightMap: makeBakedLightTexture(),
          lightMapIntensity: 1.45
        })
      );
      bakedFloor.rotation.x = -Math.PI / 2;
      bakedFloor.position.y = -1.34;
      scene.add(bakedFloor);

      const puddle = new Reflector(new THREE.PlaneGeometry(4.5, 2.15), {
        clipBias: 0.003,
        textureWidth: Math.max(256, Math.floor(target.clientWidth * dpr)),
        textureHeight: Math.max(256, Math.floor(target.clientHeight * dpr)),
        color: 0x829eac
      });
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(0.15, -1.325, 0.18);
      scene.add(puddle);

      const bubbleGeometry = new THREE.SphereGeometry(1, 12, 10);
      const bubbleMaterial = new THREE.MeshPhysicalMaterial({
        color: "#d8f6ff",
        roughness: 0.06,
        metalness: 0.02,
        transmission: 0.35,
        thickness: 0.5,
        transparent: true,
        opacity: 0.62,
        emissive: "#4da6cf",
        emissiveIntensity: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.04
      });
      const bubbleCount = lowPower ? 64 : 132;
      const bubbles = new THREE.InstancedMesh(bubbleGeometry, bubbleMaterial, bubbleCount);
      const bubbleData: Array<{ x: number; y: number; z: number; scale: number; speed: number; phase: number }> = [];
      const dummy = new THREE.Object3D();
      for (let i = 0; i < bubbleCount; i++) {
        const data = {
          x: (Math.random() - 0.5) * 4.8,
          y: (Math.random() - 0.5) * 4.2,
          z: (Math.random() - 0.5) * 1.5,
          scale: 0.018 + Math.random() * 0.07,
          speed: 0.12 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        };
        bubbleData.push(data);
        dummy.position.set(data.x, data.y, data.z);
        dummy.scale.setScalar(data.scale);
        dummy.updateMatrix();
        bubbles.setMatrixAt(i, dummy.matrix);
      }
      bubbles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(bubbles);

      const glints = new THREE.Group();
      const glintMaterial = new THREE.MeshBasicMaterial({
        color: "#fff4cf",
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      });
      for (let i = 0; i < 9; i++) {
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012 + (i % 3) * 0.006, 8, 8), glintMaterial);
        glint.position.set(-1.65 + (i % 3) * 1.25, -0.7 + Math.floor(i / 3) * 0.68, 0.72);
        glints.add(glint);
      }
      scene.add(glints);

      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(
        new THREE.Vector2(target.clientWidth, target.clientHeight),
        lowPower ? 0.28 : 0.48,
        0.62,
        0.78
      );
      composer.addPass(bloom);

      const motionBlur = new AfterimagePass();
      motionBlur.uniforms["damp"].value = reducedMotion ? 0.88 : 0.91;
      composer.addPass(motionBlur);

      const colorGrade = new ShaderPass(gradeShader);
      composer.addPass(colorGrade);

      const clock = new THREE.Clock();
      const animate = () => {
        if (disposed) return;
        frame = window.requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        if (!reducedMotion) {
          product.rotation.y = Math.sin(elapsed * 0.38) * 0.16;
          product.rotation.x = Math.sin(elapsed * 0.22) * 0.025;
          product.position.y = -0.16 + Math.sin(elapsed * 0.8) * 0.035;
        }
        for (let i = 0; i < bubbleData.length; i++) {
          const b = bubbleData[i];
          const drift = reducedMotion ? 0 : Math.sin(elapsed * 0.45 + b.phase) * 0.07;
          let y = b.y + (reducedMotion ? 0 : ((elapsed * b.speed + b.phase) % 4.6) - 2.3);
          if (y > 2.5) y -= 4.6;
          dummy.position.set(b.x + drift, y, b.z);
          dummy.scale.setScalar(b.scale);
          dummy.updateMatrix();
          bubbles.setMatrixAt(i, dummy.matrix);
        }
        bubbles.instanceMatrix.needsUpdate = true;
        glints.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * 0.3) * 0.04;
        composer?.render();
      };

      const resize = () => {
        if (!renderer || !composer) return;
        const width = Math.max(1, target.clientWidth);
        const height = Math.max(1, target.clientHeight);
        renderer.setSize(width, height);
        composer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        syncStage();
      };

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(target);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", resize);
      syncStage();
      animate();

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frame);
        window.cancelAnimationFrame(scrollFrame);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", resize);
        resizeObserver?.disconnect();
        composer?.dispose();
        renderer?.dispose();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.InstancedMesh) {
            object.geometry.dispose();
            const material = object.material;
            if (Array.isArray(material)) material.forEach((item) => item.dispose());
            else material.dispose();
          }
        });
        if (renderer?.domElement.parentElement === stage) stage.removeChild(renderer.domElement);
      };
    } catch (error) {
      console.warn("Nada 3D showcase could not initialise; retaining the original campaign image.", error);
      stage.style.display = "none";
      document.documentElement.classList.add("nada-3d-fallback");
      return () => {
        disposed = true;
        window.removeEventListener("scroll", onScroll);
        resizeObserver?.disconnect();
      };
    }
  }, []);

  return <div ref={stageRef} className="nada-3d-stage" aria-hidden="true" />;
}
