"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { CameraController } from "./CameraController";
import { Universe } from "../space/Universe";
import { useRef, useState } from "react";
import * as THREE from "three";

function SpaceDust() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 350;
  
  const [dustPositions] = useState(() => {
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 100;
      pts[i * 3 + 1] = (Math.random() - 0.5) * 50;
      pts[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    return pts;
  });

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = time * 0.015;
    pointsRef.current.rotation.x = time * 0.005;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[dustPositions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#38bdf8"
        size={0.08}
        sizeAttenuation={true}
        transparent
        opacity={0.35}
        depthWrite={false}
      />
    </points>
  );
}

function CosmicDustBelt() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 600;
  
  const [positions] = useState(() => {
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 20.0 + Math.random() * 15.0; // Orbiting between 20 and 35 radius
      const angle = Math.random() * Math.PI * 2;
      pts[i * 3] = Math.cos(angle) * radius;
      pts[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
      pts[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return pts;
  });

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.005;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#fbbf24"
        size={0.12}
        sizeAttenuation={true}
        transparent
        opacity={0.25}
        depthWrite={false}
      />
    </points>
  );
}

function Nebulae() {
  return (
    <group>
      {/* Large colorful nebula gas sheet 1 */}
      <mesh position={[-15, -5, -25]} rotation={[0.5, 0.2, 0.1]}>
        <planeGeometry args={[80, 80]} />
        <meshBasicMaterial
          color="#06b6d4"
          transparent
          opacity={0.06}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Large colorful nebula gas sheet 2 */}
      <mesh position={[25, 5, 25]} rotation={[-0.3, 0.5, 0.4]}>
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial
          color="#ea580c"
          transparent
          opacity={0.04}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Large colorful nebula gas sheet 3 */}
      <mesh position={[0, -10, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshBasicMaterial
          color="#a855f7"
          transparent
          opacity={0.05}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function ShootingStar() {
  const starRef = useRef<THREE.Mesh>(null);
  const [velocity] = useState(() => new THREE.Vector3(
    -12 - Math.random() * 8, 
    -4 - Math.random() * 4, 
    -5 + Math.random() * 10
  ));

  useFrame((state, delta) => {
    if (!starRef.current) return;
    starRef.current.position.addScaledVector(velocity, delta);
    
    // Reset if it goes out of bounds
    if (starRef.current.position.x < -60 || starRef.current.position.y < -30) {
      starRef.current.position.set(
        30 + Math.random() * 30, 
        15 + Math.random() * 15, 
        -40 + Math.random() * 20
      );
    }
  });

  return (
    <mesh ref={starRef} position={[30, 15, -30]}>
      <sphereGeometry args={[0.06, 8, 8]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
  );
}

export function SpaceViewport() {
  return (
    <div className="w-full h-full absolute inset-0 z-0 bg-[#010103] overflow-hidden">
      <Canvas
        camera={{ position: [0, 32, 42], fov: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#010103"]} />
        
        {/* Ambient universe lighting */}
        <ambientLight intensity={0.25} />
        
        {/* Nebula lights casting colors from the deep dark */}
        <pointLight position={[-35, 10, -35]} color="#06b6d4" intensity={4} distance={60} decay={1.5} />
        <pointLight position={[35, -10, 35]} color="#ea580c" intensity={3} distance={60} decay={1.5} />
        <pointLight position={[0, 15, -45]} color="#a855f7" intensity={5} distance={70} decay={1.2} />
        
        {/* Galactic starfield sky */}
        <Stars 
          radius={120} 
          depth={60} 
          count={5000} 
          factor={6} 
          saturation={0.8} 
          fade 
          speed={0.6} 
        />
        
        {/* Cosmic dust, nebulae, and shooting star accents */}
        <SpaceDust />
        <CosmicDustBelt />
        <Nebulae />
        <ShootingStar />
        
        {/* The 3D Universe Tree */}
        <Universe />
        
        {/* Camera transitions manager (integrating drei CameraControls) */}
        <CameraController />
      </Canvas>
    </div>
  );
}
export default SpaceViewport;
