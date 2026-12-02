import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  CurvedConduitCable,
  Esp32BreakoutModule,
  createHazardStripeTexture,
  createMicroGrainTexture,
} from './shared3D';

/**
 * Reference 4: 6-Axis Industrial Robot Workcell Station.
 * Includes a chamfered burnt-orange pedestal, articulated 6-axis robot arm with
 * routed black flex conduits and dual-finger silver servo gripper, machined spur
 * gear inspection fixture + spare gear tray, hazard stripe perimeter, ESP32 nodes,
 * and safety beacon tower (flashes red on E-STOP).
 */
export function RobotCellStation({
  poweredOn,
  eStop,
}: {
  poweredOn: boolean;
  eStop: boolean;
}) {
  const j1Ref = useRef<THREE.Group>(null);
  const j2Ref = useRef<THREE.Group>(null);
  const j3Ref = useRef<THREE.Group>(null);
  const j4Ref = useRef<THREE.Group>(null);
  const j5Ref = useRef<THREE.Group>(null);
  const fingerLeftRef = useRef<THREE.Mesh>(null);
  const fingerRightRef = useRef<THREE.Mesh>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const phaseRef = useRef(0);

  const hazardTex = useMemo(() => createHazardStripeTexture(), []);
  const powderBump = useMemo(() => createMicroGrainTexture(128, 30, 3), []);

  // Precomputed conduits for upper arm & workcell harnesses
  const shoulderConduitCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, 0.12, 0.14),
      new THREE.Vector3(-0.22, 0.48, 0.18),
      new THREE.Vector3(-0.14, 0.88, 0.12),
    ]);
  }, []);

  const forearmConduitCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.08, -0.11),
      new THREE.Vector3(0.32, 0.14, -0.14),
      new THREE.Vector3(0.62, 0.06, -0.09),
    ]);
  }, []);

  useFrame((state, delta) => {
    if (poweredOn && !eStop) {
      phaseRef.current += delta * 1.1;
    }
    const p = phaseRef.current;

    // Multi-joint sinusoidal pick-inspect choreography (freezes immediately on E-STOP)
    if (j1Ref.current) {
      j1Ref.current.rotation.y = Math.sin(p * 0.65) * 0.48 - 0.18;
    }
    if (j2Ref.current) {
      j2Ref.current.rotation.z = -0.18 + Math.sin(p * 0.9) * 0.16;
    }
    if (j3Ref.current) {
      j3Ref.current.rotation.z = -0.58 + Math.cos(p * 1.1) * 0.2;
    }
    if (j4Ref.current) {
      j4Ref.current.rotation.x = Math.sin(p * 1.4) * 0.35;
    }
    if (j5Ref.current) {
      j5Ref.current.rotation.z = -0.45 + Math.sin(p * 1.1) * 0.18;
    }

    const gripGap = 0.042 + Math.sin(p * 1.8) * 0.014;
    if (fingerLeftRef.current) fingerLeftRef.current.position.z = gripGap;
    if (fingerRightRef.current) fingerRightRef.current.position.z = -gripGap;

    if (beaconMatRef.current) {
      const t = state.clock.elapsedTime;
      if (eStop) {
        const flash = Math.sin(t * 11) > 0 ? 3.2 : 0.4;
        beaconMatRef.current.emissiveIntensity = flash;
      } else if (poweredOn) {
        beaconMatRef.current.emissiveIntensity = 1.65 + Math.sin(t * 2.2) * 0.35;
      } else {
        beaconMatRef.current.emissiveIntensity = 0.15;
      }
    }
  });

  const beaconColor = eStop ? '#ef4444' : '#10b981';

  return (
    <group>
      {/* Yellow/Black Hazard Workcell Perimeter Frame */}
      <group position={[0, 0.015, 0]}>
        {[
          { pos: [0, 0, 1.55] as [number, number, number], size: [3.22, 0.012, 0.12] as [number, number, number] },
          { pos: [0, 0, -1.55] as [number, number, number], size: [3.22, 0.012, 0.12] as [number, number, number] },
          { pos: [1.55, 0, 0] as [number, number, number], size: [0.12, 0.012, 3.0] as [number, number, number] },
          { pos: [-1.55, 0, 0] as [number, number, number], size: [0.12, 0.012, 3.0] as [number, number, number] },
        ].map((bar, idx) => (
          <mesh key={idx} position={bar.pos} receiveShadow>
            <boxGeometry args={bar.size} />
            <meshStandardMaterial map={hazardTex} roughness={0.6} metalness={0.1} />
          </mesh>
        ))}
      </group>

      {/* Chamfered Steel Anchor Plate */}
      <RoundedBox args={[1.28, 0.08, 1.28]} radius={0.03} smoothness={4} position={[-0.25, 0.04, -0.25]} castShadow receiveShadow>
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.35} />
      </RoundedBox>

      {/* Corner Mounting Bolts */}
      {[
        [-0.78, 0.085, -0.78],
        [0.28, 0.085, -0.78],
        [-0.78, 0.085, 0.28],
        [0.28, 0.085, 0.28],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.038, 0.038, 0.03, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}

      {/* Heavy Chamfered Burnt-Orange Pedestal + 6-Axis Articulated Robot */}
      <group position={[-0.25, 0.08, -0.25]}>
        {/* Lower Chamfered Pedestal Base */}
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.48, 0.32, 8]} />
          <meshStandardMaterial color="#ea580c" roughness={0.42} metalness={0.22} bumpMap={powderBump} bumpScale={0.004} />
        </mesh>
        {/* Upper Dark Steel Pedestal Collar */}
        <mesh position={[0, 0.37, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.36, 0.1, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* J1 Waist Turntable */}
        <group ref={j1Ref} position={[0, 0.42, 0]}>
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.27, 0.3, 0.2, 24]} />
            <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.25} />
          </mesh>
          {/* Twin Machined Cheek Brackets */}
          {[-0.17, 0.17].map((zOff) => (
            <RoundedBox key={zOff} args={[0.32, 0.26, 0.06]} radius={0.02} smoothness={3} position={[0, 0.26, zOff]} castShadow>
              <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.32} />
            </RoundedBox>
          ))}

          {/* J2 Shoulder Pitch */}
          <group ref={j2Ref} position={[0, 0.3, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.42, 20]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
            </mesh>
            {/* Shoulder Orange Casting */}
            <RoundedBox args={[0.24, 0.92, 0.2]} radius={0.05} smoothness={4} position={[0, 0.46, 0]} castShadow>
              <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.22} />
            </RoundedBox>
            {/* Dark Structural Rib */}
            <RoundedBox args={[0.12, 0.72, 0.22]} radius={0.02} smoothness={3} position={[0.04, 0.46, 0]}>
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.4} />
            </RoundedBox>
            {/* Shoulder Flex Conduit */}
            <mesh castShadow>
              <tubeGeometry args={[shoulderConduitCurve, 18, 0.022, 8, false]} />
              <meshStandardMaterial color="#0f172a" roughness={0.75} metalness={0.1} />
            </mesh>

            {/* J3 Elbow Pitch */}
            <group ref={j3Ref} position={[0, 0.92, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.12, 0.34, 20]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
              </mesh>
              <RoundedBox args={[0.22, 0.22, 0.24]} radius={0.04} smoothness={4} position={[0.04, 0.04, 0]} castShadow>
                <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.22} />
              </RoundedBox>

              {/* J4 Forearm Roll Assembly */}
              <group ref={j4Ref} position={[0.14, 0.06, 0]}>
                <RoundedBox args={[0.68, 0.14, 0.14]} radius={0.04} smoothness={4} position={[0.34, 0, 0]} castShadow>
                  <meshStandardMaterial color="#ea580c" roughness={0.36} metalness={0.25} />
                </RoundedBox>
                <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.085, 0.085, 0.12, 18]} />
                  <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
                </mesh>
                {/* Forearm Flex Conduit */}
                <mesh castShadow>
                  <tubeGeometry args={[forearmConduitCurve, 16, 0.018, 8, false]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.75} metalness={0.1} />
                </mesh>

                {/* J5 Wrist Pitch + J6 Flange + Dual-Finger Servo Gripper */}
                <group ref={j5Ref} position={[0.7, 0, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.068, 0.068, 0.18, 16]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
                  </mesh>
                  <RoundedBox args={[0.14, 0.09, 0.12]} radius={0.02} smoothness={3} position={[0.1, 0, 0]} castShadow>
                    <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
                  </RoundedBox>
                  {/* Gripper Base Plate */}
                  <mesh position={[0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                  </mesh>
                  {/* Servo Fingers */}
                  <mesh ref={fingerLeftRef} position={[0.27, 0, 0.045]} castShadow>
                    <boxGeometry args={[0.15, 0.032, 0.022]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
                  </mesh>
                  <mesh ref={fingerRightRef} position={[0.27, 0, -0.045]} castShadow>
                    <boxGeometry args={[0.15, 0.032, 0.022]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* Machined Aluminum Spur Gear Inspection Fixture */}
      <group position={[0.72, 0, 0.56]}>
        <RoundedBox args={[0.72, 0.18, 0.72]} radius={0.03} smoothness={4} position={[0, 0.09, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.32} />
        </RoundedBox>
        {/* Rotary Vise Chuck */}
        <mesh position={[0, 0.21, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.28, 0.08, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
        </mesh>
        {/* Spur Gear Body + Radial Teeth */}
        <group position={[0, 0.28, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.19, 0.19, 0.06, 24]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.075, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
          </mesh>
          {Array.from({ length: 12 }).map((_, idx) => {
            const angle = (idx / 12) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * 0.205, 0, Math.sin(angle) * 0.205]}
                rotation={[0, -angle, 0]}
                castShadow
              >
                <boxGeometry args={[0.045, 0.055, 0.038]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Spare Machined Gear Tray */}
      <group position={[0.85, 0, -0.45]}>
        <RoundedBox args={[0.56, 0.06, 0.84]} radius={0.02} smoothness={3} position={[0, 0.03, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.4} />
        </RoundedBox>
        {[-0.2, 0.2].map((zPos, i) => (
          <group key={i} position={[0, 0.085, zPos]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.04, 20]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.045, 0.045, 0.05, 14]} />
              <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Emerald / E-STOP Safety Beacon Tower */}
      <group position={[-1.12, 0, 1.05]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.17, 0.08, 18]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.0, 14]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.2, 18]} />
          <meshStandardMaterial
            ref={beaconMatRef}
            color={beaconColor}
            emissive={beaconColor}
            emissiveIntensity={1.65}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 1.26, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.04, 18]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Dual ESP32 Controller / Vision Nodes + Routed Conduit Harnesses */}
      <Esp32BreakoutModule position={[-0.95, 0, -1.08]} eStop={eStop} />
      <Esp32BreakoutModule position={[0.12, 0, 1.12]} eStop={eStop} />

      <CurvedConduitCable
        points={[
          [-0.78, 0.04, -1.0],
          [-0.55, 0.03, -0.82],
          [-0.4, 0.14, -0.58],
        ]}
        radius={0.025}
      />
      <CurvedConduitCable
        points={[
          [0.12, 0.04, 0.96],
          [0.36, 0.03, 0.82],
          [0.54, 0.09, 0.64],
        ]}
        radius={0.022}
      />
      <CurvedConduitCable
        points={[
          [-0.08, 0.04, 1.12],
          [-0.6, 0.03, 1.1],
          [-1.02, 0.06, 1.05],
        ]}
        radius={0.02}
      />
    </group>
  );
}
