"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { ResolvedInfographic } from "@/lib/types";

interface HeroScene3DProps {
  items: ResolvedInfographic[];
  isActive: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onSelectCard?: (id: string) => void;
}

interface CardPlacement {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  depthSpread: number;
  floatSpeed: number;
  floatAmp: number;
  phase: number;
}

// Balanced right-weighted exhibition field in a bright gallery space
const CARD_PLACEMENTS: CardPlacement[] = [
  { pos: [4.35, 1.35, 0.95], rot: [0.03, -0.32, 0.02], scale: 1.0, depthSpread: 1.45, floatSpeed: 0.42, floatAmp: 0.1, phase: 0.4 },
  { pos: [4.15, -1.75, 1.2], rot: [-0.05, -0.28, -0.02], scale: 0.94, depthSpread: 1.75, floatSpeed: 0.45, floatAmp: 0.09, phase: 1.6 },
  { pos: [6.5, -0.15, -1.6], rot: [0.0, -0.42, 0.01], scale: 1.02, depthSpread: -0.65, floatSpeed: 0.34, floatAmp: 0.08, phase: 2.5 },
  { pos: [2.35, 2.65, -2.2], rot: [0.08, -0.18, 0.02], scale: 0.88, depthSpread: -0.95, floatSpeed: 0.38, floatAmp: 0.1, phase: 3.4 },
  { pos: [1.3, -2.75, -2.5], rot: [-0.1, -0.08, 0.0], scale: 0.85, depthSpread: -1.15, floatSpeed: 0.4, floatAmp: 0.08, phase: 4.3 },
  { pos: [-5.0, 2.4, -2.4], rot: [0.07, 0.3, -0.02], scale: 0.82, depthSpread: -0.8, floatSpeed: 0.36, floatAmp: 0.09, phase: 5.1 },
  { pos: [-5.3, -2.1, -1.7], rot: [-0.05, 0.34, 0.02], scale: 0.84, depthSpread: 1.1, floatSpeed: 0.42, floatAmp: 0.09, phase: 0.9 },
  { pos: [2.1, 0.2, -4.1], rot: [0.02, -0.12, 0.0], scale: 0.9, depthSpread: -1.4, floatSpeed: 0.32, floatAmp: 0.07, phase: 2.0 },
  { pos: [-6.5, 0.2, -3.0], rot: [0.01, 0.38, -0.01], scale: 0.9, depthSpread: -0.8, floatSpeed: 0.34, floatAmp: 0.08, phase: 3.8 },
];

function createCurvedPlaneGeometry(
  width: number,
  height: number,
  curveDepth = 0.13
): THREE.PlaneGeometry {
  const geometry = new THREE.PlaneGeometry(width, height, 20, 10);
  const pos = geometry.attributes.position;
  const halfW = width / 2;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const normalizedX = halfW > 0 ? x / halfW : 0;
    const z = -Math.pow(normalizedX, 2) * curveDepth;
    pos.setZ(i, z);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

function createPlaceholderTexture(title: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#F2F4F0";
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = "#B9C5B4";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 476, 284);

    ctx.fillStyle = "#3F5D37";
    ctx.font = "500 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GreenInformatics", 256, 132);

    ctx.fillStyle = "#1F261F";
    ctx.font = "400 22px Georgia, serif";
    const clipped = title.length > 34 ? `${title.slice(0, 32)}…` : title;
    ctx.fillText(clipped, 256, 174);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function CurvedInfographicCard({
  item,
  placement,
  scrollProgressRef,
  mouseRef,
}: {
  item: ResolvedInfographic;
  placement: CardPlacement;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  const { cardW, cardH } = useMemo(() => {
    const ratio = Math.min(1.85, Math.max(0.72, item.aspectRatio || 1.5));
    const baseArea = 2.95;
    const w = Math.sqrt(baseArea * ratio) * placement.scale;
    const h = w / ratio;
    return { cardW: w, cardH: h };
  }, [item.aspectRatio, placement.scale]);

  const cardGeometry = useMemo(
    () => createCurvedPlaneGeometry(cardW, cardH, 0.13),
    [cardW, cardH]
  );

  const frameGeometry = useMemo(
    () => createCurvedPlaneGeometry(cardW + 0.06, cardH + 0.06, 0.13),
    [cardW, cardH]
  );

  useEffect(() => {
    return () => {
      cardGeometry.dispose();
      frameGeometry.dispose();
    };
  }, [cardGeometry, frameGeometry]);

  useEffect(() => {
    let active = true;
    let loadedTex: THREE.Texture | null = null;

    if (!item.exists) {
      const placeholder = createPlaceholderTexture(item.title);
      setTexture(placeholder);
      return () => {
        placeholder.dispose();
      };
    }

    const loader = new THREE.TextureLoader();
    const optimizedUrl = `/_next/image?url=${encodeURIComponent(item.src)}&w=640&q=75`;

    loader.load(
      optimizedUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        loadedTex = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        if (!active) return;
        const fallback = createPlaceholderTexture(item.title);
        loadedTex = fallback;
        setTexture(fallback);
      }
    );

    return () => {
      active = false;
      loadedTex?.dispose();
    };
  }, [item.exists, item.src, item.title]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    const floatY =
      Math.sin(t * placement.floatSpeed + placement.phase) * placement.floatAmp;
    const floatX =
      Math.cos(t * placement.floatSpeed * 0.65 + placement.phase) * 0.04;

    const targetX = placement.pos[0] * (1 + scroll * 0.22) + floatX - mx * 0.18;
    const targetY = placement.pos[1] * (1 + scroll * 0.1) + floatY + my * 0.12;
    const targetZ = placement.pos[2] + scroll * placement.depthSpread * 2.2;

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      0.08
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.08
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      0.08
    );

    const rotY =
      placement.rot[1] + mx * 0.07 + Math.sin(t * 0.28 + placement.phase) * 0.02;
    const rotX = placement.rot[0] - my * 0.04;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      rotY,
      0.08
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      rotX,
      0.08
    );
    groupRef.current.rotation.z = placement.rot[2];
  });

  return (
    <group ref={groupRef} position={placement.pos} rotation={placement.rot}>
      {/* Delicate silver-matcha backing frame */}
      <mesh geometry={frameGeometry} position={[0, 0, -0.02]}>
        <meshBasicMaterial
          color="#C2CEBC"
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh geometry={cardGeometry}>
        {texture ? (
          <meshStandardMaterial
            key="textured"
            map={texture}
            roughness={0.62}
            metalness={0.0}
            color="#ffffff"
            transparent
            opacity={0.95}
          />
        ) : (
          <meshStandardMaterial
            key="loading"
            color="#EEF2EB"
            roughness={0.8}
            metalness={0.0}
            transparent
            opacity={0.9}
          />
        )}
      </mesh>
    </group>
  );
}

