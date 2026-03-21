import React, { useState, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Environment, Float } from "@react-three/drei";
import * as THREE from "three";

// Suppress harmless strict Three.js deprecation warnings flowing from R3F internals
if (!console.warn.__zyrix_patched) {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (typeof args[0] === 'string' && (args[0].includes('THREE.Clock') || args[0].includes('PCFSoftShadowMap'))) {
      return;
    }
    originalWarn(...args);
  };
  console.warn.__zyrix_patched = true;
}

/**
 * ── ZYRIX CHARACTER (3D) ───────────────────────────────────────────────────
 * A friendly 3D robot that waves.
 */
function ZyrixCharacter({ active, angle = 0 }) {
  const group = useRef();
  const arm = useRef();

  // Handle pop-up and waving logic
  useFrame((state, delta) => {
    if (group.current) {
      // Smooth pop up position
      const targetY = active ? 0.8 : -1.5;
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, targetY, 0.1);

      // Rotation based on angle
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, angle, 0.1);
    }

    if (arm.current && active) {
      // Waving animation
      arm.current.rotation.z = Math.sin(state.clock.elapsedTime * 6) * 0.4 + 0.5;
    }
  });

  return (
    <group ref={group} position={[0, -1.5, -0.5]}>
      {/* Head */}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.6, 0.5, 0.4]} />
        <meshStandardMaterial color="#dc2626" />
        {/* Eyes */}
        <mesh position={[-0.15, 0.05, 0.21]}>
          <boxGeometry args={[0.08, 0.08, 0.02]} />
          <meshBasicMaterial color="white" />
        </mesh>
        <mesh position={[0.15, 0.05, 0.21]}>
          <boxGeometry args={[0.08, 0.08, 0.02]} />
          <meshBasicMaterial color="white" />
        </mesh>
      </mesh>

      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.8, 0.7, 0.5]} />
        <meshStandardMaterial color="#1a1a1a" />
        {/* Logo ⚡ Indicator */}
        <mesh position={[0, 0, 0.26]}>
          <planeGeometry args={[0.3, 0.3]} />
          <meshBasicMaterial color="#dc2626" transparent opacity={0.8} />
        </mesh>
      </mesh>

      {/* Waving Arm */}
      <group ref={arm} position={[0.4, 0.2, 0]}>
        <mesh position={[0.2, 0, 0]}>
          <boxGeometry args={[0.4, 0.1, 0.1]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>

      {/* Static Arm */}
      <mesh position={[-0.5, 0.1, 0]}>
        <boxGeometry args={[0.2, 0.1, 0.1]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
    </group>
  );
}

/**
 * ── 3D DOOR COMPONENT ────────────────────────────────────────────────────────
 */
function Door3D({ index, position, shapePath, color }) {
  const [hovered, setHovered] = useState(false);
  const mesh = useRef();

  const shape = useMemo(() => {
    const s = new THREE.Shape();
    // Simplified scaling of the SVG paths for 3D space
    // Path string parsing logic or hardcoded Shape
    if (index === 0) {
      s.moveTo(-0.5, -1);
      s.lineTo(0.5, -1);
      s.lineTo(0.5, 1);
      s.lineTo(-0.5, 1);
    } else if (index === 1) {
      s.moveTo(-0.6, -1);
      s.lineTo(0.6, -1);
      s.lineTo(0.6, 0.6);
      s.lineTo(0, 1.2);
      s.lineTo(-0.6, 0.6);
    } else if (index === 2) {
      s.absarc(0, 0, 0.7, 0, Math.PI, false);
      s.lineTo(-0.7, -1);
      s.lineTo(0.7, -1);
    } else if (index === 3) {
      s.moveTo(-0.3, -1);
      s.lineTo(0.3, -1);
      s.lineTo(0.3, 0.2);
      s.lineTo(0.5, 0.2);
      s.lineTo(0.5, 0.8);
      s.lineTo(-0.5, 0.8);
      s.lineTo(-0.5, 0.2);
      s.lineTo(-0.3, 0.2);
    } else {
      s.moveTo(-0.4, -1);
      s.lineTo(0.4, -1);
      s.lineTo(0.4, 0.5);
      s.lineTo(0.6, 0.5);
      s.lineTo(0.6, 1);
      s.lineTo(-0.6, 1);
      s.lineTo(-0.6, 0.5);
      s.lineTo(-0.4, 0.5);
    }
    return s;
  }, [index]);

  const extrudeSettings = { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05 };

  return (
    <group position={position}>
      <ZyrixCharacter active={hovered} angle={(index - 2) * 0.15} />

      <mesh
        ref={mesh}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        rotation={[0, 0, 0]}
      >
        <extrudeGeometry args={[shape, extrudeSettings]} />
        <meshStandardMaterial
          color={color}
          metalness={0.6}
          roughness={0.2}
          emissive={hovered ? "#dc2626" : "black"}
          emissiveIntensity={hovered ? 0.5 : 0}
        />
      </mesh>

      {/* Door Frame Glow */}
      {hovered && (
        <mesh position={[0, 0, -0.1]}>
          <extrudeGeometry args={[shape, { ...extrudeSettings, depth: 0.05, bevelSize: 0.1 }]} />
          <meshBasicMaterial color="#dc2626" transparent opacity={0.2} />
        </mesh>
      )}
    </group>
  );
}

export default function ThreeBackground() {
  const doors = [
    { pos: [-4, -2, 0], color: "#1e0f0a" },
    { pos: [-2, -2, 0], color: "#190c08" },
    { pos: [0, -2, 0], color: "#140805" },
    { pos: [2, -2, 0], color: "#230f0c" },
    { pos: [4, -2, 0], color: "#280a05" },
  ];

  return (
    <div style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      zIndex: 0,
      background: "radial-gradient(circle at bottom, #1a0f0a 0%, #0b0c0e 70%)",
    }}>
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={50} />

        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          <group position={[0, 0, 0]}>
            {doors.map((d, i) => (
              <Door3D
                key={i}
                index={i}
                position={d.pos}
                color={d.color}
              />
            ))}
          </group>
        </Float>

        {/* Cinematic Backdrop Particles */}
        {Array.from({ length: 40 }).map((_, i) => (
          <Float key={i} speed={2} rotationIntensity={1} floatIntensity={2}>
            <mesh position={[(Math.random() - 0.5) * 15, Math.random() * 10 - 5, -2]}>
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshBasicMaterial color="#dc2626" transparent opacity={0.4} />
            </mesh>
          </Float>
        ))}

        <Environment preset="night" />
      </Canvas>
    </div>
  );
}
