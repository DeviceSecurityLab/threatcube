import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles, Stars } from '@react-three/drei';
import type { Group } from 'three';
import type { CubeBounds } from './layout';

/**
 * Procedural image-based lighting for glassy/jewel cell materials. We build the
 * environment from Lightformers instead of an external HDRI so the app stays
 * fully local-first (no network fetch). Only reflections are added — the page
 * keeps its own dark radial background.
 */
export function ReflectionEnvironment() {
  return (
    <Environment resolution={512}>
      {/* Bright key strip overhead — crisp top highlight that reads as glass. */}
      <Lightformer
        form="rect"
        intensity={4}
        color="#ffffff"
        position={[0, 8, 2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[14, 8, 1]}
      />
      {/* Cool/warm rim sources for colourful edge reflections (jewel feel). */}
      <Lightformer
        form="rect"
        intensity={2.6}
        color="#7aa2ff"
        position={[-8, 2, -4]}
        rotation={[0, Math.PI / 2.6, 0]}
        scale={[9, 9, 1]}
      />
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#f0abfc"
        position={[8, 1, -3]}
        rotation={[0, -Math.PI / 2.6, 0]}
        scale={[9, 9, 1]}
      />
      <Lightformer
        form="circle"
        intensity={2.2}
        color="#67e8f9"
        position={[5, -3, 5]}
        scale={[5, 5, 1]}
      />
      <Lightformer
        form="ring"
        intensity={1.4}
        color="#ffffff"
        position={[0, -7, -4]}
        scale={[12, 12, 1]}
      />
      {/* Faint fill so back faces aren't pure black. */}
      <Lightformer
        form="rect"
        intensity={0.6}
        color="#1e293b"
        position={[0, 0, -10]}
        scale={[20, 20, 1]}
      />
    </Environment>
  );
}

/** Deep starfield + faint nebula motes so the void behind the cube has depth. */
export function Background({ bounds }: { bounds: CubeBounds }) {
  return (
    <group>
      <Stars
        radius={bounds.span * 2.2}
        depth={bounds.span * 1.6}
        count={3200}
        factor={bounds.span * 0.22}
        saturation={0}
        fade
        speed={0.6}
      />
      <Sparkles
        count={60}
        scale={[bounds.span * 4, bounds.span * 3, bounds.span * 4]}
        position={[bounds.dataMaxX / 2, bounds.dataMaxY / 2, bounds.dataMaxZ / 2]}
        size={1.6}
        speed={0.15}
        opacity={0.35}
        color="#6d8bd0"
      />
    </group>
  );
}

/** Ambient drifting motes around the data volume for depth and life. */
export function AmbientSparkles({ bounds }: { bounds: CubeBounds }) {
  return (
    <Sparkles
      count={48}
      scale={[bounds.span * 1.6, bounds.span * 1.4, bounds.span * 1.6]}
      position={[bounds.dataMaxX / 2, bounds.dataMaxY / 2, bounds.dataMaxZ / 2]}
      size={2.6}
      speed={0.3}
      opacity={0.5}
      color="#a8c4ff"
    />
  );
}

/**
 * Wraps the whole cube and gives it a gentle vertical bob + breathing sway so
 * the scene feels alive even when the camera is idle. Internal alignment
 * (frame, guides, labels, cells) is preserved because the entire group moves
 * together.
 */
export function FloatingGroup({
  position,
  children,
}: {
  position: [number, number, number];
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.position.y = position[1] + Math.sin(t * 0.6) * 0.12;
    g.rotation.z = Math.sin(t * 0.4) * 0.012;
  });

  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}
