import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { AdditiveBlending, type Mesh, type MeshPhysicalMaterial } from 'three';
import type { ThreatCell } from '@/domain/types';
import { RISK_COLORS, riskScoreToSize, statusToOpacity } from '@/domain/risk';

interface ThreatCellMeshProps {
  cell: ThreatCell;
  position: [number, number, number];
  selected: boolean;
  dimmed: boolean;
  onHover: (cell: ThreatCell | null, screen: { x: number; y: number } | null) => void;
  onSelect: (cell: ThreatCell) => void;
}

export function ThreatCellMesh({
  cell,
  position,
  selected,
  dimmed,
  onHover,
  onSelect,
}: ThreatCellMeshProps) {
  const ref = useRef<Mesh>(null);
  const matRef = useRef<MeshPhysicalMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const size = riskScoreToSize(cell.riskScore, cell.riskLevel);
  const color = RISK_COLORS[cell.riskLevel];
  const baseOpacity = statusToOpacity(cell.status);
  const opacity = dimmed ? baseOpacity * 0.25 : baseOpacity;

  // Status drives shape: accepted → sphere, otherwise → cube (spec §7.2).
  const isSphere = cell.status === 'accepted';
  const outlined = cell.status === 'in_review' || selected || hovered;
  const active = selected || hovered;
  const isHot = cell.riskLevel === 'high' || cell.riskLevel === 'critical';
  const scale = active ? size * 1.18 : size;

  // Pulse the emissive glow of hot cells so they read as "alive" hotspots.
  const baseEmissive = active ? 0.7 : isHot ? 0.35 : 0.12;
  useFrame((state) => {
    if (!matRef.current) return;
    if (active || isHot) {
      const speed = cell.riskLevel === 'critical' ? 4.2 : 3.0;
      const pulse = (Math.sin(state.clock.elapsedTime * speed) + 1) / 2; // 0..1
      matRef.current.emissiveIntensity = baseEmissive + pulse * (active ? 0.5 : isHot ? 0.45 : 0);
    } else {
      matRef.current.emissiveIntensity = baseEmissive;
    }
  });

  const Geometry = () =>
    isSphere ? <sphereGeometry args={[0.55, 22, 22]} /> : <boxGeometry args={[0.92, 0.92, 0.92]} />;

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    onHover(cell, { x: e.clientX, y: e.clientY });
    document.body.style.cursor = 'pointer';
  };
  const handleOut = () => {
    setHovered(false);
    onHover(null, null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group position={position}>
      {/* glow halo for hotspots (and anything active) */}
      {(isHot || active) && !dimmed && (
        <mesh scale={scale * (active ? 2.0 : 1.7)} renderOrder={-1}>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={active ? 0.22 : 0.12}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      <mesh
        ref={ref}
        scale={scale}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(cell);
        }}
      >
        <Geometry />
        <meshPhysicalMaterial
          ref={matRef}
          color={color}
          transparent
          opacity={opacity}
          emissive={color}
          emissiveIntensity={baseEmissive}
          roughness={0.06}
          metalness={0}
          transmission={0.45}
          thickness={1.1}
          ior={1.5}
          clearcoat={1}
          clearcoatRoughness={0.05}
          reflectivity={0.6}
          specularIntensity={1}
          iridescence={0.7}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[120, 420]}
          envMapIntensity={1.8}
          attenuationColor={color}
          attenuationDistance={1.2}
        />
      </mesh>

      {outlined && (
        <mesh scale={scale * 1.07}>
          <Geometry />
          <meshBasicMaterial
            color={selected ? '#ffffff' : color}
            wireframe
            transparent
            opacity={selected ? 0.95 : 0.5}
          />
        </mesh>
      )}
    </group>
  );
}
