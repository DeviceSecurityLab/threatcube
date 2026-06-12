import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

/** OrbitControls wrapper that resets when `resetKey` changes. */
export function CameraControls({
  resetKey,
  autoRotate = false,
}: {
  resetKey: number;
  autoRotate?: boolean;
}) {
  const ref = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    ref.current?.reset();
  }, [resetKey]);

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan
      enableZoom
      enableRotate
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      zoomSpeed={0.8}
      autoRotate={autoRotate}
      autoRotateSpeed={0.45}
      minDistance={4}
      maxDistance={80}
      target={[0, 0, 0]}
    />
  );
}
