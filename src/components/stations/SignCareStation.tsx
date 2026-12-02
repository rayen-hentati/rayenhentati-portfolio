import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  CurvedConduitCable,
  Esp32BreakoutModule,
  FreestandingOledPillar,
  AlertBuzzerDome,
  useAnimatedEcgTexture,
} from './shared3D';

interface SignCareStationProps {
  poweredOn: boolean;
  eStop: boolean;
  signPulseCount: number;
}

const HAND_BONE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],// Ring
  [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [5, 9], [9, 13], [13, 17],            // Palm arch
];

/** 21-point Hand-Landmark Skeleton Keyframes for SignCare Tunisian Sign AI */
function buildHandPose(poseIdx: number): [number, number, number][] {
  const wrist: [number, number, number] = [0, -0.34, 0];
  const spread = poseIdx % 3 === 0 ? 1.0 : poseIdx % 3 === 1 ? 0.55 : 0.78;
  const curlIdx = poseIdx % 4 === 1 ? 0.45 : 1.0;
  const curlMid = poseIdx % 4 === 2 ? 0.35 : 1.0;
  const curlRing = poseIdx % 4 === 2 || poseIdx % 4 === 3 ? 0.3 : 1.0;
  const curlPinky = poseIdx % 4 === 3 ? 0.3 : 1.0;

  const finger = (bx: number, by: number, len: number, curl: number): [number, number, number][] => [
    [bx, by, 0],
    [bx * 1.15, by + len * 0.35 * curl, (1 - curl) * 0.06],
    [bx * 1.22, by + len * 0.68 * curl, (1 - curl) * 0.12],
    [bx * 1.25, by + len * 0.96 * curl, (1 - curl) * 0.16],
  ];

  return [
    wrist,
    [-0.14 * spread, -0.2, 0.02],
    [-0.23 * spread, -0.1, 0.04],
    [-0.28 * spread, 0.0, 0.05],
    [-0.31 * spread, 0.08, 0.06],
    ...finger(-0.12 * spread, -0.02, 0.34, curlIdx),
    ...finger(-0.03 * spread, 0.01, 0.39, curlMid),
    ...finger(0.06 * spread, -0.01, 0.35, curlRing),
    ...finger(0.15 * spread, -0.05, 0.28, curlPinky),
  ];
}

