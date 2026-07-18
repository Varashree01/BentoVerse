import { useEffect, useRef } from "react";
import { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useUniverseStore } from "@/store/useUniverseStore";

export function CameraController() {
  const controlsRef = useRef<CameraControls>(null);
  const navigation = useUniverseStore((state) => state.navigation);
  const tier = useUniverseStore((state) => state.tier);
  const lastTransitionRef = useRef(0);

  // Animate camera look-at position and target vector when coordinates shift
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Temporarily release distance limits so camera can transition freely without clipping
    controls.maxDistance = 1000;
    controls.minDistance = 0.01;
    controls.truckSpeed = 0;

    controls.smoothTime = navigation.transitionMs / 1000;

    void controls.setLookAt(
      navigation.cameraPosition[0],
      navigation.cameraPosition[1],
      navigation.cameraPosition[2],
      navigation.cameraTarget[0],
      navigation.cameraTarget[1],
      navigation.cameraTarget[2],
      true
    ).then(() => {
      // Re-apply tier constraints once transition completes
      const currentTier = useUniverseStore.getState().tier;
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      if (currentTier === "UNIVERSE") {
        ctrl.maxDistance = 60;
        ctrl.minDistance = 15;
      } else if (currentTier === "SYSTEM") {
        ctrl.maxDistance = 25;
        ctrl.minDistance = 8;
      } else if (currentTier === "PLANET") {
        ctrl.maxDistance = 12;
        ctrl.minDistance = 4;
      } else if (currentTier === "MOON") {
        ctrl.maxDistance = 6;
        ctrl.minDistance = 2;
      } else {
        ctrl.maxDistance = 3;
        ctrl.minDistance = 0.5;
      }
    });
  }, [navigation, tier]);

  // Monitor camera distance to trigger scroll-based hierarchical zoom transitions
  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const now = Date.now();
    if (now - lastTransitionRef.current < 1200) return; // 1.2s bounce prevention cooldown

    const dist = controls.distance;

    // Zoom OUT triggers (when scrolling out and hitting the max constraint)
    if (tier === "SATELLITE" && dist >= controls.maxDistance - 0.05) {
      lastTransitionRef.current = now;
      useUniverseStore.getState().zoomOut();
    } else if (tier === "MOON" && dist >= controls.maxDistance - 0.05) {
      lastTransitionRef.current = now;
      useUniverseStore.getState().zoomOut();
    } else if (tier === "PLANET" && dist >= controls.maxDistance - 0.05) {
      lastTransitionRef.current = now;
      useUniverseStore.getState().zoomOut();
    } else if (tier === "SYSTEM" && dist >= controls.maxDistance - 0.05) {
      lastTransitionRef.current = now;
      useUniverseStore.getState().zoomOut();
    }

    // Zoom IN triggers (when scrolling in and hitting the min constraint)
    if (tier === "UNIVERSE" && dist <= controls.minDistance + 0.05) {
      const systems = useUniverseStore.getState().systems;
      if (systems.length > 0) {
        lastTransitionRef.current = now;
        // Determine the closest system to the camera position
        const camPos = controls.camera.position;
        let closestSys = systems[0];
        let minDist = Infinity;
        for (const sys of systems) {
          const sysVec = new THREE.Vector3(...sys.position);
          const d = camPos.distanceTo(sysVec);
          if (d < minDist) {
            minDist = d;
            closestSys = sys;
          }
        }
        useUniverseStore.getState().zoomToSystem(closestSys.id);
      }
    } else if (tier === "SYSTEM" && dist <= controls.minDistance + 0.05) {
      const activeSystem = useUniverseStore.getState().activeSystem;
      if (activeSystem && activeSystem.planets.length > 0) {
        lastTransitionRef.current = now;
        useUniverseStore.getState().zoomToPlanet(activeSystem.planets[0].id);
      }
    } else if (tier === "PLANET" && dist <= controls.minDistance + 0.05) {
      const activePlanet = useUniverseStore.getState().activePlanet;
      if (activePlanet && activePlanet.moons.length > 0) {
        lastTransitionRef.current = now;
        useUniverseStore.getState().zoomToMoon(activePlanet.moons[0].id);
      }
    } else if (tier === "MOON" && dist <= controls.minDistance + 0.05) {
      const activeMoon = useUniverseStore.getState().activeMoon;
      if (activeMoon && activeMoon.satellites.length > 0) {
        lastTransitionRef.current = now;
        useUniverseStore.getState().zoomToSatellite(activeMoon.satellites[0].id);
      }
    }
  });

  return (
    <CameraControls
      ref={controlsRef}
      maxPolarAngle={Math.PI / 2.1} // Prevent look-through below the grid plane
    />
  );
}
export default CameraController;
