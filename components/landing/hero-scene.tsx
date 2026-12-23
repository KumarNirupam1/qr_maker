"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

import { createQrCode } from "@/lib/qr";

const QR_TEXT = "https://qora.studio";
const CARD_PADDING = 0.6;

function roundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height - r);
  context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  context.lineTo(x + r, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function isFinderCell(row: number, col: number, size: number): boolean {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= size - 7) ||
    (row >= size - 7 && col < 7)
  );
}

function drawFinder(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  fill: string | CanvasGradient,
  gapFill: string,
) {
  roundedRectPath(context, x, y, cell * 7, cell * 7, cell * 1.75);
  context.fillStyle = fill;
  context.fill();

  roundedRectPath(
    context,
    x + cell,
    y + cell,
    cell * 5,
    cell * 5,
    cell * 1.25,
  );
  context.fillStyle = gapFill;
  context.fill();

  roundedRectPath(
    context,
    x + cell * 2,
    y + cell * 2,
    cell * 3,
    cell * 3,
    cell * 0.82,
  );
  context.fillStyle = fill;
  context.fill();
}

function createQrCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  const resolution = 1024;
  canvas.width = resolution;
  canvas.height = resolution;

  const context = canvas.getContext("2d");
  if (!context) {
    const fallback = new THREE.CanvasTexture(canvas);
    fallback.colorSpace = THREE.SRGBColorSpace;
    return fallback;
  }

  const qr = createQrCode(QR_TEXT);
  const matrixSize = qr.modules.size;
  const totalCells = matrixSize + CARD_PADDING * 2;
  const cell = resolution / totalCells;

  const gradient = context.createLinearGradient(0, 0, resolution, resolution);
  gradient.addColorStop(0, "#3d22b4");
  gradient.addColorStop(0.42, "#5c39f0");
  gradient.addColorStop(0.78, "#7f5cff");
  gradient.addColorStop(1, "#a174ff");

  context.clearRect(0, 0, resolution, resolution);
  context.fillStyle = gradient;

  for (let row = 0; row < matrixSize; row += 1) {
    for (let col = 0; col < matrixSize; col += 1) {
      if (!qr.modules.get(row, col) || isFinderCell(row, col, matrixSize)) {
        continue;
      }

      const centerX = (col + CARD_PADDING + 0.5) * cell;
      const centerY = (row + CARD_PADDING + 0.5) * cell;
      context.beginPath();
      context.arc(centerX, centerY, cell * 0.435, 0, Math.PI * 2);
      context.fill();
    }
  }

  const finders: [number, number][] = [
    [CARD_PADDING, CARD_PADDING],
    [CARD_PADDING + matrixSize - 7, CARD_PADDING],
    [CARD_PADDING, CARD_PADDING + matrixSize - 7],
  ];

  for (const [col, row] of finders) {
    drawFinder(
      context,
      col * cell,
      row * cell,
      cell,
      gradient,
      "#ffffff",
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createCardGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const r = Math.min(radius, halfWidth, halfHeight);

  shape.moveTo(-halfWidth + r, -halfHeight);
  shape.lineTo(halfWidth - r, -halfHeight);
  shape.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + r);
  shape.lineTo(halfWidth, halfHeight - r);
  shape.quadraticCurveTo(halfWidth, halfHeight, halfWidth - r, halfHeight);
  shape.lineTo(-halfWidth + r, halfHeight);
  shape.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - r);
  shape.lineTo(-halfWidth, -halfHeight + r);
  shape.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + r, -halfHeight);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    bevelSize: 0.028,
    bevelThickness: 0.028,
    curveSegments: 18,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function GlassQrCard({ motionEnabled }: { motionEnabled: boolean }) {
  const texture = useMemo(() => createQrCanvasTexture(), []);
  const frontGeometry = useMemo(
    () => createCardGeometry(2.75, 2.75, 0.055, 0.22),
    [],
  );
  const middleGeometry = useMemo(
    () => createCardGeometry(2.62, 2.62, 0.05, 0.2),
    [],
  );
  const backGeometry = useMemo(
    () => createCardGeometry(2.56, 2.56, 0.05, 0.2),
    [],
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useEffect(() => {
    return () => {
      frontGeometry.dispose();
      middleGeometry.dispose();
      backGeometry.dispose();
    };
  }, [frontGeometry, middleGeometry, backGeometry]);

  return (
    <Float
      speed={motionEnabled ? 1.15 : 0}
      rotationIntensity={motionEnabled ? 0.12 : 0}
      floatIntensity={motionEnabled ? 0.38 : 0}
      floatingRange={[-0.07, 0.09]}
    >
      <group>
        <group position={[-0.62, 0.42, -1.02]} rotation={[0.12, 0.24, 0.2]}>
          <mesh geometry={backGeometry}>
            <meshPhysicalMaterial
              color="#f4a7d8"
              roughness={0.26}
              metalness={0.04}
              clearcoat={0.95}
              clearcoatRoughness={0.18}
              envMapIntensity={1.15}
            />
          </mesh>
        </group>

        <group position={[0.6, -0.28, -0.58]} rotation={[-0.08, -0.18, -0.17]}>
          <mesh geometry={middleGeometry}>
            <meshPhysicalMaterial
              color="#8fd4ff"
              roughness={0.24}
              metalness={0.04}
              clearcoat={0.95}
              clearcoatRoughness={0.16}
              envMapIntensity={1.2}
            />
          </mesh>
        </group>

        <group position={[0, 0.02, 0.06]} rotation={[0.05, -0.14, -0.035]}>
          <mesh geometry={frontGeometry}>
            <meshPhysicalMaterial
              color="#ffffff"
              roughness={0.18}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.1}
              envMapIntensity={1.15}
            />
          </mesh>
          <mesh position={[0, 0, 0.061]}>
            <planeGeometry args={[2.48, 2.48]} />
            <meshBasicMaterial
              map={texture}
              transparent
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function FloatingOrbs({ motionEnabled }: { motionEnabled: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!motionEnabled || !ringRef.current) {
      return;
    }
    ringRef.current.rotation.z += delta * 0.16;
    ringRef.current.rotation.x = Math.sin(ringRef.current.rotation.z) * 0.18;
  });

  return (
    <>
      <Float
        speed={motionEnabled ? 1.6 : 0}
        rotationIntensity={motionEnabled ? 0.4 : 0}
        floatIntensity={motionEnabled ? 0.6 : 0}
      >
        <mesh position={[-2.15, 1.35, -0.25]}>
          <sphereGeometry args={[0.24, 40, 40]} />
          <meshPhysicalMaterial
            color="#c8f56a"
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.2}
          />
        </mesh>
        <mesh position={[-2.1, -1.28, -0.35]}>
          <sphereGeometry args={[0.16, 32, 32]} />
          <meshPhysicalMaterial
            color="#f4a7d8"
            roughness={0.18}
            clearcoat={1}
            envMapIntensity={1.2}
          />
        </mesh>
      </Float>

      <Float
        speed={motionEnabled ? 1.35 : 0}
        rotationIntensity={motionEnabled ? 0.3 : 0}
        floatIntensity={motionEnabled ? 0.5 : 0}
      >
        <mesh position={[2.25, 1.08, -0.3]}>
          <sphereGeometry args={[0.28, 40, 40]} />
          <meshPhysicalMaterial
            color="#6d4aff"
            roughness={0.1}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.4}
          />
        </mesh>
        <mesh position={[2.02, -1.36, -0.42]}>
          <sphereGeometry args={[0.2, 32, 32]} />
          <meshPhysicalMaterial
            color="#8fd4ff"
            roughness={0.16}
            clearcoat={1}
            envMapIntensity={1.2}
          />
        </mesh>
      </Float>

      <Float
        speed={motionEnabled ? 0.95 : 0}
        rotationIntensity={motionEnabled ? 0.25 : 0}
        floatIntensity={motionEnabled ? 0.35 : 0}
      >
        <mesh
          ref={ringRef}
          position={[2.12, -0.32, -1.25]}
          rotation={[0.55, 0.3, 0]}
        >
          <torusGeometry args={[0.56, 0.105, 32, 72]} />
          <meshPhysicalMaterial
            color="#7b58ff"
            roughness={0.14}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.3}
          />
        </mesh>
      </Float>
    </>
  );
}