function SoftMatchaDust({
  count = 75,
  scrollProgressRef,
}: {
  count?: number;
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, spriteTexture } = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const matcha = new THREE.Color("#7FA06D");
    const silver = new THREE.Color("#B8C1B6");

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1.5;

      const c = i % 3 === 0 ? silver : matcha;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 48;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
      grad.addColorStop(0, "rgba(255,255,255,0.95)");
      grad.addColorStop(0.45, "rgba(255,255,255,0.45)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 48, 48);
    }
    const tex = new THREE.CanvasTexture(canvas);

    return { geometry: geom, spriteTexture: tex };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      spriteTexture.dispose();
    };
  }, [geometry, spriteTexture]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    pointsRef.current.rotation.y += dt * 0.014;
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.09) * 0.03;
    pointsRef.current.position.z = scrollProgressRef.current * 1.8;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.1}
        map={spriteTexture}
        vertexColors
        transparent
        opacity={0.5}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function CameraRig({
  scrollProgressRef,
  mouseRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera } = useThree();

  useFrame(() => {
    const scroll = scrollProgressRef.current;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    const targetZ = 8.4 - scroll * 3.4;
    const targetX = mx * 0.55;
    const targetY = my * 0.3 - scroll * 0.18;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.07);
    camera.lookAt(0.4, 0, -1.8);
  });

  return null;
}

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function HeroScene3D({
  items,
  isActive,
  scrollProgressRef,
  mouseRef,
}: HeroScene3DProps) {
  const visibleItems = items.slice(0, CARD_PLACEMENTS.length);

  return (
    <CanvasErrorBoundary fallback={null}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <Canvas
          dpr={[1, 1.5]}
          frameloop={isActive ? "always" : "demand"}
          camera={{ position: [0, 0, 8.4], fov: 46, near: 0.1, far: 45 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          style={{ width: "100%", height: "100%" }}
        >
          <fog attach="fog" args={["#FAFBF9", 7.8, 19.5]} />
          <ambientLight intensity={1.75} color="#FFFFFF" />
          <directionalLight position={[5, 8, 6]} intensity={0.65} color="#F6FAF3" />

          <CameraRig
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
          />

          <group>
            {visibleItems.map((item, idx) => (
              <CurvedInfographicCard
                key={item.id}
                item={item}
                placement={CARD_PLACEMENTS[idx]}
                scrollProgressRef={scrollProgressRef}
                mouseRef={mouseRef}
              />
            ))}
          </group>

          <SoftMatchaDust
            count={75}
            scrollProgressRef={scrollProgressRef}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
