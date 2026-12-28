/* Exponential (squared) fog, matching THREE.FogExp2, for the custom shaders. */
const fog = /* glsl */ `
  uniform vec3 fogColor;
  uniform float fogDensity;
  float fogAmount(float depth) { return 1.0 - exp(-fogDensity * fogDensity * depth * depth); }
`;

/** Floor: baked light + rippled planar reflection + fog. */
export const floorShader = {
  name: "NadaFloorShader",
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    tBaked: { value: null },
    time: { value: 0 },
    fogColor: { value: null },
    fogDensity: { value: 0 }
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vProj;
    varying vec3 vWorld;
    varying float vDepth;
    void main() {
      vProj = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vDepth = -mv.z;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform sampler2D tBaked;
    uniform float time;
    varying vec4 vProj;
    varying vec3 vWorld;
    varying float vDepth;
    ${fog}
    void main() {
      vec2 p = vWorld.xz;
      vec2 ripple = vec2(
        sin(p.x * 7.0 + time * 1.3) + sin((p.x + p.y) * 11.0 - time * 1.7),
        cos(p.y * 8.0 - time * 1.1) + sin((p.x - p.y) * 13.0 + time * 1.5)
      );
      float wet = smoothstep(4.5, 1.0, length(p));
      vec4 proj = vProj;
      proj.xy += ripple * 0.004 * wet * proj.w;
      vec3 mirror = texture2DProj(tDiffuse, proj).rgb;
      vec2 uv = p / 8.0 + 0.5;
      float baked = texture2D(tBaked, vec2(uv.x, 1.0 - uv.y)).r;
      vec3 view = normalize(cameraPosition - vWorld);
      float fresnel = 0.22 + 0.6 * pow(1.0 - max(view.y, 0.0), 3.0);
      // bounce light from the red LED ring
      float ring = exp(-3.2 * abs(length(p) - 1.12));
      vec3 base = color * baked + vec3(0.32, 0.012, 0.02) * ring;
      vec3 lit = mix(base, mirror * (0.55 + 0.45 * baked), fresnel * (0.55 + 0.45 * wet));
      gl_FragColor = vec4(mix(lit, fogColor, fogAmount(vDepth)), 1.0);
    }
  `
};

/** Bubbles: all motion runs on the GPU from per-instance seeds. */
export const bubbleVertex = /* glsl */ `
  attribute vec4 seed;
  uniform float time;
  varying vec3 vNormal2;
  varying vec3 vView;
  varying float vDepth;
  varying float vSeed;
  void main() {
    float speed = 0.09 + seed.w * 0.22;
    float life = fract(seed.y + time * speed / 3.4);
    float angle = seed.x * 6.28318 + sin(time * 0.3 + seed.w * 9.0) * 0.25;
    float radius = 1.05 + seed.z * 1.7;
    vec3 centre = vec3(cos(angle) * radius, life * 3.4 - 0.15, sin(angle) * radius * 0.7 - 0.45);
    centre.x += sin(time * 0.9 + seed.y * 20.0) * 0.07;
    float size = (0.018 + 0.075 * seed.w * seed.w) * smoothstep(0.0, 0.08, life) * smoothstep(1.0, 0.85, life);
    vec3 local = position * size;
    local.y *= 1.0 + speed * 0.9; // stretch along velocity: per-instance motion blur
    vec4 world = modelMatrix * vec4(centre + local, 1.0);
    vec4 mv = viewMatrix * world;
    vNormal2 = normalize(mat3(modelMatrix) * normal);
    vView = cameraPosition - world.xyz;
    vDepth = -mv.z;
    vSeed = seed.w;
    gl_Position = projectionMatrix * mv;
  }
`;

export const bubbleFragment = /* glsl */ `
  varying vec3 vNormal2;
  varying vec3 vView;
  varying float vDepth;
  varying float vSeed;
  ${fog}
  void main() {
    vec3 n = normalize(vNormal2);
    vec3 v = normalize(vView);
    float rim = pow(1.0 - abs(dot(n, v)), 2.2);
    vec3 film = 0.6 + 0.4 * cos(6.28318 * (rim * 1.3 + vSeed + vec3(0.0, 0.33, 0.67)));
    float glint = pow(max(dot(reflect(-v, n), normalize(vec3(-0.5, 0.75, 0.45))), 0.0), 90.0);
    vec3 col = mix(vec3(0.55, 0.8, 1.0), film, 0.55) * (0.25 + rim) + glint * 3.0;
    float alpha = clamp(rim * 0.85 + glint + 0.04, 0.0, 1.0) * (1.0 - fogAmount(vDepth));
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Soapy water ribbons that flow around the product. */
export const flowVertex = /* glsl */ `
  uniform float time;
  uniform float phase;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    float wave = sin(uv.x * 28.0 - time * 3.0 + phase + uv.y * 6.28318);
    vec3 p = position + normal * wave * 0.012;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const flowFragment = /* glsl */ `
  uniform float time;
  uniform float phase;
  uniform vec3 tint;
  varying vec2 vUv;
  varying float vDepth;
  ${fog}
  void main() {
    float u = vUv.x * 18.0 - time * 1.6 + phase;
    float streak = 0.5 + 0.5 * sin(u + sin(vUv.y * 12.566 + u * 0.7) * 1.6);
    float ends = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
    float crest = pow(streak, 6.0);
    vec3 col = tint * (0.5 + streak) + vec3(1.0) * crest * 1.3;
    float alpha = (0.1 + 0.55 * crest + 0.12 * streak) * ends * (1.0 - fogAmount(vDepth));
    gl_FragColor = vec4(col, alpha);
  }
`;

const fullscreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/** Motion blur: blends a fraction of the previous frame, scaled by how fast things move. */
export const blurShader = {
  uniforms: { tDiffuse: { value: null }, tPrevious: { value: null }, amount: { value: 0 } },
  vertexShader: fullscreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tPrevious;
    uniform float amount;
    varying vec2 vUv;
    void main() { gl_FragColor = mix(texture2D(tDiffuse, vUv), texture2D(tPrevious, vUv), amount); }
  `
};

/** Final colour grade, applied after tone mapping (display space). */
export const gradeShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: fullscreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float time;
    varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, 1.08);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
      c += mix(vec3(-0.006, 0.004, 0.022), vec3(0.022, 0.008, -0.012), smoothstep(0.1, 0.8, l));
      c *= 1.0 - 0.34 * smoothstep(0.35, 0.85, distance(vUv, vec2(0.5)));
      float grain = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
      c += (grain - 0.5) * 0.018;
      gl_FragColor = vec4(c, 1.0);
    }
  `
};