/** Reference 3: SignCare Connected Hospital Room (Bed, IV Sensor, ECG Console, Holographic Hand AI) */
export function SignCareStation({ poweredOn, eStop, signPulseCount }: SignCareStationProps) {
  const ecgTex = useAnimatedEcgTexture(eStop);
  const ivMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const handGroupRef = useRef<THREE.Group>(null);
  const flashRef = useRef(0);
  const lastSignCount = useRef(signPulseCount);

  useEffect(() => {
    if (signPulseCount !== lastSignCount.current) {
      lastSignCount.current = signPulseCount;
      flashRef.current = 1;
    }
  }, [signPulseCount]);

  const handPoints = useMemo(() => buildHandPose(signPulseCount), [signPulseCount]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (flashRef.current > 0) {
      flashRef.current = THREE.MathUtils.damp(flashRef.current, 0, 2.8, delta);
    }
    if (ivMatRef.current) {
      ivMatRef.current.emissiveIntensity =
        eStop ? 0.3 : 1.1 + Math.sin(t * 2.0) * 0.35 + flashRef.current * 0.8;
    }
    if (handGroupRef.current && poweredOn && !eStop) {
      handGroupRef.current.rotation.y = Math.sin(t * 0.9) * 0.22;
      handGroupRef.current.position.y = Math.sin(t * 1.6) * 0.02;
    }
  });

  const running = poweredOn && !eStop;

  return (
    <group>
      {/* Rounded Dark Charcoal Sub-Pad with Glowing Cyan Rim */}
      <RoundedBox args={[4.4, 0.2, 4.2]} radius={0.08} smoothness={5} position={[0, 0.1, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#262f3d" roughness={0.82} metalness={0.12} />
      </RoundedBox>
      <RoundedBox args={[4.48, 0.1, 4.28]} radius={0.06} smoothness={5} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.65} roughness={0.3} />
      </RoundedBox>

      {/* Stylized Hospital Bed with Slate-Blue Blanket */}
      <group position={[0.05, 0.22, -0.15]} rotation={[0, -0.35, 0]}>
        {/* Matte White Bed Frame & Mattress */}
        <RoundedBox args={[1.38, 0.32, 2.2]} radius={0.06} smoothness={5} position={[0, 0.24, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </RoundedBox>
        {/* Headboard & Footboard */}
        <RoundedBox args={[1.42, 0.68, 0.12]} radius={0.05} smoothness={4} position={[0, 0.48, -1.06]} castShadow>
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[1.42, 0.44, 0.1]} radius={0.04} smoothness={4} position={[0, 0.36, 1.06]} castShadow>
          <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
        </RoundedBox>
        {/* Plump Pillow */}
        <RoundedBox args={[0.78, 0.14, 0.42]} radius={0.06} smoothness={4} position={[0, 0.44, -0.72]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.75} />
        </RoundedBox>
        {/* Slate-Blue Blanket */}
        <RoundedBox args={[1.42, 0.16, 1.38]} radius={0.06} smoothness={5} position={[0, 0.38, 0.28]} castShadow>
          <meshStandardMaterial color="#64748b" roughness={0.8} />
        </RoundedBox>
        {/* Bed Caster Wheels */}
        {[-0.55, 0.55].map((wx) =>
          [-0.85, 0.85].map((wz) => (
            <mesh key={`${wx}-${wz}`} position={[wx, 0.05, wz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 0.05, 14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} />
            </mesh>
          ))
        )}
      </group>

      {/* Brushed-Metal IV Drip Stand + Glowing Cyan Bottle + FSR402 Sensor */}
      <group position={[0.45, 0.2, -1.45]}>
        {/* 4-Legged Base */}
        {[0, Math.PI / 2].map((r) => (
          <RoundedBox key={r} args={[0.56, 0.04, 0.06]} radius={0.015} smoothness={3} position={[0, 0.03, 0]} rotation={[0, r, 0]} castShadow>
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </RoundedBox>
        ))}
        {/* Chrome Pole */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.028, 1.8, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Top Hook Crossbar */}
        <mesh position={[0.08, 1.78, 0]}>
          <boxGeometry args={[0.24, 0.025, 0.025]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
        </mesh>
        {/* Translucent Glowing Cyan IV Fluid Bottle */}
        <mesh position={[0.16, 1.54, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.18, 10, 18]} />
          <meshPhysicalMaterial
            ref={ivMatRef}
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.2}
            transparent
            opacity={0.82}
            roughness={0.12}
          />
        </mesh>
        {/* FSR402 Weight-Sensor Module */}
        <RoundedBox args={[0.16, 0.22, 0.14]} radius={0.025} smoothness={3} position={[0, 1.05, 0.05]} castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 1.05, 0.125]}>
          <sphereGeometry args={[0.02, 10, 10]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2.0} />
        </mesh>
      </group>

      {/* Matte-White Bedside ESP32 Console + Live ECG Waveform */}
      <group position={[-1.35, 0.45, -0.35]} rotation={[0, 0.45, 0]}>
        <RoundedBox args={[0.84, 0.5, 0.68]} radius={0.06} smoothness={5} castShadow>
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[0.4, 0.03, 0.18]} radius={0.01} smoothness={3} position={[0, 0.27, 0.16]} castShadow>
          <meshStandardMaterial color="#94a3b8" roughness={0.45} />
        </RoundedBox>
        <RoundedBox args={[0.68, 0.46, 0.08]} radius={0.03} smoothness={4} position={[0, 0.52, -0.14]} castShadow>
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.52, -0.095]}>
          <planeGeometry args={[0.58, 0.36]} />
          <meshStandardMaterial map={ecgTex} emissiveMap={ecgTex} emissive="#ffffff" emissiveIntensity={1.1} />
        </mesh>
      </group>

      <Esp32BreakoutModule position={[-1.08, 0.2, 0.72]} eStop={eStop} />

      {/* Curved Dark Sensor Conduits to Bed & Console */}
      <CurvedConduitCable
        points={[
          [-1.02, 0.36, -0.08],
          [-0.85, 0.25, 0.28],
          [-0.45, 0.32, 0.15],
        ]}
        radius={0.026}
        pulseTrigger={signPulseCount}
        pulseColor="#10b981"
      />
      <CurvedConduitCable
        points={[
          [-1.12, 0.34, 0.06],
          [-1.14, 0.24, 0.42],
          [-1.12, 0.24, 0.62],
        ]}
        radius={0.02}
        pulseTrigger={signPulseCount}
        pulseColor="#10b981"
      />

      {/* Translucent Cyan Holographic Display with 21-Point 3D Hand-Landmark Skeleton */}
      <group position={[1.38, 0.85, -0.58]} rotation={[0, -0.55, 0]}>
        <RoundedBox args={[0.98, 0.14, 0.28]} radius={0.04} smoothness={4} position={[0, -0.58, 0]} castShadow>
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </RoundedBox>
        <RoundedBox args={[1.08, 1.02, 0.04]} radius={0.04} smoothness={4} position={[0, 0, 0]}>
          <meshPhysicalMaterial
            color="#22d3ee"
            emissive="#0891b2"
            emissiveIntensity={0.75 + flashRef.current * 0.8}
            transparent
            opacity={0.32}
            roughness={0.1}
          />
        </RoundedBox>

        {/* 21-Point 3D Hand Landmark Skeleton */}
        <group ref={handGroupRef} position={[0, -0.02, 0.04]}>
          {handPoints.map((pt, idx) => (
            <mesh key={idx} position={pt}>
              <sphereGeometry args={[idx === 0 ? 0.026 : 0.018, 10, 10]} />
              <meshStandardMaterial
                color="#67e8f9"
                emissive="#22d3ee"
                emissiveIntensity={2.2 + flashRef.current * 1.4}
              />
            </mesh>
          ))}
          {HAND_BONE_EDGES.map(([a, b], idx) => (
            <Line
              key={idx}
              points={[handPoints[a], handPoints[b]]}
              color="#67e8f9"
              lineWidth={2}
            />
          ))}
        </group>
      </group>

      {/* Articulated Smart AI Camera Pillar */}
      <group position={[1.02, 0.2, 0.62]} rotation={[0, -0.55, 0]}>
        <RoundedBox args={[0.38, 0.08, 0.28]} radius={0.02} smoothness={3} position={[0, 0.04, 0]} castShadow>
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.62, 0.1]} radius={0.02} smoothness={3} position={[0, 0.36, 0]} castShadow>
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.34, 0.2, 0.22]} radius={0.04} smoothness={4} position={[0, 0.72, 0]} castShadow>
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
        </RoundedBox>
        <mesh position={[-0.08, 0.72, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 16]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.8 + flashRef.current * 1.5}
          />
        </mesh>
      </group>

      <AlertBuzzerDome position={[0.08, 0.2, 1.42]} active={running} flash={flashRef.current} eStop={eStop} />
      <FreestandingOledPillar position={[1.55, 0.2, 0.55]} rotationY={-0.65} color="#22d3ee" flash={flashRef.current} />
    </group>
  );
}