function SceneRig({
  motionEnabled,
  children,
}: {
  motionEnabled: boolean;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const aspect = size.width / Math.max(1, size.height);
      const distance = aspect < 0.85 ? 10.6 : aspect < 1.45 ? 9.1 : 7.9;
      camera.position.set(0, 0, distance);
      camera.updateProjectionMatrix();
    }
  }, [camera, size]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    if (!motionEnabled) {
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, 0, 0.2);
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, 0, 0.2);
      return;
    }

    const targetX = state.pointer.y * 0.11;
    const targetY = state.pointer.x * 0.16;
    const damping = 1 - Math.exp(-delta * 4.5);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetX, damping);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetY, damping);
  });

  return <group ref={groupRef}>{children}</group>;
}

export function HeroScene({ motionEnabled }: { motionEnabled: boolean }) {
  return (
    <div className="h-full w-full" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={motionEnabled ? "always" : "demand"}
        camera={{ position: [0, 0, 7.9], fov: 30, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={1.15} />
          <directionalLight
            position={[4.5, 6, 5]}
            intensity={2.2}
            color="#ffffff"
          />
          <directionalLight
            position={[-5, 2, 3]}
            intensity={1.1}
            color="#c8b9ff"
          />
          <pointLight
            position={[0, -3, 2.5]}
            intensity={2}
            color="#ffd2ec"
          />

          <Environment resolution={128} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="circle"
                intensity={4}
                rotation-x={Math.PI / 2}
                position={[0, 5, -9]}
                scale={2}
                color="#ffffff"
              />
              <Lightformer
                form="rect"
                intensity={3}
                rotation-y={Math.PI / 2}
                position={[-5, 1, -1]}
                scale={[10, 10, 1]}
                color="#d4c6ff"
              />
              <Lightformer
                form="rect"
                intensity={2.5}
                rotation-y={-Math.PI / 2}
                position={[10, 1, 0]}
                scale={[20, 4, 1]}
                color="#b5e1ff"
              />
              <Lightformer
                form="ring"
                intensity={2}
                rotation-x={Math.PI / 2}
                position={[0, 8, 0]}
                scale={1.6}
                color="#ffd6ee"
              />
            </group>
          </Environment>

          <SceneRig motionEnabled={motionEnabled}>
            <GlassQrCard motionEnabled={motionEnabled} />
            <FloatingOrbs motionEnabled={motionEnabled} />
            <Sparkles
              count={38}
              scale={[6.8, 4.7, 2.4]}
              size={2.2}
              speed={motionEnabled ? 0.32 : 0}
              color="#8b6cff"
              opacity={0.55}
            />
          </SceneRig>
        </Suspense>
      </Canvas>
    </div>
  );
}
