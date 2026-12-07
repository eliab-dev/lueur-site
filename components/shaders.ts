// Original GLSL for the Lueur scene. Colors are authored in display (sRGB) space.

const noise = /* glsl */ `
float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i + vec3(0,0,0)), h31(i + vec3(1,0,0)), f.x),
                 mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x),
                 mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
`;

export const skyVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`;

export const skyFrag = /* glsl */ `
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun;
uniform vec2 uSunPos; uniform float uStars; uniform float uTime; uniform float uAspect; uniform float uHorizonY;
varying vec2 vUv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  float h = vUv.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(uHorizonY, uHorizonY + 0.26, h));
  col = mix(col, uTop, smoothstep(uHorizonY + 0.18, 1.0, h));
  // horizon bloom band
  col += uHorizon * 0.18 * exp(-abs(h - uHorizonY) * 18.0);
  // the sun: soft disc and long atmospheric glow
  vec2 d2 = (vUv - uSunPos) * vec2(uAspect, 1.0);
  float d = length(d2);
  float above = smoothstep(uHorizonY - 0.02, uHorizonY + 0.03, uSunPos.y);
  col += uSun * (exp(-d * 4.2) * 0.32 + exp(-d * 18.0) * 0.45 + smoothstep(0.032, 0.026, d) * 0.8) * above;
  // stars, fixed field with gentle twinkle
  vec2 g = vUv * vec2(uAspect, 1.0) * 150.0; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
  float r = hash(id);
  float star = step(0.986, r) * smoothstep(0.14, 0.0, length(f));
  star *= 0.55 + 0.45 * sin(uTime * 1.3 + r * 60.0);
  col += vec3(0.92, 0.94, 1.0) * star * uStars * smoothstep(uHorizonY + 0.05, uHorizonY + 0.35, h);
  // fixed grain to avoid banding
  col += (hash(floor(vUv * vec2(2400.0, 1350.0))) - 0.5) * 0.014;
  gl_FragColor = vec4(col, 1.0);
}
`;

export const floorVert = /* glsl */ `
varying vec3 vWorld;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;

export const floorFrag = /* glsl */ `
uniform vec3 uHorizon; uniform vec3 uMid; uniform vec3 uTop; uniform vec3 uLight; uniform float uBright; uniform vec3 uLamp; uniform float uScale;
varying vec3 vWorld;
void main(){
  float dist = length(vWorld.xz - uLamp.xz) / max(uScale, 0.2);
  vec3 base = mix(uHorizon, uMid, 0.55) * 0.2 + uTop * 0.1;
  vec3 col = base;
  col += uLight * (exp(-dist * 0.85) * 0.5 + exp(-dist * 3.2) * 0.35) * uBright;
  float contact = smoothstep(0.85, 0.3, dist);
  col *= mix(1.0, 0.45, contact);
  float far = smoothstep(5.0, 30.0, length(vWorld - cameraPosition));
  col = mix(col, uHorizon * 0.92 + uMid * 0.08, far);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const orbVert = /* glsl */ `
varying vec3 vNormalW; varying vec3 vPosW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPosW = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const orbFrag = /* glsl */ `
uniform vec3 uLight; uniform vec3 uTop; uniform vec3 uHorizon;
uniform float uBright; uniform float uTime; uniform vec3 uCenter; uniform float uRadius; uniform vec3 uCore;
varying vec3 vNormalW; varying vec3 vPosW;
${noise}
void main(){
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 N = normalize(vNormalW);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 3.0);
  // distance of the view ray to the light core, normalised by the radius
  vec3 rd = -V;
  vec3 oc = (uCenter + uCore * uRadius) - cameraPosition;
  float tca = dot(oc, rd);
  float dd = (dot(oc, oc) - tca * tca) / (uRadius * uRadius);
  float body = exp(-dd * 2.6);
  float hot = exp(-dd * 13.0);
  // milky opal swirls in the glass
  vec3 p = (vPosW - uCenter) / uRadius;
  float n = fbm(p * 1.7 + vec3(0.0, uTime * 0.045, uTime * 0.025));
  float dens = 0.72 + 0.56 * n;
  vec3 col = uLight * (0.16 + body * 0.95 * dens + hot * 0.85) * uBright;
  col += mix(uHorizon, uTop, 0.45) * fres * 0.38;
  col += uLight * fres * 0.22 * uBright;
  vec3 L = normalize(vec3(-0.55, 0.75, 0.6));
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 90.0);
  col += vec3(1.0) * spec * 0.55;
  col = 1.0 - exp(-col * 1.4);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const haloVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

export const haloFrag = /* glsl */ `
uniform vec3 uLight; uniform float uBright; uniform float uK; uniform float uA;
varying vec2 vUv;
void main(){
  vec2 q = vUv - 0.5;
  float r2 = dot(q, q) * 4.0;
  float a = exp(-r2 * uK) * uA * uBright;
  gl_FragColor = vec4(uLight * a, a);
}
`;
