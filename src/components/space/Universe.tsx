import React, { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Line, Html } from "@react-three/drei";
import { useUniverseStore, SystemData, PlanetData, MoonData, SatelliteData } from "@/store/useUniverseStore";

// Helper to draw orbit paths
function OrbitLine({ radius, color }: { radius: number; color: string }) {
  const points = useMemo(() => {
    const pts = [];
    const segments = 64;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
    }
    return pts;
  }, [radius]);
  
  return <Line points={points} color={color} lineWidth={1} opacity={0.25} transparent={true} />;
}

// Orbiting particles halo around each solar system core
function SystemDust({ color, count = 45 }: { color: string; count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  
  const [points] = useState(() => {
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 2.0 + Math.random() * 1.6;
      const angle = Math.random() * Math.PI * 2;
      pts[i * 3] = Math.cos(angle) * radius;
      pts[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
      pts[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return pts;
  });

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = time * 0.12;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.06} sizeAttenuation={true} transparent opacity={0.5} />
    </points>
  );
}

// Procedural 3D Sport Sun Asset Component
function SportSunAsset({
  sportId,
  color,
  hovered
}: {
  sportId: string;
  color: string;
  hovered: boolean;
}) {
  const normId = sportId.toLowerCase();
  
  if (normId.includes("football") || normId.includes("soccer")) {
    // Blue plasma fusion core with subtle hexagonal energy patterns
    return (
      <group>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            emissiveIntensity={hovered ? 2.5 : 1.5}
            roughness={0.15}
            metalness={0.9}
          />
        </mesh>
        <mesh scale={hovered ? 1.18 : 1.03}>
          <icosahedronGeometry args={[1.22, 1]} />
          <meshBasicMaterial color="#38bdf8" wireframe={true} transparent opacity={0.65} />
        </mesh>
      </group>
    );
  }
  
  if (normId.includes("cricket")) {
    // White-blue stellar core with subtle seam-like plasma trails
    return (
      <group>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#0ea5e9"
            emissiveIntensity={hovered ? 2.8 : 1.8}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={hovered ? 1.18 : 1.03}>
          <torusGeometry args={[1.2, 0.03, 12, 48]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
      </group>
    );
  }
  
  if (normId.includes("basketball")) {
    // Orange stellar reactor with glowing channel lines
    return (
      <group>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshStandardMaterial
            color="#ea580c"
            emissive="#f97316"
            emissiveIntensity={hovered ? 3.0 : 2.0}
            roughness={0.1}
            metalness={0.9}
          />
        </mesh>
        <mesh scale={hovered ? 1.16 : 1.01}>
          <torusGeometry args={[1.2, 0.015, 6, 48]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={hovered ? 1.16 : 1.01}>
          <torusGeometry args={[1.2, 0.015, 6, 48]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      </group>
    );
  }
  
  if (normId.includes("tennis")) {
    // Green-yellow plasma star with soft particle corona
    return (
      <group>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshStandardMaterial
            color="#a3e635"
            emissive="#84cc16"
            emissiveIntensity={hovered ? 2.5 : 1.6}
            roughness={0.9}
          />
        </mesh>
        <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]} scale={hovered ? 1.16 : 1.01}>
          <torusGeometry args={[1.2, 0.02, 6, 48]} />
          <meshBasicMaterial color="#ecfdf5" transparent opacity={0.8} />
        </mesh>
      </group>
    );
  }
  
  if (normId.includes("baseball")) {
    // White-red plasma star with dual seam lines
    return (
      <group>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshStandardMaterial
            color="#f1f5f9"
            emissive="#e2e8f0"
            emissiveIntensity={1.2}
            roughness={0.15}
            metalness={0.85}
          />
        </mesh>
        <mesh rotation={[Math.PI / 4, 0, 0]} scale={hovered ? 1.16 : 1.01}>
          <torusGeometry args={[1.2, 0.015, 6, 48]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <mesh rotation={[-Math.PI / 4, 0, 0]} scale={hovered ? 1.16 : 1.01}>
          <torusGeometry args={[1.2, 0.015, 6, 48]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>
    );
  }
  
  if (normId.includes("hockey")) {
    // Dark metallic engine puck shield core
    return (
      <group rotation={[Math.PI / 3.2, Math.PI / 5, 0]}>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <cylinderGeometry args={[1.3, 1.3, 0.6, 32]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive="#334155"
            emissiveIntensity={hovered ? 1.5 : 0.8}
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>
        <mesh scale={hovered ? 1.17 : 1.02}>
          <cylinderGeometry args={[1.32, 1.32, 0.62, 32]} />
          <meshBasicMaterial color="#0284c7" wireframe={true} transparent opacity={0.65} />
        </mesh>
      </group>
    );
  }
  
  if (normId.includes("formula 1") || normId.includes("f1")) {
    // Fusion engine core / Arc reactor
    return (
      <group>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <cylinderGeometry args={[0.7, 0.7, 1.6, 16]} />
          <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={hovered ? 3.0 : 1.8} />
        </mesh>
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[1.35, 0.03, 8, 32]} />
          <meshBasicMaterial color="#fca5a5" transparent opacity={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          <torusGeometry args={[1.55, 0.02, 6, 32]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.6} />
        </mesh>
      </group>
    );
  }
  
  if (normId.includes("games") || normId.includes("esports") || normId.includes("gaming")) {
    // Digital quantum core
    return (
      <group>
        <mesh scale={hovered ? 1.15 : 1.0}>
          <boxGeometry args={[1.15, 1.15, 1.15]} />
          <meshStandardMaterial
            color="#c084fc"
            roughness={0.1}
            metalness={0.9}
            emissive="#a855f7"
            emissiveIntensity={hovered ? 2.5 : 1.5}
          />
        </mesh>
        <mesh scale={hovered ? 1.25 : 1.15}>
          <boxGeometry args={[1.45, 1.45, 1.45]} />
          <meshBasicMaterial color="#22d3ee" wireframe={true} transparent opacity={0.8} />
        </mesh>
      </group>
    );
  }
  
  // Default glowing star sphere with a planetary ring
  return (
    <group>
      <mesh scale={hovered ? 1.15 : 1.0}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.3} roughness={0.1} metalness={0.9} />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0, 0]} scale={hovered ? 1.15 : 1.05}>
        <ringGeometry args={[1.65, 2.25, 32]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

// 1. Satellite Node (Prediction Market)
const SatelliteNode = React.memo(function SatelliteNode({
  satellite,
  index,
  total,
  moonPosition
}: {
  satellite: SatelliteData;
  index: number;
  total: number;
  moonPosition: [number, number, number];
}) {
  const zoomToSatellite = useUniverseStore((state) => state.zoomToSatellite);
  const activeSatellite = useUniverseStore((state) => state.activeSatellite);
  const isSelected = activeSatellite?.id === satellite.id;
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Orbit parameters
  const radius = 1.0;
  const speed = 0.5 + index * 0.1;

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    const angle = (index / total) * Math.PI * 2 + time * speed * 0.2;
    
    // Position orbiting around the moon
    meshRef.current.position.set(
      moonPosition[0] + Math.cos(angle) * radius,
      moonPosition[1] + Math.sin(time * 1.5 + index) * 0.05, // Subtle wave height
      moonPosition[2] + Math.sin(angle) * radius
    );
    
    // Spin the satellite
    meshRef.current.rotation.y = time * 0.5;
    meshRef.current.rotation.x = time * 0.2;
  });

  const getBeaconColor = () => {
    if (satellite.userPrediction) return "#10b981"; // User predicted -> green
    if (satellite.status === "RESOLVED") return "#3b82f6"; // Completed -> blue
    return "#06b6d4"; // Active -> cyan
  };

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    zoomToSatellite(satellite.id);
  };

  return (
    <group>
      <mesh
        ref={meshRef}
        scale={hovered ? 1.45 : 1.0}
        onClick={handleSelect}
        onDoubleClick={handleSelect}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshStandardMaterial
          color={isSelected ? "#ec4899" : "#64748b"}
          metalness={0.9}
          roughness={0.1}
          emissive={getBeaconColor()}
          emissiveIntensity={hovered || isSelected ? 1.5 : 0.4}
        />
        
        {/* Solar panels */}
        <mesh position={[0.2, 0, 0]}>
          <boxGeometry args={[0.25, 0.02, 0.1]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>
        <mesh position={[-0.2, 0, 0]}>
          <boxGeometry args={[0.25, 0.02, 0.1]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>

        {(hovered || isSelected) && (
          <Html distanceFactor={6} position={[0, 0.3, 0]} center>
            <div className="px-2 py-1 glass-hud rounded border border-cyan-500/30 text-[9px] font-mono text-cyan-400 whitespace-nowrap pointer-events-none select-none">
              {satellite.name}
              <div className="text-[7px] text-slate-400 mt-0.5">
                Pool: {Math.floor(satellite.poolYes + satellite.poolNo)} Credits | Odds: {satellite.oddsYes}x / {satellite.oddsNo}x
              </div>
            </div>
          </Html>
        )}
      </mesh>
    </group>
  );
});

// 2. Moon Node (Match)
const MoonNode = React.memo(function MoonNode({
  moon,
  planetPosition,
  systemColor
}: {
  moon: MoonData;
  planetPosition: [number, number, number];
  systemColor: string;
}) {
  const zoomToMoon = useUniverseStore((state) => state.zoomToMoon);
  const activeMoon = useUniverseStore((state) => state.activeMoon);
  const tier = useUniverseStore((state) => state.tier);
  const isSelected = activeMoon?.id === moon.id;
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  const absMoonPos: [number, number, number] = [
    planetPosition[0] + moon.position[0],
    planetPosition[1] + moon.position[1],
    planetPosition[2] + moon.position[2]
  ];

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.y = time * 0.3;
  });

  const showSatellites = isSelected && (tier === "MOON" || tier === "SATELLITE");

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    zoomToMoon(moon.id);
  };

  return (
    <group>
      <mesh
        ref={meshRef}
        position={absMoonPos}
        scale={hovered ? 1.3 : 1.0}
        onClick={handleSelect}
        onDoubleClick={handleSelect}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial
          color={isSelected ? "#ec4899" : "#e2e8f0"}
          roughness={0.8}
          metalness={0.1}
          emissive={isSelected ? "#ec4899" : systemColor}
          emissiveIntensity={hovered || isSelected ? 0.6 : 0.15}
        />

        {/* Atmospheric glow shell for Moons */}
        <mesh scale={1.15}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshBasicMaterial
            color={systemColor}
            transparent={true}
            opacity={0.15}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {(hovered || isSelected) && (
          <Html distanceFactor={8} position={[0, 0.45, 0]} center>
            <div className="px-2 py-1 glass-hud rounded border border-white/10 text-[10px] font-sans font-bold text-white whitespace-nowrap pointer-events-none select-none shadow-lg text-center">
              {moon.name}
              <div className="text-[7px] font-normal text-slate-400 mt-0.5">{moon.satellites.length} Market(s)</div>
            </div>
          </Html>
        )}
      </mesh>

      {showSatellites && (
        <group position={absMoonPos}>
          <OrbitLine radius={1.0} color={systemColor} />
        </group>
      )}

      {showSatellites &&
        moon.satellites.map((sat, i) => (
          <SatelliteNode
            key={sat.id}
            satellite={sat}
            index={i}
            total={moon.satellites.length}
            moonPosition={absMoonPos}
          />
        ))}
    </group>
  );
});

// 3. Planet Node (Tournament / League)
const PlanetNode = React.memo(function PlanetNode({
  planet,
  systemPosition,
  systemColor
}: {
  planet: PlanetData;
  systemPosition: [number, number, number];
  systemColor: string;
}) {
  const zoomToPlanet = useUniverseStore((state) => state.zoomToPlanet);
  const activePlanet = useUniverseStore((state) => state.activePlanet);
  const tier = useUniverseStore((state) => state.tier);
  const isSelected = activePlanet?.id === planet.id;
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  const absPlanetPos: [number, number, number] = [
    systemPosition[0] + planet.position[0],
    systemPosition[1] + planet.position[1],
    systemPosition[2] + planet.position[2]
  ];

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.y = time * 0.15;
  });

  const showMoons = isSelected && (tier === "PLANET" || tier === "MOON" || tier === "SATELLITE");

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    zoomToPlanet(planet.id);
  };

  return (
    <group>
      <mesh
        ref={meshRef}
        position={absPlanetPos}
        scale={hovered ? 1.25 : 1.0}
        onClick={handleSelect}
        onDoubleClick={handleSelect}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshPhysicalMaterial
          color={planet.color}
          transparent={true}
          opacity={0.55}
          roughness={0.05}
          metalness={0.1}
          transmission={0.85}
          thickness={0.6}
          ior={1.45}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
          emissive={planet.color}
          emissiveIntensity={hovered || isSelected ? 1.0 : 0.4}
        />
        
        {/* Telemetry shield grid (subtle futuristic wireframe grid) */}
        <mesh scale={1.02}>
          <sphereGeometry args={[0.7, 16, 16]} />
          <meshBasicMaterial
            color={planet.color}
            wireframe={true}
            transparent={true}
            opacity={0.15}
          />
        </mesh>
        
        {/* Core solid sphere */}
        <mesh>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshStandardMaterial
            color="#080c18"
            roughness={0.15}
            metalness={0.95}
            emissive={planet.color}
            emissiveIntensity={0.1}
          />
        </mesh>

        {/* Atmosphere glow shell */}
        <mesh scale={1.1}>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshBasicMaterial
            color={planet.color}
            transparent={true}
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Planet Saturn-like glowing ring */}
        <mesh rotation={[Math.PI / 2.3, 0, 0]} scale={1.05}>
          <ringGeometry args={[0.85, 1.35, 32]} />
          <meshBasicMaterial color={planet.color} side={THREE.DoubleSide} transparent={true} opacity={0.3} />
        </mesh>

        {(hovered || isSelected) && (
          <Html distanceFactor={10} position={[0, 0.9, 0]} center>
            <div className="px-3 py-1 glass-hud rounded-md border border-white/10 text-xs font-sans font-bold text-white whitespace-nowrap pointer-events-none select-none shadow-2xl">
              🪐 {planet.name}
              <div className="text-[8px] font-normal text-slate-400 max-w-[120px] truncate">{planet.moons.length} Fixtures</div>
            </div>
          </Html>
        )}
      </mesh>

      {showMoons && (
        <group position={absPlanetPos}>
          {planet.moons.map((moon) => {
            const dist = Math.sqrt(
              moon.position[0] ** 2 + moon.position[1] ** 2 + moon.position[2] ** 2
            );
            return <OrbitLine key={`orbit-${moon.id}`} radius={dist} color={systemColor} />;
          })}
        </group>
      )}

      {showMoons &&
        planet.moons.map((moon) => (
          <MoonNode
            key={moon.id}
            moon={moon}
            planetPosition={absPlanetPos}
            systemColor={systemColor}
          />
        ))}
    </group>
  );
});

