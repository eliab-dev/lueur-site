"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { live } from "./live";
import { LAYOUTS, useLueur } from "./store";
import { floorFrag, floorVert, haloFrag, haloVert, orbFrag, orbVert, skyFrag, skyVert } from "./shaders";

const FLOOR_Y = -1.1;
const v3 = (c: [number, number, number]) => new THREE.Vector3(c[0], c[1], c[2]);

const FINISHES = {
  chalk: { color: "#E4DFD6", rough: 0.62, metal: 0.04 },
  smoke: { color: "#34353B", rough: 0.36, metal: 0.4 },
  copper: { color: "#B8683A", rough: 0.3, metal: 0.88 },
} as const;

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = 0.32;
    return () => {
      tex.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTop: { value: new THREE.Vector3() },
          uMid: { value: new THREE.Vector3() },
          uHorizon: { value: new THREE.Vector3() },
          uSun: { value: new THREE.Vector3() },
          uSunPos: { value: new THREE.Vector2() },
          uStars: { value: 0 },
          uTime: { value: 0 },
          uAspect: { value: 1.7 },
          uHorizonY: { value: 0.5 },
        },
      }),
    []
  );
  useFrame((state) => {
    const L = live.look;
    const u = mat.uniforms;
    u.uTop.value.copy(v3(L.top));
    u.uMid.value.copy(v3(L.mid));
    u.uHorizon.value.copy(v3(L.horizon));
    u.uSun.value.copy(v3(L.light)).multiplyScalar(0.55 + 0.45 * L.brightness);
    u.uSunPos.value.set(L.sun[0], L.sun[1]);
    u.uStars.value = L.stars;
    u.uTime.value = state.clock.elapsedTime;
    u.uAspect.value = state.size.width / state.size.height;
  });
  return (
    <mesh frustumCulled={false} renderOrder={-10} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

function Lamp() {
  const group = useRef<THREE.Group>(null!);
  const orbRef = useRef<THREE.Mesh>(null!);
  const lightRef = useRef<THREE.PointLight>(null!);
  const hemiRef = useRef<THREE.HemisphereLight>(null!);
  const baseMat = useRef<THREE.MeshStandardMaterial>(null!);
  const cur = useRef({ x: LAYOUTS.hero.x, y: 0, s: 1 });
  const target = useMemo(() => new THREE.Color(), []);

  const orbMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: orbVert,
        fragmentShader: orbFrag,
        uniforms: {
          uLight: { value: new THREE.Vector3(1, 0.8, 0.6) },
          uTop: { value: new THREE.Vector3() },
          uHorizon: { value: new THREE.Vector3() },
          uBright: { value: 1 },
          uTime: { value: 0 },
          uCenter: { value: new THREE.Vector3() },
          uRadius: { value: 1 },
          uCore: { value: new THREE.Vector3(0, 0, 0.3) },
        },
      }),
    []
  );
  const haloMats = useMemo(
    () =>
      [
        { k: 1.15, a: 0.34 },
        { k: 3.2, a: 0.5 },
      ].map(
        ({ k, a }) =>
          new THREE.ShaderMaterial({
            vertexShader: haloVert,
            fragmentShader: haloFrag,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: {
              uLight: { value: new THREE.Vector3(1, 0.8, 0.6) },
              uBright: { value: 1 },
              uK: { value: k },
              uA: { value: a },
            },
          })
      ),
    []
  );
  const floorMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: floorVert,
        fragmentShader: floorFrag,
        uniforms: {
          uHorizon: { value: new THREE.Vector3() },
          uMid: { value: new THREE.Vector3() },
          uTop: { value: new THREE.Vector3() },
          uLight: { value: new THREE.Vector3() },
          uBright: { value: 1 },
          uLamp: { value: new THREE.Vector3() },
          uScale: { value: 1 },
        },
      }),
    []
  );

  useFrame((state, dt) => {
    const s = useLueur.getState();
    const L = live.look;
    const lay = LAYOUTS[s.section] ?? LAYOUTS.hero;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 2.6);
    const c = cur.current;
    c.x += (lay.x - c.x) * k;
    c.y += (lay.y - c.y) * k;
    c.s += (lay.s - c.s) * k;
    const p = live.ptr;
    const t = state.clock.elapsedTime;
    const g = group.current;
    g.position.set(c.x, FLOOR_Y + c.y + Math.sin(t * 0.7) * 0.012, 0);
    g.scale.setScalar(c.s);
    g.rotation.y = p.x * 0.22 + Math.sin(t * 0.25) * 0.05;
    g.rotation.x = -p.y * 0.04;

    const light = v3(L.light);
    const center = new THREE.Vector3();
    orbRef.current.getWorldPosition(center);
    const u = orbMat.uniforms;
    u.uLight.value.copy(light);
    u.uTop.value.copy(v3(L.top));
    u.uHorizon.value.copy(v3(L.horizon));
    u.uBright.value = 0.55 + 0.6 * L.brightness;
    u.uTime.value = t;
    u.uCenter.value.copy(center);
    u.uRadius.value = c.s;
    u.uCore.value.set(p.x * 0.3, p.y * 0.24 + 0.04, 0.35);

    haloMats.forEach((m) => {
      m.uniforms.uLight.value.copy(light);
      m.uniforms.uBright.value = 0.35 + 0.75 * L.brightness;
    });
    const f = floorMat.uniforms;
    f.uHorizon.value.copy(v3(L.horizon));
    f.uMid.value.copy(v3(L.mid));
    f.uTop.value.copy(v3(L.top));
    f.uLight.value.copy(light);
    f.uBright.value = 0.4 + 0.75 * L.brightness;
    f.uLamp.value.set(c.x, 0, 0);
    f.uScale.value = c.s;

    lightRef.current.color.setRGB(L.light[0], L.light[1], L.light[2], THREE.SRGBColorSpace);
    lightRef.current.intensity = 7 + 9 * L.brightness;
    hemiRef.current.color.setRGB(L.mid[0], L.mid[1], L.mid[2], THREE.SRGBColorSpace);
    hemiRef.current.groundColor.setRGB(L.horizon[0] * 0.4, L.horizon[1] * 0.4, L.horizon[2] * 0.4, THREE.SRGBColorSpace);

    const fin = FINISHES[s.finish];
    target.set(fin.color);
    baseMat.current.color.lerp(target, k);
    baseMat.current.roughness += (fin.rough - baseMat.current.roughness) * k;
    baseMat.current.metalness += (fin.metal - baseMat.current.metalness) * k;
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} intensity={1.1} />
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, 0]} material={floorMat}>
        <planeGeometry args={[120, 120]} />
      </mesh>
      <group ref={group}>
        <mesh position={[0, 0.31, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 0.62, 96, 1]} />
          <meshStandardMaterial ref={baseMat} color={FINISHES.chalk.color} roughness={0.62} metalness={0.04} />
        </mesh>
        <mesh position={[0, 0.635, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.405, 0.03, 24, 128]} />
          <meshStandardMaterial color="#C8A05C" roughness={0.28} metalness={0.92} />
        </mesh>
        <mesh ref={orbRef} position={[0, 1.66, 0]} material={orbMat}>
          <sphereGeometry args={[1, 128, 96]} />
        </mesh>
        <pointLight ref={lightRef} position={[0, 1.66, 0.2]} intensity={10} distance={0} decay={2} />
        <Billboard position={[0, 1.66, -0.25]}>
          <mesh material={haloMats[0]} renderOrder={2}>
            <planeGeometry args={[9, 9]} />
          </mesh>
          <mesh material={haloMats[1]} renderOrder={3}>
            <planeGeometry args={[3.6, 3.6]} />
          </mesh>
        </Billboard>
      </group>
    </>
  );
}

export default function Scene() {
  return (
    <Canvas
      className="scene-canvas"
      dpr={[1, 2]}
      flat
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.35, 8], fov: 30, near: 0.1, far: 200 }}
      eventSource={undefined}
      style={{ pointerEvents: "none" }}
    >
      <Env />
      <Sky />
      <Lamp />
    </Canvas>
  );
}
