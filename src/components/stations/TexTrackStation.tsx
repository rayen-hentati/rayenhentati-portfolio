import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  CurvedConduitCable,
  Esp32BreakoutModule,
  FreestandingOledPillar,
  AlertBuzzerDome,
} from './shared3D';

interface TexTrackStationProps {
  poweredOn: boolean;
  eStop: boolean;
  pulseCount: number;
}

/** Reference 2: TexTrack Smart Textile Conveyor, Burnt-Orange Vision Gantry & ESP32 Edge Controller */
export function TexTrackStation({ poweredOn, eStop, pulseCount }: TexTrackStationProps) {
  const roll1Ref = useRef<THREE.Group>(null);
  const roll2Ref = useRef<THREE.Group>(null);
  const laserMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const slatsRef = useRef<THREE.Group>(null);
  const pulseBoost = useRef(0);
  const lastPulse = useRef(pulseCount);

  useEffect(() => {
    if (pulseCount !== lastPulse.current) {
      lastPulse.current = pulseCount;
      pulseBoost.current = 1;
    }
  }, [pulseCount]);

  const scrollPos1 = useRef(-0.9);
  const scrollPos2 = useRef(0.9);
  const slatPhase = useRef(0);

  const running = poweredOn && !eStop;

  useFrame((_, delta) => {
    if (pulseBoost.current > 0) {
      pulseBoost.current = THREE.MathUtils.damp(pulseBoost.current, 0, 1.8, delta);
    }

    if (!running) return;

    const speed = 0.28 * (1 + pulseBoost.current * 1.8);
    scrollPos1.current += delta * speed;
    scrollPos2.current += delta * speed;
    if (scrollPos1.current > 1.7) scrollPos1.current = -1.7;
    if (scrollPos2.current > 1.7) scrollPos2.current = -1.7;

    if (roll1Ref.current) {
      roll1Ref.current.position.x = scrollPos1.current;
      roll1Ref.current.rotation.z = -scrollPos1.current * 4.5;
    }
    if (roll2Ref.current) {
      roll2Ref.current.position.x = scrollPos2.current;
      roll2Ref.current.rotation.z = -scrollPos2.current * 4.5;
    }

    slatPhase.current = (slatPhase.current + delta * speed) % 0.26;
    if (slatsRef.current) {
      slatsRef.current.position.x = slatPhase.current - 0.13;
    }

    // Intensify cyan laser curtain when either textile roll passes under the gantry (x ~ 0)
    if (laserMatRef.current) {
      const dist = Math.min(Math.abs(scrollPos1.current), Math.abs(scrollPos2.current));
      const scanBoost = dist < 0.45 ? (1 - dist / 0.45) * 0.28 : 0;
      laserMatRef.current.opacity = 0.24 + scanBoost + pulseBoost.current * 0.18;
    }
  });

  const slatOffsets = useMemo(
    () => Array.from({ length: 14 }, (_, i) => -1.69 + i * 0.26),
    []
  );

  return (
    <group>
      {/* Rounded Dark Charcoal Sub-Pad with Burnt-Orange Trim */}
      <RoundedBox args={[4.4, 0.2, 4.2]} radius={0.08} smoothness={5} position={[0, 0.1, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#262f3d" roughness={0.82} metalness={0.12} />
      </RoundedBox>
      <RoundedBox args={[4.48, 0.1, 4.28]} radius={0.06} smoothness={5} position={[0, 0.04, 0]}>
        <meshPhysicalMaterial color="#c2410c" roughness={0.35} clearcoat={0.4} />
      </RoundedBox>

      {/* Beveled Conveyor Belt Assembly */}
      <group position={[0.15, 0.54, -0.15]} rotation={[0, -0.15, 0]}>
        {/* Aluminum Side Rails */}
        {[-0.6, 0.6].map((z) => (
          <RoundedBox key={z} args={[3.9, 0.22, 0.09]} radius={0.03} smoothness={4} position={[0, 0, z]} castShadow>
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </RoundedBox>
        ))}

        {/* Support Legs */}
        {[-1.55, 1.55].map((x) =>
          [-0.56, 0.56].map((z) => (
            <RoundedBox key={`${x}-${z}`} args={[0.1, 0.36, 0.08]} radius={0.02} smoothness={3} position={[x, -0.2, z]} castShadow>
              <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
            </RoundedBox>
          ))
        )}

        {/* Brushed-Silver End Rollers */}
        {[-1.92, 1.92].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 1.18, 20]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}

        {/* Lower Side Roller Pins */}
        {[-1.3, -0.78, -0.26, 0.26, 0.78, 1.3].map((x) => (
          <mesh key={x} position={[x, -0.02, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.04, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}

        {/* Dark Matte Belt Surface + Animated Scrolling Rib Slats */}
        <RoundedBox args={[3.78, 0.14, 1.1]} radius={0.03} smoothness={4} position={[0, 0.01, 0]} receiveShadow>
          <meshStandardMaterial color="#181f2a" roughness={0.88} />
        </RoundedBox>
        <group ref={slatsRef} position={[0, 0.085, 0]}>
          {slatOffsets.map((sx) => (
            <mesh key={sx} position={[sx, 0, 0]}>
              <boxGeometry args={[0.04, 0.014, 1.06]} />
              <meshStandardMaterial color="#0f172a" roughness={0.9} />
            </mesh>
          ))}
        </group>

        {/* Two Cobalt-Blue Automotive Textile Rolls */}
        <group ref={roll1Ref} position={[-0.9, 0.24, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.72, 24]} />
            <meshStandardMaterial color="#2563eb" roughness={0.62} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.74, 16]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.5} />
          </mesh>
        </group>
        <group ref={roll2Ref} position={[0.9, 0.24, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.72, 24]} />
            <meshStandardMaterial color="#3b82f6" roughness={0.62} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.74, 16]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.5} />
          </mesh>
        </group>

        {/* Burnt-Orange Smooth Beveled Vision & RFID Gantry Arch */}
        <group position={[0, 0.56, 0]}>
          <RoundedBox args={[0.28, 1.38, 0.22]} radius={0.06} smoothness={5} position={[0, 0.15, 0.78]} castShadow>
            <meshPhysicalMaterial color="#ea580c" roughness={0.35} clearcoat={0.4} />
          </RoundedBox>
          <RoundedBox args={[0.28, 1.38, 0.22]} radius={0.06} smoothness={5} position={[0, 0.15, -0.78]} castShadow>
            <meshPhysicalMaterial color="#ea580c" roughness={0.35} clearcoat={0.4} />
          </RoundedBox>
          <RoundedBox args={[0.32, 0.24, 1.78]} radius={0.08} smoothness={5} position={[0, 0.78, 0]} castShadow>
            <meshPhysicalMaterial color="#ea580c" roughness={0.35} clearcoat={0.4} />
          </RoundedBox>

          {/* Underside Optical Vision Camera */}
          <RoundedBox args={[0.24, 0.14, 0.26]} radius={0.03} smoothness={4} position={[0, 0.6, 0]} castShadow>
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
          </RoundedBox>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.065, 0.075, 0.06, 20]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
          </mesh>

          {/* Translucent Additive Cyan Laser Scan Curtain */}
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.02, 0.88, 1.05]} />
            <meshBasicMaterial
              ref={laserMatRef}
              color="#22d3ee"
              transparent
              opacity={0.28}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      </group>

      {/* Matte-White ESP32 Edge Controller Box + Antenna */}
      <group position={[-1.45, 0.45, 0.95]}>
        <RoundedBox args={[0.78, 0.5, 0.64]} radius={0.06} smoothness={5} castShadow>
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} metalness={0.05} />
        </RoundedBox>
        <mesh position={[-0.25, 0.42, -0.2]} castShadow>
          <cylinderGeometry args={[0.016, 0.02, 0.38, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0.4, 0.04, 0.08]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial
            color={eStop ? '#ef4444' : '#10b981'}
            emissive={eStop ? '#ef4444' : '#10b981'}
            emissiveIntensity={2.2}
          />
        </mesh>
      </group>

      <Esp32BreakoutModule position={[-0.78, 0.2, 1.38]} eStop={eStop} />

      {/* Curved Dark Conduits (ESP32 Box -> Breakout -> Vision Gantry) */}
      <CurvedConduitCable
        points={[
          [-1.08, 0.36, 1.02],
          [-0.95, 0.24, 1.24],
          [-0.86, 0.24, 1.34],
        ]}
        radius={0.02}
        pulseTrigger={pulseCount}
      />
      <CurvedConduitCable
        points={[
          [-1.08, 0.42, 0.86],
          [-0.55, 0.26, 0.78],
          [-0.12, 0.56, 0.64],
        ]}
        radius={0.028}
        pulseTrigger={pulseCount}
      />
      <CurvedConduitCable
        points={[
          [-0.6, 0.24, 1.38],
          [-0.25, 0.24, 1.08],
          [-0.08, 0.48, 0.64],
        ]}
        radius={0.022}
        pulseTrigger={pulseCount}
      />

      {/* RFID Sensor Post with Glowing Cyan Rings */}
      <group position={[0.68, 0.2, 1.18]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.075, 0.5, 18]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
        </mesh>
        {[0.38, 0.46].map((ry) => (
          <mesh key={ry} position={[0, ry, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.024, 18]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2.0} />
          </mesh>
        ))}
      </group>

      <AlertBuzzerDome position={[0.1, 0.2, 1.52]} active={running} eStop={eStop} />
      <FreestandingOledPillar position={[1.55, 0.2, 0.98]} rotationY={-0.65} color="#22d3ee" />
    </group>
  );
}