// 4. Solar System Node (Sport)
const SolarSystemNode = React.memo(function SolarSystemNode({
  system
}: {
  system: SystemData;
}) {
  const zoomToSystem = useUniverseStore((state) => state.zoomToSystem);
  const activeSystem = useUniverseStore((state) => state.activeSystem);
  const tier = useUniverseStore((state) => state.tier);
  const isSelected = activeSystem?.id === system.id;
  const [hovered, setHovered] = useState(false);
  const sunRef = useRef<THREE.Group>(null);
  const hologramRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (sunRef.current) {
      sunRef.current.rotation.y = time * (system.id === "formula 1" ? 0.28 : 0.08);
      sunRef.current.rotation.x = time * (system.id === "games" ? 0.12 : 0.0);
    }
    if (hologramRef.current) {
      hologramRef.current.rotation.y = -time * 0.4;
      hologramRef.current.position.y = system.position[1] + 1.8 + Math.sin(time * 2) * 0.1;
    }
  });

  const showPlanets = isSelected && tier !== "UNIVERSE";

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    zoomToSystem(system.id);
  };

  return (
    <group>
      {/* Invisible raycast helper sphere to capture pointer events reliably */}
      <mesh
        position={system.position}
        onClick={handleSelect}
        onDoubleClick={handleSelect}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[1.6, 8, 8]} />
        <meshBasicMaterial visible={false} transparent opacity={0} />
      </mesh>

      <group
        ref={sunRef}
        position={system.position}
      >
        {/* Procedural Sport sun representation */}
        <SportSunAsset sportId={system.id} color={system.color} hovered={hovered} />
        
        {/* Orbiting particle dust halo around the sport core */}
        <SystemDust color={system.color} />

        <pointLight color={system.color} intensity={hovered ? 8 : 4} distance={30} decay={1.2} />

        {(hovered || isSelected) && (
          <Html distanceFactor={14} position={[0, 2.0, 0]} center>
            <div className="px-4 py-1.5 glass-hud rounded-lg border border-amber-500/30 text-sm font-sans font-extrabold text-amber-300 uppercase tracking-widest whitespace-nowrap pointer-events-none select-none shadow-2xl">
              ☀️ {system.name}
            </div>
          </Html>
        )}
      </group>

      {showPlanets && (
        <mesh
          ref={hologramRef}
          position={[system.position[0], system.position[1] + 1.8, system.position[2]]}
        >
          <octahedronGeometry args={[0.25]} />
          <meshBasicMaterial
            color="#06b6d4"
            wireframe={true}
            transparent={true}
            opacity={0.8}
          />
          <Html distanceFactor={8} position={[0, 0.4, 0]} center>
            <div className="px-1.5 py-0.5 glass-hud border border-cyan-500/40 rounded text-[8px] font-mono text-cyan-300 flex items-center gap-1 select-none pointer-events-none">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
              {system.agentName}
            </div>
          </Html>
        </mesh>
      )}

      {showPlanets && (
        <group position={system.position}>
          {system.planets.map((planet) => {
            const dist = Math.sqrt(
              planet.position[0] ** 2 + planet.position[1] ** 2 + planet.position[2] ** 2
            );
            return <OrbitLine key={`orbit-${planet.id}`} radius={dist} color={system.color} />;
          })}
        </group>
      )}

      {showPlanets &&
        system.planets.map((planet) => (
          <PlanetNode
            key={planet.id}
            planet={planet}
            systemPosition={system.position}
            systemColor={system.color}
          />
        ))}
    </group>
  );
});

// 5. Main Universe component (renders all systems)
export function Universe() {
  const systems = useUniverseStore((state) => state.systems);
  const tier = useUniverseStore((state) => state.tier);

  return (
    <group>
      <gridHelper args={[60, 30, "#0c0d16", "#040408"]} position={[0, -2, 0]} />

      {tier === "UNIVERSE" && (
        <group position={[0, 0, 0]}>
          {systems.map((sys) => {
            const dist = Math.sqrt(sys.position[0] ** 2 + sys.position[2] ** 2);
            return <OrbitLine key={`root-orbit-${sys.id}`} radius={dist} color="#475569" />;
          })}
        </group>
      )}

      {systems.map((sys) => (
        <SolarSystemNode key={sys.id} system={sys} />
      ))}
    </group>
  );
}
